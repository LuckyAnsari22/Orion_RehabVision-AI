import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Card, Text, Button, IconButton, useTheme } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { exercises } from '../../src/data/exercises';

export default function HomeScreen() {
    const theme = useTheme();
    const router = useRouter();
    const [favorites, setFavorites] = useState([]);

    useEffect(() => {
        loadFavorites();
    }, []);

    const loadFavorites = async () => {
        try {
            const storedFavorites = await AsyncStorage.getItem('favorites');
            if (storedFavorites) {
                setFavorites(JSON.parse(storedFavorites));
            }
        } catch (e) {
            console.error(e);
        }
    };

    const toggleFavorite = async (id) => {
        let newFavorites;
        if (favorites.includes(id)) {
            newFavorites = favorites.filter(favId => favId !== id);
        } else {
            newFavorites = [...favorites, id];
        }
        setFavorites(newFavorites);
        await AsyncStorage.setItem('favorites', JSON.stringify(newFavorites));
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>Today's Plan</Text>
                <Text variant="bodyMedium">Select an exercise to start your recovery.</Text>
            </View>

            {exercises.map((exercise) => (
                <Card key={exercise.id} style={styles.card}>
                    <Card.Title
                        title={exercise.name}
                        subtitle={`${exercise.category.toUpperCase()} • ${exercise.difficulty}`}
                        right={(props) => (
                            <IconButton
                                {...props}
                                icon={favorites.includes(exercise.id) ? "star" : "star-outline"}
                                iconColor={favorites.includes(exercise.id) ? theme.colors.tertiary : 'gray'}
                                onPress={() => toggleFavorite(exercise.id)}
                            />
                        )}
                    />
                    <Card.Content>
                        <Text variant="bodyMedium" style={{ marginBottom: 10 }}>
                            {exercise.description}
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                            <Text variant="bodySmall" style={{ color: '#666' }}>
                                ⏱️ {exercise.duration}s
                            </Text>
                            <Text variant="bodySmall" style={{ color: '#666' }}>
                                🔁 {exercise.sets} sets × {exercise.repsPerSet} reps
                            </Text>
                        </View>
                    </Card.Content>
                    <Card.Actions>
                        <Button
                            mode="contained"
                            onPress={() => router.push(`/exercise/instructions?id=${exercise.id}`)}
                        >
                            View Instructions
                        </Button>
                    </Card.Actions>
                </Card>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
    },
    header: {
        marginBottom: 20,
        marginTop: 10,
    },
    card: {
        marginBottom: 15,
    },
});
