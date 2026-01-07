// Exercise Database with PoseNet Configuration
export const exercises = [
    {
        id: '1',
        name: 'Knee Extension',
        category: 'knee',
        difficulty: 'beginner',
        duration: 120,
        sets: 3,
        repsPerSet: 10,
        description: 'Strengthens quadriceps and improves knee range of motion',

        // Step-by-step instructions
        instructions: [
            'Sit on a sturdy chair with your back straight',
            'Keep your feet flat on the floor, hip-width apart',
            'Slowly straighten your right leg until it\'s parallel to the floor',
            'Hold for 2 seconds at the top',
            'Slowly lower your leg back down',
            'Repeat 10 times, then switch legs'
        ],

        // Safety warnings
        warnings: [
            'Stop immediately if you feel sharp pain',
            'Do not lock your knee at full extension',
            'Keep movements slow and controlled',
            'Breathe normally throughout the exercise'
        ],

        // PoseNet tracking configuration
        poseConfig: {
            trackingPoints: ['left_hip', 'left_knee', 'left_ankle', 'right_hip', 'right_knee', 'right_ankle'],
            primaryJoint: 'knee',

            // Target angles for correct form
            targetAngles: {
                kneeFlexion: 90,      // Bent position
                kneeExtension: 170,   // Straightened position
                tolerance: 15         // Acceptable deviation in degrees
            },

            // Rep counting criteria
            repCriteria: {
                downThreshold: 105,   // Angle below this = "down" state
                upThreshold: 160,     // Angle above this = "up" state
                minHoldTime: 500      // Milliseconds to hold at top
            },

            // Real-time feedback rules
            feedbackRules: [
                {
                    condition: 'angle < 75',
                    message: 'Too deep! Don\'t bend past 90°',
                    severity: 'warning'
                },
                {
                    condition: 'angle > 175',
                    message: 'Don\'t lock your knee',
                    severity: 'warning'
                },
                {
                    condition: 'angle >= 85 && angle <= 95',
                    message: 'Perfect bend! Now straighten',
                    severity: 'success'
                },
                {
                    condition: 'angle >= 165 && angle <= 175',
                    message: 'Excellent extension!',
                    severity: 'success'
                }
            ]
        },

        // Visual cues for skeleton overlay
        visualCues: {
            highlightJoints: ['left_knee', 'right_knee'],
            drawAngleArc: true,
            showAngleValue: true
        }
    },

    {
        id: '2',
        name: 'Shoulder Flexion',
        category: 'shoulder',
        difficulty: 'beginner',
        duration: 90,
        sets: 3,
        repsPerSet: 12,
        description: 'Improves shoulder mobility and range of motion',

        instructions: [
            'Stand with feet shoulder-width apart',
            'Keep your arms straight at your sides',
            'Slowly raise both arms forward and up',
            'Lift until arms are overhead (180°)',
            'Hold for 1 second',
            'Slowly lower arms back down'
        ],

        warnings: [
            'Stop if you feel shoulder pain',
            'Keep your core engaged',
            'Don\'t arch your back',
            'Move smoothly without jerking'
        ],

        poseConfig: {
            trackingPoints: ['left_shoulder', 'left_elbow', 'left_wrist', 'right_shoulder', 'right_elbow', 'right_wrist'],
            primaryJoint: 'shoulder',

            targetAngles: {
                shoulderFlexion: 180,
                shoulderRest: 0,
                tolerance: 20
            },

            repCriteria: {
                downThreshold: 30,
                upThreshold: 160,
                minHoldTime: 1000
            },

            feedbackRules: [
                {
                    condition: 'angle < 160',
                    message: 'Raise your arms higher',
                    severity: 'info'
                },
                {
                    condition: 'angle >= 160 && angle <= 180',
                    message: 'Perfect! Arms fully raised',
                    severity: 'success'
                }
            ]
        },

        visualCues: {
            highlightJoints: ['left_shoulder', 'right_shoulder'],
            drawAngleArc: true,
            showAngleValue: true
        }
    },

    {
        id: '3',
        name: 'Hip Abduction',
        category: 'hip',
        difficulty: 'intermediate',
        duration: 100,
        sets: 3,
        repsPerSet: 15,
        description: 'Strengthens hip abductors and improves balance',

        instructions: [
            'Stand next to a wall or chair for support',
            'Keep your standing leg slightly bent',
            'Slowly lift your other leg out to the side',
            'Raise to about 45° from your body',
            'Hold for 2 seconds',
            'Slowly lower back down'
        ],

        warnings: [
            'Don\'t lean to the side',
            'Keep your toes pointing forward',
            'Move slowly and controlled',
            'Use support if needed for balance'
        ],

        poseConfig: {
            trackingPoints: ['left_hip', 'left_knee', 'left_ankle', 'right_hip', 'right_knee', 'right_ankle'],
            primaryJoint: 'hip',

            targetAngles: {
                hipAbduction: 45,
                hipNeutral: 0,
                tolerance: 10
            },

            repCriteria: {
                downThreshold: 10,
                upThreshold: 35,
                minHoldTime: 2000
            },

            feedbackRules: [
                {
                    condition: 'angle > 50',
                    message: 'Don\'t lift too high',
                    severity: 'warning'
                },
                {
                    condition: 'angle >= 40 && angle <= 50',
                    message: 'Perfect height!',
                    severity: 'success'
                }
            ]
        },

        visualCues: {
            highlightJoints: ['left_hip', 'right_hip'],
            drawAngleArc: true,
            showAngleValue: true
        }
    },

    {
        id: '4',
        name: 'Ankle Pumps',
        category: 'ankle',
        difficulty: 'beginner',
        duration: 60,
        sets: 3,
        repsPerSet: 20,
        description: 'Improves ankle mobility and circulation',

        instructions: [
            'Sit or lie down comfortably',
            'Extend your legs straight',
            'Point your toes away from you (plantarflexion)',
            'Then pull toes toward you (dorsiflexion)',
            'Repeat in a pumping motion',
            'Do 20 repetitions'
        ],

        warnings: [
            'Move gently if you have ankle pain',
            'Don\'t force the movement',
            'Stop if you feel cramping'
        ],

        poseConfig: {
            trackingPoints: ['left_knee', 'left_ankle', 'left_heel', 'right_knee', 'right_ankle', 'right_heel'],
            primaryJoint: 'ankle',

            targetAngles: {
                plantarflexion: 130,
                dorsiflexion: 90,
                tolerance: 15
            },

            repCriteria: {
                downThreshold: 100,
                upThreshold: 120,
                minHoldTime: 200
            },

            feedbackRules: [
                {
                    condition: 'angle < 95',
                    message: 'Pull toes toward you more',
                    severity: 'info'
                },
                {
                    condition: 'angle > 125',
                    message: 'Point toes away more',
                    severity: 'info'
                }
            ]
        },

        visualCues: {
            highlightJoints: ['left_ankle', 'right_ankle'],
            drawAngleArc: false,
            showAngleValue: true
        }
    },

    {
        id: '5',
        name: 'Seated Back Stretch',
        category: 'back',
        difficulty: 'beginner',
        duration: 80,
        sets: 2,
        repsPerSet: 8,
        description: 'Relieves lower back tension and improves flexibility',

        instructions: [
            'Sit on the edge of a chair',
            'Keep feet flat on the floor',
            'Slowly bend forward from your hips',
            'Reach hands toward the floor',
            'Hold the stretch for 5 seconds',
            'Slowly return to upright position'
        ],

        warnings: [
            'Stop if you feel sharp back pain',
            'Don\'t bounce or jerk',
            'Breathe deeply throughout',
            'Move very slowly'
        ],

        poseConfig: {
            trackingPoints: ['nose', 'left_shoulder', 'right_shoulder', 'left_hip', 'right_hip'],
            primaryJoint: 'spine',

            targetAngles: {
                spineFlexion: 45,
                spineNeutral: 90,
                tolerance: 20
            },

            repCriteria: {
                downThreshold: 60,
                upThreshold: 85,
                minHoldTime: 5000
            },

            feedbackRules: [
                {
                    condition: 'angle < 30',
                    message: 'Don\'t bend too far forward',
                    severity: 'warning'
                },
                {
                    condition: 'angle >= 40 && angle <= 50',
                    message: 'Good stretch! Hold it',
                    severity: 'success'
                }
            ]
        },

        visualCues: {
            highlightJoints: ['left_shoulder', 'right_shoulder', 'left_hip', 'right_hip'],
            drawAngleArc: true,
            showAngleValue: false
        }
    }
];

// Helper function to get exercise by ID
export const getExerciseById = (id) => {
    return exercises.find(ex => ex.id === id);
};

// Helper function to get exercises by category
export const getExercisesByCategory = (category) => {
    return exercises.filter(ex => ex.category === category);
};

// Helper function to get exercises by difficulty
export const getExercisesByDifficulty = (difficulty) => {
    return exercises.filter(ex => ex.difficulty === difficulty);
};
