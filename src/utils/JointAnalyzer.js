/**
 * Clinical-Grade Joint Angle Analyzer
 * Uses 3D world coordinates to avoid camera perspective distortion
 * Reference: "Joint angle estimation during shoulder abduction exercise" (BioMedical Engineering OnLine, 2024)
 */

export class JointAnalyzer {
  /**
   * Calculate 3D angle using world coordinates (most accurate)
   * Avoids camera perspective distortion
   * @param {Object} point1 - First point {x, y, z}
   * @param {Object} point2 - Vertex point {x, y, z}
   * @param {Object} point3 - Third point {x, y, z}
   * @returns {number} Angle in degrees
   */
  calculate3DAngle(point1, point2, point3) {
    // Vector from point2 to point1
    const v1 = {
      x: point1.x - point2.x,
      y: point1.y - point2.y,
      z: point1.z - point2.z
    };
    
    // Vector from point2 to point3
    const v2 = {
      x: point3.x - point2.x,
      y: point3.y - point2.y,
      z: point3.z - point2.z
    };
    
    // Dot product
    const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
    
    // Magnitudes
    const mag1 = Math.sqrt(v1.x**2 + v1.y**2 + v1.z**2);
    const mag2 = Math.sqrt(v2.x**2 + v2.y**2 + v2.z**2);
    
    // Avoid division by zero
    if (mag1 === 0 || mag2 === 0) {
      return 0;
    }
    
    // Angle in degrees
    const cosAngle = Math.max(-1, Math.min(1, dot / (mag1 * mag2))); // Clamp to [-1, 1]
    const angle = Math.acos(cosAngle) * (180 / Math.PI);
    return angle;
  }

  /**
   * Calculate 2D angle (fallback when world coordinates unavailable)
   * @param {Object} point1 - First point {x, y}
   * @param {Object} point2 - Vertex point {x, y}
   * @param {Object} point3 - Third point {x, y}
   * @returns {number} Angle in degrees
   */
  calculate2DAngle(point1, point2, point3) {
    const radians = Math.atan2(point3.y - point2.y, point3.x - point2.x) - 
                    Math.atan2(point1.y - point2.y, point1.x - point2.x);
    let angle = Math.abs(radians * 180.0 / Math.PI);
    if (angle > 180.0) angle = 360 - angle;
    return angle;
  }

  /**
   * Comprehensive knee analysis with compensations
   * @param {Array} worldLandmarks - MediaPipe world landmarks array
   * @param {Object} config - Exercise configuration
   * @returns {Object} Analysis result with angle, accuracy, corrections
   */
  analyzeKneeFlexion(worldLandmarks, config = {}) {
    const target = config.targetAngle || 90;
    const tolerance = config.tolerance || 10;
    
    // MediaPipe landmark indices
    // Left leg: 23 (hip), 25 (knee), 27 (ankle)
    // Right leg: 24 (hip), 26 (knee), 28 (ankle)
    
    const leftHip = worldLandmarks[23];
    const leftKnee = worldLandmarks[25];
    const leftAnkle = worldLandmarks[27];
    
    const rightHip = worldLandmarks[24];
    const rightKnee = worldLandmarks[26];
    const rightAnkle = worldLandmarks[28];
    
    // Use left leg by default (can be configured)
    const hip = leftHip;
    const knee = leftKnee;
    const ankle = leftAnkle;
    
    // Check visibility
    if (!hip || !knee || !ankle || 
        hip.visibility < 0.5 || knee.visibility < 0.5 || ankle.visibility < 0.5) {
      return {
        kneeAngle: 0,
        accuracy: 0,
        corrections: [{
          severity: 'high',
          message: 'Please position yourself so your full body is visible',
          joint: 'visibility'
        }],
        severity: 'high'
      };
    }
    
    // Calculate primary joint angle using 3D coordinates
    const kneeAngle = this.calculate3DAngle(hip, knee, ankle);
    
    // Check for compensations
    const hipTilt = Math.abs(leftHip.y - rightHip.y);
    const trunkLean = this.calculateTrunkAngle(worldLandmarks);
    
    const corrections = [];
    
    // Primary correction
    if (Math.abs(kneeAngle - target) > tolerance) {
      corrections.push({
        severity: Math.abs(kneeAngle - target) > 20 ? 'high' : 'medium',
        message: kneeAngle < target 
          ? `Bend knee ${Math.round(target - kneeAngle)}° more`
          : `Straighten knee ${Math.round(kneeAngle - target)}° less`,
        joint: 'knee',
        current: Math.round(kneeAngle),
        target
      });
    }
    
    // Compensation patterns
    if (hipTilt > 0.05) {
      corrections.push({
        severity: 'medium',
        message: 'Keep hips level - avoid tilting',
        joint: 'hip'
      });
    }
    
    if (Math.abs(trunkLean) > 15) {
      corrections.push({
        severity: 'low',
        message: 'Maintain upright posture',
        joint: 'trunk'
      });
    }
    
    // Calculate quality score
    const angleError = Math.abs(kneeAngle - target);
    const accuracy = Math.max(0, 100 - angleError * 3 - corrections.length * 10);
    
    return {
      kneeAngle: Math.round(kneeAngle),
      accuracy: Math.round(accuracy),
      corrections,
      severity: corrections.some(c => c.severity === 'high') ? 'high' 
        : corrections.length > 0 ? 'medium' : 'low'
    };
  }

