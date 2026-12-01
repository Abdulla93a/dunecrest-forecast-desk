// Sign-in for the Dunecrest Forecast Desk: Firebase Authentication, email + password.
// Accounts (one per student + tutor) are created by the group admin in the Firebase console.
// Self sign-up is switched off in Firebase, and no usernames or passwords are stored in this site.
// The page (index.html) defines window.dcOnAuth(user|null) and window.dcAuthMsg(text, kind).
import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, signInWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged, signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const say = (t, kind) => { if (window.dcAuthMsg) window.dcAuthMsg(t, kind); };

function explain(e) {
  const c = (e && e.code) || "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"].includes(c))
    return "Email or password is not correct.";
  if (c === "auth/too-many-requests") return "Too many tries. Wait a few minutes, or use Forgot password.";
  if (c === "auth/user-disabled") return "This account is switched off. Ask the group admin.";
  if (c === "auth/network-request-failed") return "No connection to the sign-in service. Check the internet and try again.";
  return "Sign-in failed (" + (c || "unknown error") + ").";
}

const auth = getAuth(initializeApp(firebaseConfig));

window.dcAuth = {
  signIn: async (email, password) => {
    try { await signInWithEmailAndPassword(auth, email, password); say(""); }
    catch (e) { say(explain(e)); }
  },
  reset: async (email) => {
    try { await sendPasswordResetEmail(auth, email); }
    catch (e) { /* same answer either way, so the page does not reveal which emails have accounts */ }
    say("If that email has an account, a reset link is on its way. Check junk mail too.", "ok");
  },
  signOut: () => signOut(auth),
  getIdToken: async () => (auth.currentUser ? auth.currentUser.getIdToken() : null),
};

onAuthStateChanged(auth, (user) => {
  if (!window.dcOnAuth) return;
  window.dcOnAuth(user ? { email: String(user.email || "").toLowerCase(), name: user.displayName || "" } : null);
});
