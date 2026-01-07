import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { Text, Card, ProgressBar, useTheme, List, Chip } from 'react-native-paper';
import { getCurrentUser, getUserSessions } from '../../src/services/firebaseService';
import { format } from 'date-fns';

export default function HistoryScreen() {
    const theme = useTheme();
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Load sessions from Firestore
    useEffect(() => {
        loadSessions();
    }, []);

    const loadSessions = async () => {
        try {
            const user = getCurrentUser();
            if (user) {
                const userSessions = await getUserSessions(user.uid, 20);
                setSessions(userSessions);
            }
        } catch (error) {
            console.error("Error loading sessions:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadSessions();
    };

    // Calculate weekly progress from sessions
    const weeklyProgress = calculateWeeklyProgress(sessions);

    // Format session date
    const formatSessionDate = (timestamp) => {
        if (!timestamp) return 'Unknown date';
        try {
            let date;
            if (timestamp && typeof timestamp.toDate === 'function') {
                date = timestamp.toDate();
            } else if (timestamp && timestamp.seconds) {
                date = new Date(timestamp.seconds * 1000);
            } else {
                date = new Date(timestamp);
            }

            if (isNaN(date.getTime())) {
                return 'Unknown date';
            }

            return format(date, 'MMM d, h:mm a');
        } catch (e) {
            console.error("Date formatting error:", e);
            return 'Unknown date';
        }
    };

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            <Text variant="headlineSmall" style={styles.header}>Your Progress</Text>

            <Card style={styles.card}>
                <Card.Title title="Weekly Adherence" subtitle="Last 7 Days" />
                <Card.Content>
                    {weeklyProgress.map((day, index) => (
                        <View key={index} style={styles.progressRow}>
                            <Text style={{ width: 50 }}>{day.day}</Text>
                            <ProgressBar
                                progress={day.completion}
                                color={theme.colors.primary}
                                style={{ flex: 1, height: 10, borderRadius: 5, marginHorizontal: 10 }}
                            />
                            <Text style={{ width: 50, textAlign: 'right' }}>
                                {Math.round(day.completion * 100)}%
                            </Text>
                        </View>
                    ))}
                </Card.Content>
            </Card>

            <Text variant="titleMedium" style={styles.subHeader}>
                Recent Sessions ({sessions.length})
            </Text>

            {loading && sessions.length === 0 ? (
                <Text style={styles.emptyText}>Loading sessions...</Text>
            ) : sessions.length === 0 ? (
                <Card style={styles.card}>
                    <Card.Content>
                        <Text style={styles.emptyText}>
                            No sessions yet. Start an exercise to track your progress!
                        </Text>
                    </Card.Content>
                </Card>
            ) : (
                sessions.map((session) => (
                    <Card key={session.id} style={styles.sessionCard}>
                        <Card.Content>
                            <View style={styles.sessionHeader}>
                                <View style={styles.sessionInfo}>
                                    <Text variant="titleMedium" style={styles.sessionExercise}>
                                        {session.exerciseName || session.exerciseId || 'Exercise'}
                                    </Text>
                                    <Text variant="bodySmall" style={styles.sessionDate}>
                                        {formatSessionDate(session.timestamp || session.createdAt)}
                                    </Text>
                                </View>
                                {session.performance?.avgAccuracy && (
                                    <Chip
                                        style={[
                                            styles.accuracyChip,
                                            { backgroundColor: getAccuracyColor(session.performance.avgAccuracy) }
                                        ]}
                                        textStyle={styles.chipText}
                                    >
                                        {session.performance.avgAccuracy}%
                                    </Chip>
                                )}
                            </View>

                            {session.performance && (
                                <View style={styles.sessionStats}>
                                    <View style={styles.statItem}>
                                        <Text variant="bodySmall" style={styles.statLabel}>Reps</Text>
                                        <Text variant="titleSmall" style={styles.statValue}>
                                            {session.performance.completedReps || 0}
                                        </Text>
                                    </View>
                                    <View style={styles.statItem}>
                                        <Text variant="bodySmall" style={styles.statLabel}>Duration</Text>
                                        <Text variant="titleSmall" style={styles.statValue}>
                                            {Math.round(session.durationSeconds / 60)}m
                                        </Text>
                                    </View>
                                    {session.performance.fatigueIndex !== undefined && (
                                        <View style={styles.statItem}>
                                            <Text variant="bodySmall" style={styles.statLabel}>Fatigue</Text>
                                            <Text variant="titleSmall" style={styles.statValue}>
                                                {Math.round(session.performance.fatigueIndex)}%
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            )}
                        </Card.Content>
                    </Card>
                ))
            )}

        </ScrollView>
    );
};

// Helper function to calculate weekly progress
const calculateWeeklyProgress = (sessions) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const weekProgress = days.map((day, index) => {
        const dayDate = new Date(today);
        dayDate.setDate(today.getDate() - (today.getDay() - 1 - index));

        // Count sessions for this day
        const daySessions = sessions.filter(session => {
            if (!session.timestamp && !session.createdAt) return false;
            try {
                let sessionDate;
                if (session.timestamp && typeof session.timestamp.toDate === 'function') {
                    sessionDate = session.timestamp.toDate();
                } else if (session.timestamp && session.timestamp.seconds) {
                    sessionDate = new Date(session.timestamp.seconds * 1000);
                } else if (session.createdAt && typeof session.createdAt.toDate === 'function') {
                    sessionDate = session.createdAt.toDate();
                } else {
                    sessionDate = new Date(session.timestamp || session.createdAt);
                }

                if (isNaN(sessionDate.getTime())) return false;

                return sessionDate.toDateString() === dayDate.toDateString();
            } catch (e) {
                return false;
            }
        });

        // Assume 1 session per day is 100% completion
        return {
            day,
            completion: Math.min(daySessions.length, 1)
        };
    });

    return weekProgress;
};

// Helper function to get accuracy color
const getAccuracyColor = (accuracy) => {
    if (accuracy >= 90) return '#4CAF50';
    if (accuracy >= 70) return '#FFC107';
    return '#FF5252';
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 15,
    },
    header: {
        marginBottom: 20,
        fontWeight: 'bold',
    },
    subHeader: {
        marginVertical: 15,
        fontWeight: 'bold',
    },
    card: {
        marginBottom: 10,
    },
    progressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    sessionCard: {
        marginBottom: 10,
    },
    sessionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    sessionInfo: {
        flex: 1,
    },
    sessionExercise: {
        fontWeight: 'bold',
        marginBottom: 4,
    },
    sessionDate: {
        color: '#666',
    },
    accuracyChip: {
        height: 32,
    },
    chipText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    sessionStats: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },
    statItem: {
        alignItems: 'center',
    },
    statLabel: {
        color: '#666',
        marginBottom: 4,
    },
    statValue: {
        fontWeight: 'bold',
        color: '#333',
    },
    emptyText: {
        textAlign: 'center',
        color: '#666',
        padding: 20,
    },
});
