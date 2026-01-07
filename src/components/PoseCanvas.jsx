import React, { useRef, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { getPoseConnections } from '../services/mediapipeService';

/**
 * PoseCanvas Component
 * Draws skeleton overlay on video feed
 */
const PoseCanvas = ({ landmarks, corrections = [], videoElement, style }) => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    if (!landmarks || !canvasRef.current || !videoElement) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Match video dimensions
    if (videoElement.videoWidth && videoElement.videoHeight) {
      canvas.width = videoElement.videoWidth;
      canvas.height = videoElement.videoHeight;
    }
    
    // Clear previous frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Get connections
    const connections = getPoseConnections();
    
    // Draw connections
    connections.forEach(([start, end]) => {
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];
      
      if (!startPoint || !endPoint || 
          startPoint.visibility < 0.5 || endPoint.visibility < 0.5) {
        return;
      }
      
      // Check if this connection has corrections
      const hasIssue = corrections.some(c => {
        const joint = c.joint?.toLowerCase();
        return (
          (joint === 'knee' && (start === 25 || end === 25 || start === 26 || end === 26)) ||
          (joint === 'hip' && (start === 23 || end === 23 || start === 24 || end === 24)) ||
          (joint === 'shoulder' && (start === 11 || end === 11 || start === 12 || end === 12)) ||
          (joint === 'ankle' && (start === 27 || end === 27 || start === 28 || end === 28))
        );
      });
      
      // Color based on corrections
      ctx.strokeStyle = hasIssue ? '#FF5252' : '#4CAF50';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(startPoint.x * canvas.width, startPoint.y * canvas.height);
      ctx.lineTo(endPoint.x * canvas.width, endPoint.y * canvas.height);
      ctx.stroke();
    });
    
    // Draw keypoints
    landmarks.forEach((point, idx) => {
      if (point.visibility < 0.5) return;
      
      // Highlight key joints
      const isKeyJoint = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].includes(idx);
      
      ctx.fillStyle = isKeyJoint ? '#FFFFFF' : '#CCCCCC';
      ctx.beginPath();
      ctx.arc(
        point.x * canvas.width,
        point.y * canvas.height,
        isKeyJoint ? 8 : 6,
        0,
        2 * Math.PI
      );
      ctx.fill();
      
      // Draw border
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    
    // Draw angle arcs for key joints (if corrections exist)
    if (corrections.length > 0) {
      corrections.forEach(correction => {
        if (correction.joint === 'knee' && landmarks[25]) {
          const knee = landmarks[25];
          const hip = landmarks[23];
          const ankle = landmarks[27];
          
          if (hip && ankle && hip.visibility > 0.5 && ankle.visibility > 0.5) {
            ctx.strokeStyle = '#FFC107';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(
              knee.x * canvas.width,
              knee.y * canvas.height,
              50,
              Math.atan2(hip.y - knee.y, hip.x - knee.x),
              Math.atan2(ankle.y - knee.y, ankle.x - knee.x)
            );
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      });
    }
  }, [landmarks, corrections, videoElement]);
  
  return (
    <canvas
      ref={canvasRef}
      style={[styles.canvas, style]}
    />
  );
};

const styles = StyleSheet.create({
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 1,
  },
});

export default PoseCanvas;
