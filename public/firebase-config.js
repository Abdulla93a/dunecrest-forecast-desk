// Firebase web configuration for the Dunecrest Forecast Desk.
//
// These values are PUBLIC identifiers (Firebase is designed for them to be in the page).
// They are NOT passwords and give no admin access. No usernames or passwords are stored
// anywhere in this site: people sign in with their Bahrain Polytechnic Microsoft account.
//
// Fill these in from: Firebase console > Project settings > General > Your apps > Web app > Config.
export const firebaseConfig = {
  apiKey: "AIzaSyATeYNeNW-qNKFlptHvXcGpR37mSjkVrcM",
  authDomain: "dunecrest-forecast-desk.firebaseapp.com",      // e.g. your-project.firebaseapp.com
  projectId: "dunecrest-forecast-desk",
  appId: "1:719230145358:web:32eeb51a21db1cc79c441f",
};

// Only these e-mail domains may use the site (checked here AND again on the server for AI chat).
export const ALLOWED_DOMAINS = ["polytechnic.bh", "student.polytechnic.bh"];

// Microsoft tenant to sign in against. "organizations" = any work/school account
// (then the domain check above decides). If all accounts are in one Polytechnic tenant,
// you can put that tenant's ID or domain here instead.
export const MS_TENANT = "organizations";
