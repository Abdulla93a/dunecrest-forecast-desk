// Sign-in for the Dunecrest Forecast Desk: Firebase Authentication with Microsoft accounts.
// No usernames or passwords live in this code; Microsoft handles the password.
// The page (index.html) defines window.dcOnAuth(user|null) and window.dcAuthMsg(text).
import { firebaseConfig, ALLOWED_DOMAINS, MS_TENANT } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, OAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  onAuthStateChanged, signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const say = (t) => { if (window.dcAuthMsg) window.dcAuthMsg(t); };
const emailOf = (user) =>
  String(user.email || (user.providerData || []).map((p) => p.email).find(Boolean) || "").trim().toLowerCase();
const allowed = (email) => ALLOWED_DOMAINS.includes(email.split("@")[1] || "");

function explain(e) {
  const c = (e && e.code) || "";
  if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "Sign-in was cancelled.";
  if (c === "auth/unauthorized-domain") return "This web address is not in Firebase's authorized domains.";
  if (c === "auth/operation-not-allowed") return "Microsoft sign-in is not switched on in Firebase yet.";
  if (c === "auth/account-exists-with-different-credential") return "This e-mail is already linked to another sign-in method.";
  return "Sign-in failed (" + (c || "unknown error") + "). Try again or ask the group admin.";
}

const configured = Object.values(firebaseConfig).every((v) => v && !String(v).startsWith("PASTE_"));

if (!configured) {
  window.dcAuth = {
    signIn: () => say("Sign-in is not set up yet: Firebase details are missing in firebase-config.js."),
    signOut: () => {}, getIdToken: async () => null,
  };
} else {
  const auth = getAuth(initializeApp(firebaseConfig));
  const provider = new OAuthProvider("microsoft.com");
  provider.setCustomParameters({ tenant: MS_TENANT, prompt: "select_account" });

  window.dcAuth = {
    signIn: async () => {
      say("");
      try {
        await signInWithPopup(auth, provider);
      } catch (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) {
          await signInWithRedirect(auth, provider); return;
        }
        say(explain(e));
      }
    },
    signOut: () => signOut(auth),
    getIdToken: async () => (auth.currentUser ? auth.currentUser.getIdToken() : null),
  };

  getRedirectResult(auth).catch((e) => say(explain(e)));

  onAuthStateChanged(auth, async (user) => {
    if (!user) { window.dcOnAuth && window.dcOnAuth(null); return; }
    const email = emailOf(user);
    if (!allowed(email)) {
      await signOut(auth);
      say(`${email || "This account"} is not allowed. Use an @polytechnic.bh or @student.polytechnic.bh account.`);
      return;
    }
    window.dcOnAuth && window.dcOnAuth({ email, name: user.displayName || "" });
  });
}
