import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, TextInput, Surface } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../src/config/firebaseConfig';

export default function AuthScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    const handleAuth = async () => {
        setLoading(true);
        setErrorMsg('');
        try {
            if (isLoginMode) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                await createUserWithEmailAndPassword(auth, email, password);
            }
            router.replace('/(tabs)/home');
        } catch (error) {
            console.error(error);
            setErrorMsg(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Surface style={styles.card} elevation={4}>
                <Text variant="headlineMedium" style={styles.title}>RehabVision AI</Text>
                <Text variant="bodyLarge" style={styles.subtitle}>
                    {isLoginMode ? "Welcome Back" : "Create Account"}
                </Text>

                {!!errorMsg && (
                    <Text style={{ color: 'red', marginBottom: 10, textAlign: 'center' }}>
                        {errorMsg}
                    </Text>
                )}

                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    mode="outlined"
                    style={styles.input}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    mode="outlined"
                    style={styles.input}
                    secureTextEntry
                />

                <Button
                    mode="contained"
                    onPress={handleAuth}
                    loading={loading}
                    style={styles.button}
                >
                    {isLoginMode ? "Login" : "Sign Up"}
                </Button>

                <Button
                    mode="text"
                    onPress={() => setIsLoginMode(!isLoginMode)}
                    style={{ marginTop: 15 }}
                >
                    {isLoginMode ? "Create Account" : "Switch to Login"}
                </Button>
            </Surface>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#F5F5F5',
    },
    card: {
        padding: 30,
        borderRadius: 15,
        backgroundColor: 'white',
        alignItems: 'center',
    },
    title: {
        fontWeight: 'bold',
        color: '#1976D2',
        marginBottom: 5,
    },
    subtitle: {
        marginBottom: 20,
        color: '#666',
    },
    input: {
        width: '100%',
        marginBottom: 15,
    },
    button: {
        width: '100%',
        marginTop: 10,
        paddingVertical: 5,
    }
});
