import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { IconButton, ProgressBar } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import * as poseDetection from '@tensorflow-models/pose-detection';
import { getExerciseById } from '../../src/data/exercises';

// Initialize TensorFlow.js
tf.ready().then(() => console.log("✅ TensorFlow.js Ready:", tf.getBackend()));

export default function CameraScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const exercise = getExerciseById(id);

    const [isRecording, setIsRecording] = useState(false);
    const [feedback, setFeedback] = useState("Click Record to start");
    const [repCount, setRepCount] = useState(0);
    const [accuracy, setAccuracy] = useState(100);
    const [currentAngle, setCurrentAngle] = useState(0);
    const [targetAngle, setTargetAngle] = useState(0);
    const [formErrors, setFormErrors] = useState([]);
    const [detector, setDetector] = useState(null);
    const [modelLoading, setModelLoading] = useState(true);
    const [modelError, setModelError] = useState(null);
    const [poseDetected, setPoseDetected] = useState(false);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const animationRef = useRef(null);
    const repStateRef = useRef('ready');
    const accuracyHistoryRef = useRef([]);
    const startTimeRef = useRef(null);
    const poseBufferRef = useRef([]);
    const frameCountRef = useRef(0);
    const lastFrameTimeRef = useRef(0);
    const lastCorrectionTimeRef = useRef(0);
    const [fps, setFps] = useState(0);

    // Load MoveNet model
    useEffect(() => {
        let isMounted = true;

        const loadModel = async () => {
            try {
                console.log("🔄 Loading MoveNet model...");
                setModelLoading(true);
                setModelError(null);

                // Ensure TensorFlow is ready
                await tf.ready();
                console.log("✅ TensorFlow.js ready, backend:", tf.getBackend());

                const model = poseDetection.SupportedModels.MoveNet;
                const detectorConfig = {
                    modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
                    enableSmoothing: true,      // Reduces jitter in keypoint positions
                    minPoseScore: 0.25,          // Lower threshold for better detection
                    enableTracking: true,        // Improves consistency across frames
                    trackerType: poseDetection.TrackerType.BoundingBox
                };

                console.log("📥 Downloading MoveNet model...");
                const loadedDetector = await poseDetection.createDetector(model, detectorConfig);

                if (isMounted) {
                    setDetector(loadedDetector);
                    setModelLoading(false);
                    console.log("✅ MoveNet model loaded successfully!");
                    setFeedback("AI model ready - Click Record to start");
                }
            } catch (error) {
                console.error("❌ Model Load Error:", error);
                if (isMounted) {
                    setModelError(error.message);
                    setModelLoading(false);
                    setFeedback("Failed to load AI model - Check internet connection");

                    // Retry after 3 seconds
                    setTimeout(() => {
                        if (isMounted && !detector) {
                            console.log("🔄 Retrying model load...");
                            loadModel();
                        }
                    }, 3000);
                }
            }
        };

        loadModel();

        return () => {
            isMounted = false;
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, []);

    // Calculate angle between 3 points
    const calculateAngle = (a, b, c) => {
        const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
        let angle = Math.abs(radians * 180.0 / Math.PI);
        if (angle > 180.0) angle = 360 - angle;
        return angle;
    };

    // Calculate distance between two points
    const calculateDistance = (a, b) => {
        return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
    };

    // Analyze pose and provide real-time feedback
    const analyzePose = (keypoints) => {
        const errors = [];
        let currentAccuracy = 100;

        // Get keypoints based on exercise type
        const leftHip = keypoints[11];
        const leftKnee = keypoints[13];
        const leftAnkle = keypoints[15];
        const rightHip = keypoints[12];
        const rightKnee = keypoints[14];
        const rightAnkle = keypoints[16];
        const leftShoulder = keypoints[5];
        const rightShoulder = keypoints[6];

        const minConfidence = 0.3;

        // KNEE EXTENSION EXERCISE
        if (exercise?.id === '1') {
            if (leftHip?.score > minConfidence && leftKnee?.score > minConfidence && leftAnkle?.score > minConfidence) {
                const kneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
                setCurrentAngle(Math.round(kneeAngle));

                // Check posture alignment
                if (leftShoulder?.score > minConfidence && rightShoulder?.score > minConfidence) {
                    const shoulderDistance = calculateDistance(leftShoulder, rightShoulder);
                    const hipDistance = calculateDistance(leftHip, rightHip);

                    if (Math.abs(shoulderDistance - hipDistance) > 50) {
                        errors.push("⚠️ Keep your back straight");
                        currentAccuracy -= 10;
                    }
                }

                // Rep counting state machine
                if (repStateRef.current === 'ready') {
                    setTargetAngle(90);
                    if (kneeAngle < 105) {
                        repStateRef.current = 'down';
                        setFeedback("✅ Good bend! Now straighten your leg");
                    } else if (kneeAngle > 160) {
                        setFeedback("🔵 Bend your knee to 90°");
                    }
                } else if (repStateRef.current === 'down') {
                    setTargetAngle(170);
                    if (kneeAngle > 160) {
                        repStateRef.current = 'ready';
                        setRepCount(prev => prev + 1);

                        // Calculate rep accuracy
                        const avgAccuracy = accuracyHistoryRef.current.length > 0
                            ? accuracyHistoryRef.current.reduce((a, b) => a + b, 0) / accuracyHistoryRef.current.length
                            : 100;
                        setAccuracy(Math.round(avgAccuracy));

                        setFeedback("🎉 Rep Complete! Perfect form!");
                        setTimeout(() => setFeedback("🔵 Bend again"), 1500);
                    } else if (kneeAngle < 160) {
                        setFeedback("⬆️ Straighten more (target: 170°)");
                    }
                }

                // Real-time form feedback with debouncing
                const CORRECTION_COOLDOWN = 3000; // 3 seconds
                const now = Date.now();

                if (kneeAngle < 75) {
                    if (now - lastCorrectionTimeRef.current > CORRECTION_COOLDOWN) {
                        errors.push("❌ Too deep! Don't bend past 90°");
                        lastCorrectionTimeRef.current = now;
                    }
                    currentAccuracy -= 20;
                } else if (kneeAngle >= 85 && kneeAngle <= 95 && repStateRef.current === 'ready') {
                    errors.push("✅ Perfect 90° bend!");
                    currentAccuracy = Math.max(currentAccuracy, 95);
                } else if (kneeAngle >= 165 && kneeAngle <= 175 && repStateRef.current === 'down') {
                    errors.push("✅ Excellent extension!");
                    currentAccuracy = Math.max(currentAccuracy, 95);
                }

                // Angle deviation from target
                const targetAngleValue = repStateRef.current === 'ready' ? 90 : 170;
                const deviation = Math.abs(kneeAngle - targetAngleValue);
                const angleAccuracy = Math.max(0, 100 - (deviation * 2));
                currentAccuracy = Math.min(currentAccuracy, angleAccuracy);

                // Store accuracy for averaging
                accuracyHistoryRef.current.push(currentAccuracy);
                if (accuracyHistoryRef.current.length > 30) {
                    accuracyHistoryRef.current.shift();
                }

                setFormErrors(errors);
                return true;
            }
        }

        // SHOULDER FLEXION EXERCISE
        else if (exercise?.id === '2') {
            const leftElbow = keypoints[7];
            const leftWrist = keypoints[9];

            if (leftShoulder?.score > minConfidence && leftElbow?.score > minConfidence && leftWrist?.score > minConfidence) {
                const shoulderAngle = calculateAngle(leftHip, leftShoulder, leftElbow);
                setCurrentAngle(Math.round(shoulderAngle));

                if (repStateRef.current === 'ready') {
                    setTargetAngle(180);
                    if (shoulderAngle > 160) {
                        repStateRef.current = 'down';
                        setFeedback("✅ Arms up! Now lower them");
                    } else {
                        setFeedback("⬆️ Raise your arms overhead");
                    }
                } else if (repStateRef.current === 'down') {
                    setTargetAngle(0);
                    if (shoulderAngle < 30) {
                        repStateRef.current = 'ready';
                        setRepCount(prev => prev + 1);
                        setFeedback("🎉 Rep Complete!");
                        setTimeout(() => setFeedback("⬆️ Raise arms again"), 1500);
                    }
                }

                const deviation = Math.abs(shoulderAngle - (repStateRef.current === 'ready' ? 180 : 0));
                currentAccuracy = Math.max(0, 100 - deviation);
                setFormErrors(errors);
                return true;
            }
        }

        return false;
    };

    // Smooth pose data to reduce jitter
    const smoothPose = (currentPose) => {
        const BUFFER_SIZE = 5;
        poseBufferRef.current.push(currentPose);
        if (poseBufferRef.current.length > BUFFER_SIZE) {
            poseBufferRef.current.shift();
        }

        // Return average of recent poses
        if (poseBufferRef.current.length < 2) return currentPose;

        const averaged = currentPose.keypoints.map((kp, idx) => {
            const sum = poseBufferRef.current.reduce((acc, pose) => {
                const point = pose.keypoints[idx];
                return {
                    x: acc.x + point.x,
                    y: acc.y + point.y,
                    score: acc.score + point.score
                };
            }, { x: 0, y: 0, score: 0 });

            return {
                ...kp,
                x: sum.x / poseBufferRef.current.length,
                y: sum.y / poseBufferRef.current.length,
                score: sum.score / poseBufferRef.current.length
            };
        });

        return { keypoints: averaged };
    };

    // Main pose detection loop with frame rate control
    const detectPose = async () => {
        if (!detector || !videoRef.current || !canvasRef.current || !isRecording) {
            return;
        }

        const now = performance.now();
        const TARGET_FPS = 30;
        const FRAME_INTERVAL = 1000 / TARGET_FPS;

        // Frame rate control
        if (now - lastFrameTimeRef.current < FRAME_INTERVAL) {
            animationRef.current = requestAnimationFrame(detectPose);
            return;
        }

        // Performance monitoring
        frameCountRef.current++;
        if (frameCountRef.current % 30 === 0) {
            const elapsed = now - (startTimeRef.current || now);
            const currentFps = (frameCountRef.current / elapsed) * 1000;
            setFps(Math.round(currentFps));
            console.log(`📊 Performance: ${currentFps.toFixed(1)} FPS`);
        }

        try {
            const poses = await detector.estimatePoses(videoRef.current);

            if (poses.length > 0) {
                const rawPose = poses[0];
                const smoothedPose = smoothPose(rawPose);

                // Only log every 30 frames to reduce console spam
                if (frameCountRef.current % 30 === 0) {
                    console.log("✅ Pose detected! Keypoints:", smoothedPose.keypoints.length,
                        "Avg confidence:", (smoothedPose.keypoints.reduce((sum, kp) => sum + kp.score, 0) / smoothedPose.keypoints.length).toFixed(2));
                }

                setPoseDetected(true);
                drawPose(smoothedPose.keypoints);
                analyzePose(smoothedPose.keypoints);
            } else {
                if (frameCountRef.current % 30 === 0) {
                    console.log("⚠️ No pose detected in frame");
                }
                setPoseDetected(false);
                clearCanvas();
                setFeedback("📹 Step back - show full body in frame");
                setFormErrors(["No pose detected"]);
            }
        } catch (error) {
            console.error("❌ Detection error:", error);
        }

        lastFrameTimeRef.current = now;
        animationRef.current = requestAnimationFrame(detectPose);
    };

    // Draw skeleton with visual feedback
    const drawPose = (keypoints) => {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (!canvas || !video) {
            console.error("❌ Canvas or video not available for drawing");
            return;
        }

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const scaleX = canvas.width / video.videoWidth;
        const scaleY = canvas.height / video.videoHeight;

        console.log("🎨 Drawing skeleton. Canvas:", canvas.width, "x", canvas.height, "Video:", video.videoWidth, "x", video.videoHeight, "Scale:", scaleX.toFixed(2), scaleY.toFixed(2));

        // Define connections
        const connections = [
            [5, 6], [5, 7], [7, 9], [6, 8], [8, 10], // Arms
            [5, 11], [6, 12], [11, 12], // Torso
            [11, 13], [13, 15], [12, 14], [14, 16] // Legs
        ];

        // Draw connections with color based on accuracy
        const lineColor = accuracy > 80 ? '#00FF00' : accuracy > 60 ? '#FFA500' : '#FF0000';
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = lineColor;

        connections.forEach(([i, j]) => {
            const kp1 = keypoints[i];
            const kp2 = keypoints[j];
            if (kp1.score > 0.3 && kp2.score > 0.3) {
                ctx.beginPath();
                ctx.moveTo(kp1.x * scaleX, kp1.y * scaleY);
                ctx.lineTo(kp2.x * scaleX, kp2.y * scaleY);
                ctx.stroke();
            }
        });

        // Draw keypoints with pulsing effect
        keypoints.forEach((kp, index) => {
            if (kp.score > 0.3) {
                const x = kp.x * scaleX;
                const y = kp.y * scaleY;

                // Highlight primary joints
                const isPrimaryJoint = [11, 13, 15].includes(index); // Left leg for knee exercise
                const radius = isPrimaryJoint ? 10 : 6;
                const color = isPrimaryJoint ? '#FFD700' : '#FF0000';

                // Outer glow
                ctx.beginPath();
                ctx.arc(x, y, radius + 4, 0, 2 * Math.PI);
                ctx.fillStyle = `${color}40`;
                ctx.fill();

                // Main dot
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, 2 * Math.PI);
                ctx.fillStyle = color;
                ctx.fill();
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        });

        // Draw angle arc for primary joint
        if (exercise?.id === '1') {
            const hip = keypoints[11];
            const knee = keypoints[13];
            const ankle = keypoints[15];

            if (hip?.score > 0.3 && knee?.score > 0.3 && ankle?.score > 0.3) {
                const kneeX = knee.x * scaleX;
                const kneeY = knee.y * scaleY;

                // Draw angle arc
                ctx.beginPath();
                ctx.arc(kneeX, kneeY, 40, 0, 2 * Math.PI);
                ctx.strokeStyle = '#FFFFFF80';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Draw angle text
                ctx.font = 'bold 20px Arial';
                ctx.fillStyle = '#FFFFFF';
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 3;
                ctx.strokeText(`${currentAngle}°`, kneeX + 50, kneeY);
                ctx.fillText(`${currentAngle}°`, kneeX + 50, kneeY);
            }
        }

        ctx.shadowBlur = 0;
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    // Start/Stop recording
    const toggleRecording = async () => {
        if (!isRecording) {
            try {
                console.log("🎥 Requesting camera access...");
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: 'user',
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                    }
                });

                console.log("✅ Camera stream obtained");
                videoRef.current.srcObject = stream;

                // Wait for video metadata to load
                await new Promise((resolve) => {
                    videoRef.current.onloadedmetadata = () => {
                        console.log("📹 Video metadata loaded:", {
                            width: videoRef.current.videoWidth,
                            height: videoRef.current.videoHeight
                        });
                        resolve();
                    };
                });

                await videoRef.current.play();
                console.log("▶️ Video playing");

                // Set canvas dimensions to match video
                const videoWidth = videoRef.current.videoWidth;
                const videoHeight = videoRef.current.videoHeight;

                if (videoWidth && videoHeight) {
                    canvasRef.current.width = videoWidth;
                    canvasRef.current.height = videoHeight;
                    console.log("🎨 Canvas sized:", videoWidth, "x", videoHeight);
                } else {
                    console.error("❌ Invalid video dimensions");
                    throw new Error("Video dimensions not available");
                }

                setIsRecording(true);
                setRepCount(0);
                setAccuracy(100);
                setFeedback("🔄 Loading AI model...");
                startTimeRef.current = Date.now();
                repStateRef.current = 'ready';
                accuracyHistoryRef.current = [];
                poseBufferRef.current = [];
                frameCountRef.current = 0;
                lastFrameTimeRef.current = 0;
                lastCorrectionTimeRef.current = 0;
                setFps(0);

                // Wait a bit longer for everything to stabilize
                setTimeout(() => {
                    if (detector) {
                        console.log("🚀 Starting pose detection loop");
                        setFeedback("Get ready...");
                        animationRef.current = requestAnimationFrame(detectPose);
                    } else {
                        console.error("❌ Detector not loaded");
                        setFeedback("AI model not loaded - please refresh");
                    }
                }, 1000);

            } catch (err) {
                console.error("Camera error:", err);
                setIsRecording(false);

                // Provide specific error messages based on error type
                let errorMessage = "❌ Camera Error: ";
                let troubleshooting = [];

                if (err.name === 'NotAllowedError') {
                    errorMessage += "Permission Denied";
                    troubleshooting = [
                        "Click the camera icon in your browser's address bar",
                        "Select 'Allow' for camera access",
                        "Refresh the page and try again"
                    ];
                } else if (err.name === 'NotFoundError') {
                    errorMessage += "No Camera Found";
                    troubleshooting = [
                        "Check if your camera is connected",
                        "Try a different browser",
                        "Check device manager (Windows) or System Preferences (Mac)"
                    ];
                } else if (err.name === 'NotReadableError') {
                    errorMessage += "Camera In Use";
                    troubleshooting = [
                        "Close other apps using the camera (Zoom, Teams, Skype)",
                        "Restart your browser",
                        "Check if another browser tab is using the camera"
                    ];
                } else if (err.name === 'OverconstrainedError') {
                    errorMessage += "Camera Settings Not Supported";
                    troubleshooting = [
                        "Your camera doesn't support the requested resolution",
                        "Try using a different camera",
                        "Update your camera drivers"
                    ];
                } else if (err.name === 'SecurityError') {
                    errorMessage += "Security Error";
                    troubleshooting = [
                        "Make sure you're using HTTPS or localhost",
                        "Check browser security settings",
                        "Try a different browser"
                    ];
                } else {
                    errorMessage += err.message || "Unknown Error";
                    troubleshooting = [
                        "Refresh the page and try again",
                        "Try a different browser (Chrome, Firefox, Edge)",
                        "Check browser console for details"
                    ];
                }

                setFeedback(errorMessage);
                setFormErrors(troubleshooting);
            }
        } else {
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
            if (videoRef.current?.srcObject) {
                videoRef.current.srcObject.getTracks().forEach(t => t.stop());
            }
            clearCanvas();
            setIsRecording(false);
            setPoseDetected(false);
            setFeedback("Session ended");
        }
    };

    // Get color based on accuracy
    const getAccuracyColor = () => {
        if (accuracy >= 80) return '#4CAF50';
        if (accuracy >= 60) return '#FFC107';
        return '#F44336';
    };

    return (
        <View style={styles.container}>
            {/* Video */}
            <video
                ref={videoRef}
                style={styles.video}
                playsInline
                muted
            />

            {/* Canvas Overlay */}
            <canvas
                ref={canvasRef}
                style={styles.canvas}
            />

            {/* UI Overlay */}
            <View style={styles.overlay}>
                {/* Top Stats Bar */}
                <View style={styles.topBar}>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Reps</Text>
                        <Text style={styles.statValue}>{repCount}</Text>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: getAccuracyColor() + '20' }]}>
                        <Text style={styles.statLabel}>Accuracy</Text>
                        <Text style={[styles.statValue, { color: getAccuracyColor() }]}>
                            {Math.round(accuracy)}%
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Angle</Text>
                        <Text style={styles.statValue}>{currentAngle}°</Text>
                        <Text style={styles.targetText}>Target: {targetAngle}°</Text>
                    </View>

                    {isRecording && fps > 0 && (
                        <View style={styles.statCard}>
                            <Text style={styles.statLabel}>FPS</Text>
                            <Text style={[styles.statValue, {
                                color: fps >= 25 ? '#4CAF50' : fps >= 15 ? '#FFC107' : '#F44336',
                                fontSize: 20
                            }]}>
                                {fps}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Feedback Panel */}
                <View style={styles.feedbackPanel}>
                    <Text style={[styles.feedbackText, {
                        color: poseDetected ? '#4CAF50' : '#FFC107'
                    }]}>
                        {feedback}
                    </Text>

                    {/* Form Errors */}
                    {formErrors.map((error, index) => (
                        <Text key={index} style={styles.errorText}>{error}</Text>
                    ))}

                    {/* Progress Bar */}
                    {isRecording && (
                        <View style={styles.progressContainer}>
                            <Text style={styles.progressLabel}>Form Quality</Text>
                            <ProgressBar
                                progress={accuracy / 100}
                                color={getAccuracyColor()}
                                style={styles.progressBar}
                            />
                        </View>
                    )}
                </View>

                {/* Exercise Guide */}
                {isRecording && !poseDetected && (
                    <View style={styles.guideOverlay}>
                        <Text style={styles.guideTitle}>🧍 Position Guide</Text>
                        <Text style={styles.guideText}>• Stand 6-8 feet from camera</Text>
                        <Text style={styles.guideText}>• Show full body in frame</Text>
                        <Text style={styles.guideText}>• Ensure good lighting</Text>
                        <View style={styles.guideBox} />
                    </View>
                )}

                {/* Controls */}
                <View style={styles.controls}>
                    <IconButton
                        icon="close"
                        iconColor="white"
                        containerColor="rgba(0,0,0,0.7)"
                        size={30}
                        onPress={() => router.back()}
                    />
                    <View style={styles.recordButtonContainer}>
                        <IconButton
                            icon={modelLoading ? "loading" : (isRecording ? "stop" : "record")}
                            iconColor={modelLoading ? "#FFC107" : (isRecording ? "white" : "red")}
                            containerColor={modelLoading ? "rgba(255,193,7,0.3)" : (isRecording ? "#F44336" : "white")}
                            size={60}
                            onPress={toggleRecording}
                            disabled={modelLoading || modelError !== null}
                            style={styles.recordButton}
                        />
                        {modelLoading && (
                            <Text style={styles.loadingText}>Loading AI...</Text>
                        )}
                        {modelError && (
                            <Text style={styles.errorText}>Model Error</Text>
                        )}
                    </View>
                    <IconButton
                        icon="information"
                        iconColor="white"
                        containerColor="rgba(0,0,0,0.7)"
                        size={30}
                        onPress={() => setFeedback(exercise?.description || "Exercise info")}
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        position: 'relative',
    },
    video: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },
    canvas: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'space-between',
        pointerEvents: 'box-none',
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: 15,
        gap: 10,
    },
    statCard: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        padding: 12,
        borderRadius: 12,
        alignItems: 'center',
        minWidth: 100,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    statLabel: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 4,
    },
    statValue: {
        color: '#4CAF50',
        fontSize: 28,
        fontWeight: 'bold',
    },
    targetText: {
        color: '#AAA',
        fontSize: 10,
        marginTop: 2,
    },
    feedbackPanel: {
        backgroundColor: 'rgba(0,0,0,0.85)',
        marginHorizontal: 20,
        padding: 20,
        borderRadius: 15,
        borderWidth: 2,
        borderColor: 'rgba(76,175,80,0.5)',
    },
    feedbackText: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
    },
    errorText: {
        color: '#FFC107',
        fontSize: 14,
        textAlign: 'center',
        marginVertical: 2,
    },
    progressContainer: {
        marginTop: 15,
    },
    progressLabel: {
        color: '#FFF',
        fontSize: 12,
        marginBottom: 5,
        textAlign: 'center',
    },
    progressBar: {
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    guideOverlay: {
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.9)',
        padding: 20,
        borderRadius: 15,
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#4CAF50',
        borderStyle: 'dashed',
    },
    guideTitle: {
        color: '#4CAF50',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    guideText: {
        color: '#FFF',
        fontSize: 16,
        marginVertical: 5,
    },
    guideBox: {
        width: 200,
        height: 350,
        borderWidth: 3,
        borderColor: '#4CAF50',
        borderStyle: 'dashed',
        borderRadius: 100,
        marginTop: 20,
        opacity: 0.5,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingBottom: 40,
        paddingHorizontal: 20,
    },
    recordButtonContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    recordButton: {
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    loadingText: {
        color: '#FFC107',
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 5,
    },
    errorText: {
        color: '#F44336',
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 5,
    },
});
