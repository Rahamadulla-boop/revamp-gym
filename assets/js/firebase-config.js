// Firebase Configuration and Initializer with Mock Fallback
// This file checks if a custom Firebase configuration is available.
// If not, it initializes a LocalStorage-based Mock service to allow testing without live credentials.

const MOCK_CONFIG = {
  apiKey: "MOCK_API_KEY",
  authDomain: "revamp-fitness-mock.firebaseapp.com",
  projectId: "revamp-fitness-mock",
  storageBucket: "revamp-fitness-mock.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:mock123"
};

// Check if credentials exist in localStorage or if we have a config object in window
let firebaseConfig = null;
try {
  const savedConfig = localStorage.getItem('revamp_firebase_config');
  if (savedConfig) {
    firebaseConfig = JSON.parse(savedConfig);
  }
} catch (e) {
  console.warn("Could not read Firebase config from localStorage", e);
}

// Fallback to window config if available
if (!firebaseConfig && window.firebaseConfig) {
  firebaseConfig = window.firebaseConfig;
}

const isMock = !firebaseConfig || firebaseConfig.apiKey === "MOCK_API_KEY" || !firebaseConfig.apiKey;

let dbInstance = null;
let authInstance = null;
let storageInstance = null;
let appInstance = null;

// Mock Firebase Classes for Offline/Local Testing
class MockAuth {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem('revamp_mock_user')) || null;
    this.listeners = [];
  }

  onAuthStateChanged(callback) {
    this.listeners.push(callback);
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  async signInWithEmailAndPassword(email, password) {
    // Basic mock login: admin@revamp.com / admin123
    if (email === 'admin@revamp.com' && password === 'admin123') {
      const user = { uid: 'mock-admin-uid', email: 'admin@revamp.com', displayName: 'Revamp Admin' };
      this.currentUser = user;
      localStorage.setItem('revamp_mock_user', JSON.stringify(user));
      this.listeners.forEach(l => l(user));
      return { user };
    } else {
      throw new Error("Invalid admin credentials. Use admin@revamp.com / admin123 for local testing.");
    }
  }

  async signOut() {
    this.currentUser = null;
    localStorage.removeItem('revamp_mock_user');
    this.listeners.forEach(l => l(null));
  }
}

export function compressImage(file, maxWidth = 800, maxHeight = 800, quality = 0.7) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      // If it is a video, read it directly
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }

    const img = new Image();
    const reader = new FileReader();
    
    reader.onload = (e) => {
      img.src = e.target.result;
    };
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      
      // Compress to JPEG format
      const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedBase64);
    };
    
    img.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

class MockStorage {
  async uploadFile(path, file) {
    // In mock mode, we compress the image to prevent QuotaExceededError in LocalStorage
    try {
      return await compressImage(file, 800, 800, 0.7);
    } catch (e) {
      console.error("Compression failed, falling back to raw reader", e);
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
  }
}

// Global Exports
export const config = firebaseConfig || MOCK_CONFIG;
export const isUsingMock = isMock;

export function getFirebaseApp() {
  return appInstance;
}

export function getFirebaseAuth() {
  if (isMock) {
    if (!authInstance) authInstance = new MockAuth();
    return authInstance;
  }
  return authInstance;
}

export function getFirestore() {
  return dbInstance;
}

export function getFirebaseStorage() {
  if (isMock) {
    if (!storageInstance) storageInstance = new MockStorage();
    return storageInstance;
  }
  return storageInstance;
}

// Initializer helper
export async function initializeFirebase() {
  if (isMock) {
    console.log("🔥 Running in OFFLINE MOCK MODE. Using LocalStorage for database.");
    return { isMock: true };
  }

  try {
    // Dynamic import of Firebase SDKs from CDN
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js");
    const { getAuth } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js");
    const { getFirestore: getFS } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
    const { getStorage } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js");

    appInstance = initializeApp(firebaseConfig);
    authInstance = getAuth(appInstance);
    dbInstance = getFS(appInstance);
    storageInstance = getStorage(appInstance);

    console.log("⚡ Firebase successfully connected and initialized.");
    return { isMock: false, auth: authInstance, db: dbInstance, storage: storageInstance };
  } catch (err) {
    console.error("❌ Failed to initialize Firebase SDKs. Falling back to Mock mode.", err);
    // Force mock
    localStorage.removeItem('revamp_firebase_config');
    window.location.reload();
  }
}
