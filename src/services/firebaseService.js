/**
 * Firebase Service
 * Handles authentication, Firestore operations, and storage
 */

import { auth, db } from '../config/firebaseConfig';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut,
  onAuthStateChanged 
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Initialize storage
let storage = null;
try {
  storage = getStorage();
} catch (err) {
  console.warn("Firebase Storage not available:", err);
}

/**
 * Sign in with Google
 * @returns {Promise<Object>} User credential
 */
export const signInWithGoogle = async () => {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Google sign-in error:", error);
    throw error;
  }
};

/**
 * Sign out
 */
export const signOut = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error("Sign out error:", error);
    throw error;
  }
};

/**
 * Get current user
 * @returns {Object|null} Current user
 */
export const getCurrentUser = () => {
  return auth.currentUser;
};

/**
 * Listen to auth state changes
 * @param {Function} callback - Callback function
 * @returns {Function} Unsubscribe function
 */
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Save user profile
 * @param {string} userId - User ID
 * @param {Object} profile - User profile data
 */
export const saveUserProfile = async (userId, profile) => {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      profile: {
        ...profile,
        updatedAt: serverTimestamp()
      }
    }, { merge: true });
  } catch (error) {
    console.error("Error saving user profile:", error);
    throw error;
  }
};

/**
 * Get user profile
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User profile
 */
export const getUserProfile = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error getting user profile:", error);
    throw error;
  }
};

/**
 * Save medical profile
 * @param {string} userId - User ID
 * @param {Object} medicalProfile - Medical profile data
 */
export const saveMedicalProfile = async (userId, medicalProfile) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      medicalProfile: {
        ...medicalProfile,
        updatedAt: serverTimestamp()
      }
    });
  } catch (error) {
    console.error("Error saving medical profile:", error);
    throw error;
  }
};

/**
 * Save exercise session
 * @param {string} userId - User ID
 * @param {Object} sessionData - Session data
 * @returns {Promise<string>} Session ID
 */
export const saveSession = async (userId, sessionData) => {
  try {
    const sessionsRef = collection(db, 'users', userId, 'sessions');
    const docRef = await addDoc(sessionsRef, {
      ...sessionData,
      timestamp: serverTimestamp(),
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving session:", error);
    throw error;
  }
};

/**
 * Get user sessions
 * @param {string} userId - User ID
 * @param {number} limitCount - Number of sessions to fetch
 * @returns {Promise<Array>} Array of sessions
 */
export const getUserSessions = async (userId, limitCount = 50) => {
  try {
    const sessionsRef = collection(db, 'users', userId, 'sessions');
    const q = query(
      sessionsRef,
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const sessions = [];
    
    querySnapshot.forEach((doc) => {
      sessions.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return sessions;
  } catch (error) {
    console.error("Error getting sessions:", error);
    throw error;
  }
};

/**
 * Get session by ID
 * @param {string} userId - User ID
 * @param {string} sessionId - Session ID
 * @returns {Promise<Object>} Session data
 */
export const getSession = async (userId, sessionId) => {
  try {
    const sessionRef = doc(db, 'users', userId, 'sessions', sessionId);
    const sessionSnap = await getDoc(sessionRef);
    
    if (sessionSnap.exists()) {
      return {
        id: sessionSnap.id,
        ...sessionSnap.data()
      };
    }
    return null;
  } catch (error) {
    console.error("Error getting session:", error);
    throw error;
  }
};

/**
 * Update user stats
 * @param {string} userId - User ID
 * @param {Object} stats - Stats to update
 */
export const updateUserStats = async (userId, stats) => {
  try {
    const userRef = doc(db, 'users', userId);
    const currentData = await getDoc(userRef);
    const currentStats = currentData.data()?.stats || {};
    
    await updateDoc(userRef, {
      stats: {
        ...currentStats,
        ...stats,
        updatedAt: serverTimestamp()
      }
    });
  } catch (error) {
    console.error("Error updating stats:", error);
    throw error;
  }
};

/**
 * Upload pose snapshot image
 * @param {string} userId - User ID
 * @param {string} imageUri - Image URI or blob
 * @returns {Promise<string>} Download URL
 */
export const uploadPoseSnapshot = async (userId, imageUri) => {
  try {
    if (!storage) {
      console.warn("Firebase Storage not initialized");
      return null;
    }
    
    const filename = `${Date.now()}.jpg`;
    const storageRef = ref(storage, `poses/${userId}/${filename}`);
    
    // Convert URI to blob if needed
    let blob;
    if (typeof imageUri === 'string' && imageUri.startsWith('http')) {
      const response = await fetch(imageUri);
      blob = await response.blob();
    } else if (imageUri instanceof Blob) {
      blob = imageUri;
    } else {
      throw new Error("Invalid image format");
    }
    
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading pose snapshot:", error);
    return null; // Return null instead of throwing to prevent crashes
  }
};

/**
 * Save exercise configuration
 * @param {Object} exerciseConfig - Exercise configuration
 * @returns {Promise<string>} Exercise ID
 */
export const saveExerciseConfig = async (exerciseConfig) => {
  try {
    const exercisesRef = collection(db, 'exercises');
    const docRef = await addDoc(exercisesRef, {
      ...exerciseConfig,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving exercise config:", error);
    throw error;
  }
};

/**
 * Get exercise configurations
 * @returns {Promise<Array>} Array of exercises
 */
export const getExerciseConfigs = async () => {
  try {
    const exercisesRef = collection(db, 'exercises');
    const querySnapshot = await getDocs(exercisesRef);
    
    const exercises = [];
    querySnapshot.forEach((doc) => {
      exercises.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return exercises;
  } catch (error) {
    console.error("Error getting exercises:", error);
    throw error;
  }
};

export default {
  signInWithGoogle,
  signOut,
  getCurrentUser,
  onAuthStateChange,
  saveUserProfile,
  getUserProfile,
  saveMedicalProfile,
  saveSession,
  getUserSessions,
  getSession,
  updateUserStats,
  uploadPoseSnapshot,
  saveExerciseConfig,
  getExerciseConfigs
};
