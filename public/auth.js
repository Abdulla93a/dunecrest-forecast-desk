// Sign-in and shared change log for the Dunecrest Forecast Desk (Firebase).
//
// * Users sign in with a USERNAME (their first name) and a password. Accounts (one per student + tutor) are
//   created by the group admin in the Firebase console; self sign-up is switched off.
// * No usernames or passwords are stored in this site.
// * Firebase stores every account under an e-mail address, so the page turns the username
//   "khaled" into the internal address "khaled@dunecrest-forecast-desk.firebaseapp.com".
//   Users never see or type it. Passwords must be at least 6 characters (Firebase rule).
// * Every action recorded by the app's audit log is also saved to Firestore (collection "audit"),
//   so the whole group sees one shared log. Entries can be added but never edited or deleted.
// The page (index.html) defines window.dcOnAuth(user|null) and window.dcAuthMsg(text, kind).
import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut,
  EmailAuthProvider, reauthenticateWithCredential, updatePassword,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const USER_DOMAIN = "dunecrest-forecast-desk.firebaseapp.com";
const PW_PREFIX = "";

const say = (t, kind) => { if (window.dcAuthMsg) window.dcAuthMsg(t, kind); };
const toEmail = (name) => {
  const n = String(name).trim().toLowerCase();
  return n.includes("@") ? n : n.replace(/\s+/g, "") + "@" + USER_DOMAIN;
};
const pw = (p) => PW_PREFIX + p;
const nameOf = (user) => String(user && user.email || "").split("@")[0];

function explain(e) {
  const c = (e && e.code) || "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email", "auth/missing-password"].includes(c))
    return "Username or password is not correct.";
  if (c === "auth/too-many-requests") return "Too many tries. Wait a few minutes and try again.";
  if (c === "auth/user-disabled") return "This account is switched off. Ask the group admin.";
  if (c === "auth/network-request-failed") return "No connection to the sign-in service. Check the internet and try again.";
  return "Failed (" + (c || "unknown error") + ").";
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

window.dcAuth = {
  signIn: async (name, password) => {
    try { await signInWithEmailAndPassword(auth, toEmail(name), pw(password)); say(""); }
    catch (e) { say(explain(e)); }
  },
  changePassword: async (current, next) => {
    const user = auth.currentUser;
    if (!user) return { ok: false, msg: "Sign in again first." };
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, pw(current)));
      await updatePassword(user, pw(next));
      return { ok: true };
    } catch (e) {
      const c = (e && e.code) || "";
      if (c === "auth/invalid-credential" || c === "auth/wrong-password") return { ok: false, msg: "Current password is not correct." };
      return { ok: false, msg: explain(e) };
    }
  },
  signOut: () => signOut(auth),
  getIdToken: async () => (auth.currentUser ? auth.currentUser.getIdToken() : null),
};

// Shared change log. Returns true when the entry is being sent.
window.dcLog = (action, detail, who) => {
  const user = auth.currentUser;
  if (!user) return false;
  addDoc(collection(db, "audit"), {
    t: serverTimestamp(), ct: new Date().toISOString(), uid: user.uid,
    user: String(who || nameOf(user)).slice(0, 100),
    action: String(action).slice(0, 190), detail: String(detail || "").slice(0, 1900),
  }).catch((e) => console.warn("Shared log not saved:", e && e.code));
  return true;
};
window.dcReadLog = async () => {
  if (!auth.currentUser) return null;
  const snap = await getDocs(query(collection(db, "audit"), orderBy("t", "desc"), limit(1000)));
  return snap.docs.map((d) => d.data()).reverse()
    .map((x) => ({ t: (x.t && x.t.toDate ? x.t.toDate().toISOString() : x.ct), u: x.user, a: x.action, d: x.detail }));
};

onAuthStateChanged(auth, (user) => {
  if (!window.dcOnAuth) return;
  window.dcOnAuth(user ? { email: String(user.email || "").toLowerCase(), name: user.displayName || "" } : null);
});
