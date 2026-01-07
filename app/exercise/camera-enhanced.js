import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Platform, ScrollView } from 'react-native';
import { IconButton, Button } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getExerciseById } from '../../src/data/exercises';
import { initializePose, detectPose } from '../../src/services/mediapipeService';
import JointAnalyzer from '../../src/utils/JointAnalyzer';
import RepCounter from '../../src/utils/RepCounter';
import PoseCanvas from '../../src/components/PoseCanvas';
import FeedbackPanel from '../../src/components/FeedbackPanel';
import { saveSession, getCurrentUser } from '../../src/services/firebaseService';
import { sendPoseFeedback } from '../../src/services/geminiService';

/**
 * Enhanced Camera Screen with MediaPipe Pose Detection
 * Features:
 * - Real-time pose detection with MediaPipe
 * - Clinical-grade joint angle analysis
 * - Intelligent rep counting with quality scoring
 * - Real-time form corrections
 * - Session saving to Firestore
 */
export default function CameraScreenEnhanced() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const exercise = getExerciseById(id);

    const [isRecording, setIsRecording] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const [landmarks, setLandmarks] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [repCount, setRepCount] = useState(0);
    const [sessionStartTime, setSessionStartTime] = useState(null);
    const [sessionData, setSessionData] = useState({
        repData: [],
        totalDuration: 0
    });

    const videoRef = useRef(null);
    const animationRef = useRef(null);
    const repCounterRef = useRef(null);
    const lastVideoTimeRef = useRef(-1);

    // Initialize MediaPipe and RepCounter
    useEffect(() => {
        const init = async () => {
            try {
                // Check if web platform (MediaPipe requires web)
                if (Platform.OS === 'web') {
                    const result = await initializePose();
                    if (result) {
                        setIsInitialized(true);
                        console.log("✅ MediaPipe initialized");
                    } else {
                        setIsInitialized(true); // Still set to true so app can run
                        console.warn("MediaPipe initialization failed, but app will continue");
                    }
                } else {
                    console.warn("MediaPipe currently only works on web. Using fallback.");
                    setIsInitialized(true);
                }

                // Initialize RepCounter with exercise config
                if (exercise?.poseConfig) {
                    repCounterRef.current = new RepCounter({
                        downThreshold: exercise.poseConfig.repCriteria?.downThreshold || 100,
                        upThreshold: exercise.poseConfig.repCriteria?.upThreshold || 160,
                        minHoldTime: exercise.poseConfig.repCriteria?.minHoldTime || 2000,
                        targetAngle: exercise.poseConfig.targetAngles?.kneeFlexion || 90,
                        tolerance: exercise.poseConfig.targetAngles?.tolerance || 10,
                        qualityThreshold: 70
                    });

                    // Setup rep counter callbacks
                    repCounterRef.current.onRepComplete = (repResult) => {
                        setRepCount(repResult.repNumber);
                        setSessionData(prev => ({
                            ...prev,
                            repData: [...prev.repData, repResult]
                        }));
                    };

                    repCounterRef.current.onRepFailed = (reason) => {
                        console.log("Rep failed:", reason);
                    };
                }
            } catch (error) {
                console.error("Initialization error:", error);
            }
        };

        init();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [exercise]);

    // Main pose detection loop
    const processFrame = async () => {
        if (!isRecording || !videoRef.current || !isInitialized) {
            return;
        }

        try {
            // Only process if video time has changed (throttle to ~30 FPS)
            const currentTime = videoRef.current.currentTime;
            if (currentTime === lastVideoTimeRef.current) {
                animationRef.current = requestAnimationFrame(processFrame);
                return;
            }
            lastVideoTimeRef.current = currentTime;

                // Detect pose with MediaPipe
                if (Platform.OS === 'web' && isInitialized) {
                    const result = await detectPose(videoRef.current, performance.now());
                    
                    if (result && result.hasPose && result.landmarks) {
                        setLandmarks(result.landmarks);
                        
                        // Analyze pose with JointAnalyzer
                        if (result.worldLandmarks) {
                            try {
                                const poseAnalysis = JointAnalyzer.analyzeKneeFlexion(
                                    result.worldLandmarks,
                                    {
                                        targetAngle: exercise?.poseConfig?.targetAngles?.kneeFlexion || 90,
                                        tolerance: exercise?.poseConfig?.targetAngles?.tolerance || 10
                                    }
                                );
                                
                                setAnalysis(poseAnalysis);
                                
                                // Process with rep counter
                                if (repCounterRef.current) {
                                    repCounterRef.current.processFrame(poseAnalysis);
                                }
                            } catch (analysisError) {
                                console.error("Pose analysis error:", analysisError);
                                // Continue with basic feedback
                            }
                        } else {
                            // Use 2D landmarks as fallback
                            setAnalysis({
                                accuracy: 50,
                                corrections: [{
                                    severity: 'low',
                                    message: 'Using 2D detection - position yourself for better accuracy',
                                    joint: 'visibility'
                                }],
                                severity: 'low'
                            });
                        }
                    } else {
                        setLandmarks(null);
                        setAnalysis({
                            accuracy: 0,
                            corrections: [{
                                severity: 'high',
                                message: 'Please position yourself so your full body is visible',
                                joint: 'visibility'
                            }],
                            severity: 'high'
                        });
                    }
                }
        } catch (error) {
            console.error("Pose detection error:", error);
        }

        animationRef.current = requestAnimationFrame(processFrame);
    };

    // Start/Stop recording
    const toggleRecording = async () => {
        if (!isRecording) {
            try {
                if (Platform.OS === 'web') {
                    const stream = await navigator.mediaDevices.getUserMedia({
                        video: { 
                            facingMode: 'user', 
                            width: { ideal: 1280 }, 
                            height: { ideal: 720 } 
                        }
                    });

                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        await videoRef.current.play();
                    }

                    setIsRecording(true);
                    setRepCount(0);
                    setSessionStartTime(Date.now());
                    setSessionData({ repData: [], totalDuration: 0 });
                    
                    if (repCounterRef.current) {
                        repCounterRef.current.reset();
                    }

                    // Start detection loop
                    setTimeout(() => {
                        animationRef.current = requestAnimationFrame(processFrame);
                    }, 500);
                } else {
                    // For native platforms, use Expo Camera
                    setIsRecording(true);
                    setRepCount(0);
                    setSessionStartTime(Date.now());
                }
            } catch (err) {
                console.error("Camera error:", err);
                alert("Camera access denied. Please enable camera permissions.");
            }
        } else {
            // Stop recording
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
            
            if (videoRef.current?.srcObject) {
                videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            }
            
            setIsRecording(false);
            
            // Save session to Firestore
            await saveSessionData();
        }
    };

    // Save session data to Firestore
    const saveSessionData = async () => {
        try {
            const user = getCurrentUser();
            if (!user) {
                console.warn("No user logged in, skipping session save");
                return;
            }

            const stats = repCounterRef.current?.getStats() || {};
            const duration = sessionStartTime ? (Date.now() - sessionStartTime) / 1000 : 0;

            const sessionDataToSave = {
                exerciseId: exercise?.id || 'unknown',
                exerciseName: exercise?.name || 'Exercise',
                startTime: sessionStartTime,
                endTime: Date.now(),
                durationSeconds: Math.round(duration),
                performance: {
                    totalReps: stats.totalReps || repCount,
                    completedReps: stats.validReps || repCount,
                    avgAccuracy: stats.avgQuality || (analysis?.accuracy || 0),
                    repData: sessionData.repData || [],
                    fatigueIndex: repCounterRef.current?.calculateFatigueIndex() || 0
                }
            };

            await saveSession(user.uid, sessionDataToSave);
            console.log("✅ Session saved to Firestore");
        } catch (error) {
            console.error("Error saving session:", error);
            // Don't throw - allow app to continue
        }
    };

    if (!exercise) {
        return (
            <View style={styles.container}>
                <Text>Exercise not found</Text>
                <Button onPress={() => router.back()}>Go Back</Button>
            </View>
        );
    }

    const targetReps = exercise.repsPerSet || 10;

    return (
        <View style={styles.container}>
            {/* Video Feed */}
            {Platform.OS === 'web' ? (
                <video
                    ref={videoRef}
                    style={styles.video}
                    playsInline
                    muted
                    autoPlay
                />
            ) : (
                <View style={styles.videoPlaceholder}>
                    <Text style={styles.placeholderText}>
                        Camera view (Native camera implementation needed)
                    </Text>
                </View>
            )}

            {/* Pose Canvas Overlay */}
            {Platform.OS === 'web' && landmarks && (
                <PoseCanvas
                    landmarks={landmarks}
                    corrections={analysis?.corrections || []}
                    videoElement={videoRef.current}
                />
            )}

            {/* UI Overlay */}
            <View style={styles.overlay}>
                {/* Top Bar */}
                <View style={styles.topBar}>
                    <IconButton
                        icon="close"
                        iconColor="white"
                        containerColor="rgba(0,0,0,0.7)"
                        size={30}
                        onPress={() => router.back()}
                    />
                    <View style={styles.exerciseInfo}>
                        <Text style={styles.exerciseName}>{exercise.name}</Text>
                        <Text style={styles.exerciseCategory}>{exercise.category.toUpperCase()}</Text>
                    </View>
                </View>

                {/* Feedback Panel */}
                {analysis && (
                    <FeedbackPanel
                        analysis={analysis}
                        repCount={repCount}
                        targetReps={targetReps}
                        style={styles.feedbackPanel}
                    />
                )}

                {/* Bottom Controls */}
                <View style={styles.controls}>
                    <Button
                        mode="contained"
                        icon={isRecording ? "stop" : "record"}
                        onPress={toggleRecording}
                        buttonColor={isRecording ? "#FF5252" : "#4CAF50"}
                        textColor="white"
                        style={styles.recordButton}
                    >
                        {isRecording ? "Stop Exercise" : "Start Exercise"}
                    </Button>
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
    videoPlaceholder: {
        flex: 1,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        color: '#fff',
        fontSize: 16,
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 40,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    exerciseInfo: {
        flex: 1,
        alignItems: 'flex-end',
    },
    exerciseName: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    exerciseCategory: {
        color: '#ccc',
        fontSize: 12,
    },
    feedbackPanel: {
        maxHeight: '50%',
    },
    controls: {
        paddingBottom: 40,
        paddingHorizontal: 16,
    },
    recordButton: {
        paddingVertical: 8,
    },
});
