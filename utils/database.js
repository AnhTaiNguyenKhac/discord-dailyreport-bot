import admin from "firebase-admin";
import dotenv from "dotenv";
dotenv.config();

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_KEY))
  });
}

export const db = admin.firestore(); 

export async function saveReport(reportData) {
  try {
    const docRef = db.collection("reports").doc();
    await docRef.set(reportData);
    console.log("✅ Report saved to Firebase");
  } catch (err) {
    console.error("❌ Error saving report:", err);
  }
}
