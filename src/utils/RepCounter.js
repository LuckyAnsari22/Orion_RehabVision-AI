/**
 * Intelligent Rep Counter with State Machine
 * Tracks exercise repetitions with quality scoring
 */

export class RepCounter {
  constructor(config = {}) {
    this.config = {
      downThreshold: config.downThreshold || 100,
      upThreshold: config.upThreshold || 160,
      minHoldTime: config.minHoldTime || 2000,
      qualityThreshold: config.qualityThreshold || 70,
      maxRepDuration: config.maxRepDuration || 5000,
      ...config
    };
    
    this.state = 'ready';
    this.repCount = 0;
    this.repData = [];
    this.currentRep = null;
    this.onRepComplete = null;
    this.onRepFailed = null;
  }

  /**
   * Process a frame of pose analysis
   * @param {Object} analysis - Pose analysis result with angle and accuracy
   */
  processFrame(analysis) {
    const angle = analysis.kneeAngle || analysis.angle || 0;
    const quality = analysis.accuracy || 0;
    const now = Date.now();
    
    switch (this.state) {
      case 'ready':
        // Starting position (knee extended/up position)
        if (angle > this.config.upThreshold) {
          this.state = 'down';
          this.currentRep = {
            startTime: now,
            startAngle: angle,
            minAngle: angle,
            maxAngle: angle,
            qualities: [quality],
            corrections: []
          };
        }
        break;
        
      case 'down':
        // Track descent
        this.currentRep.minAngle = Math.min(this.currentRep.minAngle, angle);
        this.currentRep.maxAngle = Math.max(this.currentRep.maxAngle, angle);
        this.currentRep.qualities.push(quality);
        
        // Store corrections
        if (analysis.corrections && analysis.corrections.length > 0) {
          this.currentRep.corrections.push(...analysis.corrections);
        }
        
        // Reached bottom (target angle range)
        const targetAngle = this.config.targetAngle || 90;
        const tolerance = this.config.tolerance || 10;
        if (angle < (targetAngle + tolerance) && angle > (targetAngle - tolerance)) {
          this.state = 'hold';
          this.currentRep.holdStart = now;
          this.currentRep.holdAngle = angle;
        }
        
        // Failed if too slow
        if (now - this.currentRep.startTime > this.config.maxRepDuration) {
          this.failRep('Movement too slow - try to move more smoothly');
        }
        break;
        
      case 'hold':
        // Track hold duration
        const holdTime = now - this.currentRep.holdStart;
        this.currentRep.qualities.push(quality);
        
        // Store corrections during hold
        if (analysis.corrections && analysis.corrections.length > 0) {
          this.currentRep.corrections.push(...analysis.corrections);
        }
        
        // Held for required time
        if (holdTime >= this.config.minHoldTime) {
          this.state = 'up';
          this.currentRep.holdDuration = holdTime;
        }
        
        // Check if moved out of hold position too early
        const currentTargetAngle = this.config.targetAngle || 90;
        const currentTolerance = this.config.tolerance || 10;
        if (Math.abs(angle - currentTargetAngle) > currentTolerance * 2) {
          this.failRep('Did not hold position long enough');
        }
        break;
        
      case 'up':
        // Track return
        this.currentRep.qualities.push(quality);
        this.currentRep.maxAngle = Math.max(this.currentRep.maxAngle, angle);
        
        // Store corrections
        if (analysis.corrections && analysis.corrections.length > 0) {
          this.currentRep.corrections.push(...analysis.corrections);
        }
        
        // Returned to start
        if (angle > this.config.upThreshold) {
          this.completeRep();
        }
        
        // Failed if too slow returning
        if (now - this.currentRep.startTime > this.config.maxRepDuration * 1.5) {
          this.failRep('Return movement too slow');
        }
        break;
    }
  }

  /**
   * Complete a rep and validate quality
   */
  completeRep() {
    const avgQuality = this.currentRep.qualities.length > 0
      ? this.currentRep.qualities.reduce((a, b) => a + b, 0) / this.currentRep.qualities.length
      : 0;
    
    const repValid = avgQuality >= this.config.qualityThreshold;
    const duration = Date.now() - this.currentRep.startTime;
    
    if (repValid) {
      this.repCount++;
    }
    
    const repResult = {
      repNumber: this.repCount,
      avgQuality: Math.round(avgQuality),
      duration: duration,
      minAngle: this.currentRep.minAngle,
      maxAngle: this.currentRep.maxAngle,
      holdDuration: this.currentRep.holdDuration || 0,
      counted: repValid,
      corrections: this.currentRep.corrections,
      timestamp: Date.now()
    };
    
    this.repData.push(repResult);
    
    // Trigger callbacks
    if (repValid && this.onRepComplete) {
      this.onRepComplete(repResult);
    } else if (!repValid && this.onRepFailed) {
      this.onRepFailed(`Rep quality too low: ${Math.round(avgQuality)}% (need ${this.config.qualityThreshold}%)`);
    }
    
    // Reset for next rep
    this.state = 'ready';
    this.currentRep = null;
  }

  /**
   * Fail current rep
   * @param {string} reason - Reason for failure
   */
  failRep(reason) {
    const failedRep = {
      repNumber: this.repCount,
      avgQuality: this.currentRep ? 
        Math.round(this.currentRep.qualities.reduce((a, b) => a + b, 0) / this.currentRep.qualities.length) : 0,
      duration: this.currentRep ? Date.now() - this.currentRep.startTime : 0,
      counted: false,
      reason: reason,
      timestamp: Date.now()
    };
    
    this.repData.push(failedRep);
    
    if (this.onRepFailed) {
      this.onRepFailed(reason);
    }
    
    this.state = 'ready';
    this.currentRep = null;
  }

  /**
   * Reset counter
   */
  reset() {
    this.state = 'ready';
    this.repCount = 0;
    this.repData = [];
    this.currentRep = null;
  }

  /**
   * Get current statistics
   * @returns {Object} Current stats
   */
  getStats() {
    const validReps = this.repData.filter(r => r.counted);
    const avgQuality = validReps.length > 0
      ? validReps.reduce((sum, r) => sum + r.avgQuality, 0) / validReps.length
      : 0;
    
    const avgDuration = validReps.length > 0
      ? validReps.reduce((sum, r) => sum + r.duration, 0) / validReps.length
      : 0;
    
    return {
      totalReps: this.repCount,
      validReps: validReps.length,
      failedReps: this.repData.length - validReps.length,
      avgQuality: Math.round(avgQuality),
      avgDuration: Math.round(avgDuration),
      repData: this.repData
    };
  }

  /**
   * Calculate fatigue index
   * @returns {number} Fatigue percentage (0-100)
   */
  calculateFatigueIndex() {
    if (this.repData.length < 3) return 0;
    
    const validReps = this.repData.filter(r => r.counted);
    if (validReps.length < 3) return 0;
    
    // Compare first third vs last third
    const firstThird = validReps.slice(0, Math.ceil(validReps.length / 3));
    const lastThird = validReps.slice(-Math.ceil(validReps.length / 3));
    
    const firstAvg = firstThird.reduce((sum, r) => sum + r.avgQuality, 0) / firstThird.length;
    const lastAvg = lastThird.reduce((sum, r) => sum + r.avgQuality, 0) / lastThird.length;
    
    const decline = firstAvg - lastAvg;
    return Math.max(0, Math.min(100, (decline / firstAvg) * 100));
  }
}

export default RepCounter;
