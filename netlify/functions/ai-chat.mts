// AI chat proxy for the Dunecrest Forecast Desk.
// - The OpenRouter key is read from the Netlify environment variable OPENROUTER_API_KEY.
//   It is never sent to the browser and never stored in GitHub.
// - Only signed-in Bahrain Polytechnic users (Firebase ID token, Microsoft provider,
//   allowed e-mail domain) can call it.
import type { Config, Context } from "@netlify/functions";
import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

const json = (status: number, body: unknown) => Response.json(body, { status });

export default async (req: Request, _context: Context) => {
  const projectId = Netlify.env.get("FIREBASE_PROJECT_ID");
  const apiKey = Netlify.env.get("OPENROUTER_API_KEY");
  const model = Netlify.env.get("OPENROUTER_MODEL") || "openrouter/free";
  const domains = (Netlify.env.get("ALLOWED_EMAIL_DOMAINS") || "polytechnic.bh,student.polytechnic.bh")
    .split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
  if (!projectId || !apiKey) return json(503, { error: "AI is not configured on the server." });

  // 1. Who is calling?
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return json(401, { error: "Sign in first." });
  let email = "";
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });
    email = String(payload.email || "").toLowerCase();
  } catch {
    return json(401, { error: "Sign-in expired or invalid." });
  }
  if (!domains.includes(email.split("@")[1] || "")) return json(403, { error: "Account not allowed." });

  // 2. Check the request
  let body: { messages?: Array<{ role: string; content: string }> };
  try { body = await req.json(); } catch { return json(400, { error: "Bad request." }); }
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const clean = messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12);
  const size = clean.reduce((n, m) => n + m.content.length, 0);
  if (!clean.length || size > 60000) return json(400, { error: "Message missing or too long." });

  // 3. Ask the model
  let res: Response;
  try {
    res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://dunecrest-forecast-desk.netlify.app",
        "X-Title": "Dunecrest Forecast Desk",
      },
      body: JSON.stringify({ model, messages: clean, max_tokens: 900, temperature: 0.2 }),
    });
  } catch {
    return json(502, { error: "AI service unreachable." });
  }
  if (res.status === 429) return json(429, { error: "AI is busy." });
  if (!res.ok) return json(502, { error: "AI service error." });
  const j = await res.json();
  const text = j?.choices?.[0]?.message?.content ?? "";
  return json(200, { text: String(text) });
};

export const config: Config = { path: "/api/ai-chat", method: "POST" };
