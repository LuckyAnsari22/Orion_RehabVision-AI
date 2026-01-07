/**
 * MediaPipe Pose Detection Service
 * Uses MediaPipe Pose Landmarker for real-time pose detection
 * Reference: https://developers.google.com/mediapipe/solutions/vision/pose_landmarker
 */

let poseLandmarker = null;
let vision = null;
let isInitialized = false;

/**
 * Initialize MediaPipe Pose Landmarker
 * @returns {Promise<Object>} Initialized pose landmarker
 */
export const initializePose = async () => {
  if (isInitialized && poseLandmarker) {
    return poseLandmarker;
  }

  try {
    // For web, use CDN
    if (typeof window !== 'undefined') {
      // Dynamic import for web - simplified approach
      try {
        // Use dynamic import with error handling
        const mediapipeModule = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm');
        const { PoseLandmarker, FilesetResolver } = mediapipeModule;
        
        vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        
        poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        
        isInitialized = true;
        console.log("✅ MediaPipe Pose Landmarker initialized");
        return poseLandmarker;
      } catch (importError) {
        console.warn("MediaPipe CDN import failed:", importError);
        console.warn("MediaPipe will not be available. App will continue with limited functionality.");
        // Return null so app can handle gracefully
        return null;
      }
    } else {
      console.warn("MediaPipe is only available on web platform");
      return null;
    }
  } catch (error) {
    console.error("❌ MediaPipe initialization error:", error);
    // Don't throw, return null so app can continue
    return null;
  }
};

/**
 * Process video frame for pose detection
 * @param {HTMLVideoElement} videoElement - Video element to process
 * @param {number} timestamp - Timestamp for frame
 * @returns {Promise<Object>} Detection results with landmarks and worldLandmarks
 */
export const detectPose = async (videoElement, timestamp = null) => {
  if (!poseLandmarker) {
    const initialized = await initializePose();
    if (!initialized) {
      return null; // MediaPipe not available
    }
  }

  if (!videoElement || videoElement.readyState !== videoElement.HAVE_ENOUGH_DATA) {
    return null;
  }

  try {
    const currentTimestamp = timestamp || performance.now();
    const results = await poseLandmarker.detectForVideo(videoElement, currentTimestamp);
    
    if (results.landmarks && results.landmarks.length > 0) {
      return {
        landmarks: results.landmarks[0], // 2D normalized coordinates
        worldLandmarks: results.worldLandmarks ? results.worldLandmarks[0] : null, // 3D world coordinates
        timestamp: currentTimestamp,
        hasPose: true
      };
    }
    
    return {
      landmarks: null,
      worldLandmarks: null,
      timestamp: currentTimestamp,
      hasPose: false
    };
  } catch (error) {
    console.error("Pose detection error:", error);
    return null;
  }
};

/**
 * Get MediaPipe landmark indices
 * @returns {Object} Landmark index mapping
 */
export const getLandmarkIndices = () => {
  return {
    // Face
    NOSE: 0,
    LEFT_EYE_INNER: 1,
    LEFT_EYE: 2,
    LEFT_EYE_OUTER: 3,
    RIGHT_EYE_INNER: 4,
    RIGHT_EYE: 5,
    RIGHT_EYE_OUTER: 6,
    LEFT_EAR: 7,
    RIGHT_EAR: 8,
    MOUTH_LEFT: 9,
    MOUTH_RIGHT: 10,
    
    // Upper body
    LEFT_SHOULDER: 11,
    RIGHT_SHOULDER: 12,
    LEFT_ELBOW: 13,
    RIGHT_ELBOW: 14,
    LEFT_WRIST: 15,
    RIGHT_WRIST: 16,
    LEFT_PINKY: 17,
    RIGHT_PINKY: 18,
    LEFT_INDEX: 19,
    RIGHT_INDEX: 20,
    LEFT_THUMB: 21,
    RIGHT_THUMB: 22,
    
    // Lower body
    LEFT_HIP: 23,
    RIGHT_HIP: 24,
    LEFT_KNEE: 25,
    RIGHT_KNEE: 26,
    LEFT_ANKLE: 27,
    RIGHT_ANKLE: 28,
    LEFT_HEEL: 29,
    RIGHT_HEEL: 30,
    LEFT_FOOT_INDEX: 31,
    RIGHT_FOOT_INDEX: 32
  };
};

/**
 * Get pose connections for drawing skeleton
 * @returns {Array} Array of connection pairs [startIndex, endIndex]
 */
export const getPoseConnections = () => {
  return [
    // Face
    [0, 1], [1, 2], [2, 3], [3, 7], // Left eye
    [0, 4], [4, 5], [5, 6], [6, 8], // Right eye
    [9, 10], // Mouth
    
    // Torso
    [11, 12], // Shoulders
    [11, 23], [12, 24], // Shoulder to hip
    [23, 24], // Hips
    
    // Left arm
    [11, 13], [13, 15], // Left shoulder to wrist
    [15, 17], [15, 19], [15, 21], // Left hand
    [17, 19], [19, 21], // Left hand connections
    
    // Right arm
    [12, 14], [14, 16], // Right shoulder to wrist
    [16, 18], [16, 20], [16, 22], // Right hand
    [18, 20], [20, 22], // Right hand connections
    
    // Left leg
    [23, 25], [25, 27], // Left hip to ankle
    [27, 29], [27, 31], // Left foot
    [29, 31], // Left foot connection
    
    // Right leg
    [24, 26], [26, 28], // Right hip to ankle
    [28, 30], [28, 32], // Right foot
    [30, 32] // Right foot connection
  ];
};

/**
 * Check if MediaPipe is available
 * @returns {boolean}
 */
export const isMediaPipeAvailable = () => {
  return typeof window !== 'undefined' && isInitialized;
};

/**
 * Dispose resources
 */
export const dispose = () => {
  poseLandmarker = null;
  vision = null;
  isInitialized = false;
};

export default {
  initializePose,
  detectPose,
  getLandmarkIndices,
  getPoseConnections,
  isMediaPipeAvailable,
  dispose
};
