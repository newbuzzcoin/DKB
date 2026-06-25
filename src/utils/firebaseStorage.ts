import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc, Firestore, serverTimestamp } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Safe initialization of Firebase Client SDK
let app: FirebaseApp | null = null;
let db: Firestore | null = null;

if (firebaseConfig && firebaseConfig.projectId) {
  try {
    app = getApps().length === 0 ? initializeApp({
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      messagingSenderId: firebaseConfig.messagingSenderId,
      appId: firebaseConfig.appId,
    }) : getApp();

    // Initialize Firestore with the named database ID from config
    const databaseId = firebaseConfig.firestoreDatabaseId || "(default)";
    db = getFirestore(app, databaseId);
    console.log(`[Firebase Client] Initialized successfully for project: ${firebaseConfig.projectId}, database: ${databaseId}`);
  } catch (err) {
    console.error("[Firebase Client] Error initializing client SDK:", err);
  }
} else {
  console.warn("[Firebase Client] No configuration found in firebase-applet-config.json. Client SDK not initialized.");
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
    console.warn("[Firebase Client] Firestore not initialized, skipping save");
    return null;
  }

  try {
    const docRef = doc(db, "website_images", filename);
    await setDoc(docRef, {
      filename,
      base64Image,
      assetType,
      gameId: gameId || null,
      uploadedAt: serverTimestamp(),
    });
    console.log(`[Firebase Client] Image successfully uploaded to Firestore: ${filename}`);
    return `/api/images/${filename}`;
  } catch (err) {
    console.error(`[Firebase Client] Failed to upload image ${filename}:`, err);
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
    console.warn("[Firebase Client] Firestore not initialized, skipping fetch");
    return null;
  }

  try {
    const docRef = doc(db, "website_images", filename);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return data?.base64Image || null;
    }
    return null;
  } catch (err) {
    console.error(`[Firebase Client] Failed to retrieve image ${filename}:`, err);
    return null;
  }
}

export { app, db };