  /**
   * Analyze shoulder flexion
   * @param {Array} worldLandmarks - MediaPipe world landmarks
   * @param {Object} config - Exercise configuration
   * @returns {Object} Analysis result
   */
  analyzeShoulderFlexion(worldLandmarks, config = {}) {
    const target = config.targetAngle || 180;
    const tolerance = config.tolerance || 20;
    
    // MediaPipe indices: 11 (left shoulder), 13 (left elbow), 15 (left wrist)
    const shoulder = worldLandmarks[11];
    const elbow = worldLandmarks[13];
    const wrist = worldLandmarks[15];
    
    if (!shoulder || !elbow || !wrist ||
        shoulder.visibility < 0.5 || elbow.visibility < 0.5 || wrist.visibility < 0.5) {
      return {
        shoulderAngle: 0,
        accuracy: 0,
        corrections: [{
          severity: 'high',
          message: 'Please position your arms so they are fully visible',
          joint: 'visibility'
        }],
        severity: 'high'
      };
    }
    
    const shoulderAngle = this.calculate3DAngle(elbow, shoulder, { x: shoulder.x, y: shoulder.y - 1, z: shoulder.z });
    
    const corrections = [];
    if (Math.abs(shoulderAngle - target) > tolerance) {
      corrections.push({
        severity: 'medium',
        message: shoulderAngle < target 
          ? `Raise your arm ${Math.round(target - shoulderAngle)}° higher`
          : `Lower your arm ${Math.round(shoulderAngle - target)}°`,
        joint: 'shoulder',
        current: Math.round(shoulderAngle),
        target
      });
    }
    
    const angleError = Math.abs(shoulderAngle - target);
    const accuracy = Math.max(0, 100 - angleError * 2);
    
    return {
      shoulderAngle: Math.round(shoulderAngle),
      accuracy: Math.round(accuracy),
      corrections,
      severity: corrections.length > 0 ? 'medium' : 'low'
    };
  }

  /**
   * Calculate trunk angle (for posture analysis)
   * @param {Array} worldLandmarks - MediaPipe world landmarks
   * @returns {number} Trunk lean angle in degrees
   */
  calculateTrunkAngle(worldLandmarks) {
    const leftShoulder = worldLandmarks[11];
    const rightShoulder = worldLandmarks[12];
    const leftHip = worldLandmarks[23];
    const rightHip = worldLandmarks[24];
    
    if (!leftShoulder || !leftHip) return 0;
    
    const shoulderMid = {
      x: (leftShoulder.x + rightShoulder.x) / 2,
      y: (leftShoulder.y + rightShoulder.y) / 2,
      z: (leftShoulder.z + rightShoulder.z) / 2
    };
    
    const hipMid = {
      x: (leftHip.x + rightHip.x) / 2,
      y: (leftHip.y + rightHip.y) / 2,
      z: (leftHip.z + rightHip.z) / 2
    };
    
    return Math.atan2(shoulderMid.x - hipMid.x, shoulderMid.y - hipMid.y) * (180 / Math.PI);
  }

  /**
   * Generic joint angle analyzer
   * @param {Array} worldLandmarks - MediaPipe world landmarks
   * @param {Object} config - {point1Index, point2Index, point3Index, targetAngle, tolerance}
   * @returns {Object} Analysis result
   */
  analyzeJoint(worldLandmarks, config) {
    const { point1Index, point2Index, point3Index, targetAngle, tolerance = 10 } = config;
    
    const point1 = worldLandmarks[point1Index];
    const point2 = worldLandmarks[point2Index];
    const point3 = worldLandmarks[point3Index];
    
    if (!point1 || !point2 || !point3 ||
        point1.visibility < 0.5 || point2.visibility < 0.5 || point3.visibility < 0.5) {
      return {
        angle: 0,
        accuracy: 0,
        corrections: [{
          severity: 'high',
          message: 'Joint not fully visible',
          joint: 'visibility'
        }],
        severity: 'high'
      };
    }
    
    const angle = this.calculate3DAngle(point1, point2, point3);
    const corrections = [];
    
    if (targetAngle && Math.abs(angle - targetAngle) > tolerance) {
      corrections.push({
        severity: Math.abs(angle - targetAngle) > 20 ? 'high' : 'medium',
        message: `Adjust angle to ${targetAngle}° (current: ${Math.round(angle)}°)`,
        joint: 'generic',
        current: Math.round(angle),
        target: targetAngle
      });
    }
    
    const angleError = targetAngle ? Math.abs(angle - targetAngle) : 0;
    const accuracy = targetAngle ? Math.max(0, 100 - angleError * 3) : 100;
    
    return {
      angle: Math.round(angle),
      accuracy: Math.round(accuracy),
      corrections,
      severity: corrections.some(c => c.severity === 'high') ? 'high' 
        : corrections.length > 0 ? 'medium' : 'low'
    };
  }
}

export default new JointAnalyzer();
