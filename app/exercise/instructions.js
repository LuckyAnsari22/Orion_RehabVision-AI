import React from 'react';
import { StyleSheet, View, ScrollView, Image } from 'react-native';
import { Text, Button, Card, List, Chip } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getExerciseById } from '../../src/data/exercises';

export default function InstructionsScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const exercise = getExerciseById(id);

    if (!exercise) {
        return (
            <View style={styles.container}>
                <Text>Exercise not found</Text>
                <Button onPress={() => router.back()}>Go Back</Button>
            </View>
        );
    }

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'beginner': return '#4CAF50';
            case 'intermediate': return '#FFC107';
            case 'advanced': return '#F44336';
            default: return '#757575';
        }
    };

    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text variant="headlineLarge" style={styles.title}>
                    {exercise.name}
                </Text>
                <View style={styles.badges}>
                    <Chip
                        icon="signal"
                        style={[styles.chip, { backgroundColor: getDifficultyColor(exercise.difficulty) }]}
                        textStyle={{ color: 'white' }}
                    >
                        {exercise.difficulty.toUpperCase()}
                    </Chip>
                    <Chip icon="clock-outline" style={styles.chip}>
                        {exercise.duration}s
                    </Chip>
                    <Chip icon="repeat" style={styles.chip}>
                        {exercise.sets} × {exercise.repsPerSet}
                    </Chip>
                </View>
                <Text variant="bodyLarge" style={styles.description}>
                    {exercise.description}
                </Text>
            </View>

            {/* Demo Placeholder */}
            <Card style={styles.demoCard}>
                <Card.Content>
                    <View style={styles.demoPlaceholder}>
                        <Text variant="titleLarge" style={styles.demoText}>
                            📹 Exercise Demo
                        </Text>
                        <Text variant="bodyMedium" style={styles.demoSubtext}>
                            Watch the demonstration to learn proper form
                        </Text>
                    </View>
                </Card.Content>
            </Card>

            {/* Instructions */}
            <Card style={styles.card}>
                <Card.Title
                    title="Step-by-Step Instructions"
                    titleVariant="titleLarge"
                    left={(props) => <List.Icon {...props} icon="format-list-numbered" />}
                />
                <Card.Content>
                    {exercise.instructions.map((instruction, index) => (
                        <View key={index} style={styles.instructionItem}>
                            <View style={styles.stepNumber}>
                                <Text style={styles.stepNumberText}>{index + 1}</Text>
                            </View>
                            <Text variant="bodyLarge" style={styles.instructionText}>
                                {instruction}
                            </Text>
                        </View>
                    ))}
                </Card.Content>
            </Card>

            {/* Safety Warnings */}
            <Card style={[styles.card, styles.warningCard]}>
                <Card.Title
                    title="Safety Guidelines"
                    titleVariant="titleLarge"
                    titleStyle={{ color: '#F44336' }}
                    left={(props) => <List.Icon {...props} icon="alert-circle" color="#F44336" />}
                />
                <Card.Content>
                    {exercise.warnings.map((warning, index) => (
                        <View key={index} style={styles.warningItem}>
                            <Text style={styles.warningBullet}>⚠️</Text>
                            <Text variant="bodyMedium" style={styles.warningText}>
                                {warning}
                            </Text>
                        </View>
                    ))}
                </Card.Content>
            </Card>

            {/* What to Expect */}
            <Card style={styles.card}>
                <Card.Title
                    title="What to Expect"
                    titleVariant="titleLarge"
                    left={(props) => <List.Icon {...props} icon="information" />}
                />
                <Card.Content>
                    <List.Item
                        title="Real-Time Tracking"
                        description="AI will track your body movements using your camera"
                        left={props => <List.Icon {...props} icon="camera" />}
                    />
                    <List.Item
                        title="Live Feedback"
                        description="Get instant corrections on your form and posture"
                        left={props => <List.Icon {...props} icon="message-alert" />}
                    />
                    <List.Item
                        title="Rep Counting"
                        description="Automatic counting when you complete each rep correctly"
                        left={props => <List.Icon {...props} icon="counter" />}
                    />
                    <List.Item
                        title="Accuracy Score"
                        description="See how well you're performing the exercise (0-100%)"
                        left={props => <List.Icon {...props} icon="chart-line" />}
                    />
                </Card.Content>
            </Card>

            {/* Action Buttons */}
            <View style={styles.actions}>
                <Button
                    mode="contained"
                    icon="play"
                    style={styles.startButton}
                    contentStyle={styles.startButtonContent}
                    onPress={() => router.push(`/exercise/camera?id=${exercise.id}`)}
                >
                    Start Exercise
                </Button>
                <Button
                    mode="outlined"
                    icon="arrow-left"
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    Back to Exercises
                </Button>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        padding: 20,
        backgroundColor: '#1976D2',
    },
    title: {
        color: 'white',
        fontWeight: 'bold',
        marginBottom: 10,
    },
    badges: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 15,
        flexWrap: 'wrap',
    },
    chip: {
        marginRight: 5,
    },
    description: {
        color: 'white',
        opacity: 0.9,
    },
    demoCard: {
        margin: 15,
        marginBottom: 10,
    },
    demoPlaceholder: {
        height: 200,
        backgroundColor: '#E3F2FD',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    demoText: {
        color: '#1976D2',
        marginBottom: 5,
    },
    demoSubtext: {
        color: '#666',
    },
    card: {
        margin: 15,
        marginTop: 10,
    },
    warningCard: {
        borderColor: '#F44336',
        borderWidth: 2,
    },
    instructionItem: {
        flexDirection: 'row',
        marginBottom: 15,
        alignItems: 'flex-start',
    },
    stepNumber: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#1976D2',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    stepNumberText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    instructionText: {
        flex: 1,
        lineHeight: 24,
    },
    warningItem: {
        flexDirection: 'row',
        marginBottom: 10,
        alignItems: 'flex-start',
    },
    warningBullet: {
        fontSize: 20,
        marginRight: 10,
    },
    warningText: {
        flex: 1,
        color: '#D32F2F',
        lineHeight: 22,
    },
    actions: {
        padding: 20,
        gap: 10,
        marginBottom: 30,
    },
    startButton: {
        backgroundColor: '#4CAF50',
    },
    startButtonContent: {
        paddingVertical: 8,
    },
    backButton: {
        borderColor: '#1976D2',
    },
});
