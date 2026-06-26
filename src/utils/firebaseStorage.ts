import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Safe initialization of Firebase Admin SDK
let app: any = null;
let db: any = null;

if (firebaseConfig && firebaseConfig.projectId) {
  try {
    app = getApps().length === 0 ? initializeApp({
      projectId: firebaseConfig.projectId,
    }) : getApp();

    // Initialize Firestore with the named database ID from config
    const databaseId = firebaseConfig.firestoreDatabaseId || "(default)";
    db = getFirestore(app, databaseId);
    console.log(`[Firebase Admin] Initialized successfully for project: ${firebaseConfig.projectId}, database: ${databaseId}`);
  } catch (err) {
    console.error("[Firebase Admin] Error initializing Admin SDK:", err);
  }
} else {
  console.warn("[Firebase Admin] No configuration found in firebase-applet-config.json. Admin SDK not initialized.");
}

/**
 * Uploads a base64 image directly to Firestore for global persistence.
 * @param filename The unique name of the image file (e.g. "hero_banner.png").
 * @param base64Image The full base64 string including data URI prefix.
 * @param assetType The category of the image (e.g. "hero", "game", "avatar").
 * @param gameId Optional associated game ID.
 */
export async function uploadImageToFirebase(
  filename: string,
  base64Image: string,
  assetType: string,
  gameId?: string
): Promise<string | null> {
  if (!db) {
    console.warn("[Firebase Admin] Firestore not initialized, skipping save");
    return null;
  }

  try {
    const docRef = db.collection("website_images").doc(filename);
    await docRef.set({
      filename,
      base64Image,
      assetType,
      gameId: gameId || null,
      uploadedAt: Timestamp.now(),
    });
    console.log(`[Firebase Admin] Image successfully uploaded to Firestore: ${filename}`);
    return `/api/images/${filename}`;
  } catch (err) {
    console.error(`[Firebase Admin] Failed to upload image ${filename}:`, err);
    return null;
  }
}

/**
 * Retrieves a base64 image from Firestore by its filename.
 * @param filename The filename to look up.
 * @returns The base64 data URI, or null if not found/error.
 */
export async function retrieveImageFromFirebase(filename: string): Promise<string | null> {
  if (!db) {
    console.warn("[Firebase Admin] Firestore not initialized, skipping fetch");
    return null;
  }

  try {
    const docRef = db.collection("website_images").doc(filename);
    const docSnap = await docRef.get();

    if (docSnap.exists) {
      const data = docSnap.data();
      return data?.base64Image || null;
    }
    return null;
  } catch (err) {
    console.error(`[Firebase Admin] Failed to retrieve image ${filename}:`, err);
    return null;
  }
}

export { app, db };
