// Firebase web configuration for the Dunecrest Forecast Desk.
//
// These values are PUBLIC identifiers (Firebase is designed for them to be in the page).
// They are NOT passwords and give no admin access. No usernames or passwords are stored
// anywhere in this site: people sign in with their Bahrain Polytechnic Microsoft account.
//
// Fill these in from: Firebase console > Project settings > General > Your apps > Web app > Config.
export const firebaseConfig = {
  apiKey: "PASTE_FROM_FIREBASE",
  authDomain: "PASTE_FROM_FIREBASE",      // e.g. your-project.firebaseapp.com
  projectId: "PASTE_FROM_FIREBASE",
  appId: "PASTE_FROM_FIREBASE",
};

// Only these e-mail domains may use the site (checked here AND again on the server for AI chat).
export const ALLOWED_DOMAINS = ["polytechnic.bh", "student.polytechnic.bh"];

// Microsoft tenant to sign in against. "organizations" = any work/school account
// (then the domain check above decides). If all accounts are in one Polytechnic tenant,
// you can put that tenant's ID or domain here instead.
export const MS_TENANT = "organizations";
