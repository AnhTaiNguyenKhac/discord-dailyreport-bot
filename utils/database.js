import admin from "firebase-admin";
import dotenv from "dotenv";
dotenv.config();

// Khởi tạo Firebase
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_KEY))
  });
}

const db = admin.firestore();

// Lưu report lên Firebase
export async function saveReport(reportData) {
  try {
    // Tạo document mới trong collection "reports"
    const docRef = db.collection("reports").doc(); // auto-id
    await docRef.set(reportData);
    console.log("✅ Report saved to Firebase");
  } catch (err) {
    console.error("❌ Error saving report:", err);
  }
}
