import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Surface, useTheme, Avatar, IconButton } from 'react-native-paper';
import { sendMessageToGemini } from '../../src/services/geminiService';
import { getCurrentUser, getUserProfile } from '../../src/services/firebaseService';

export default function ChatScreen() {
    const theme = useTheme();
    const [messages, setMessages] = useState([
        { role: 'model', text: 'Hello! I am your RehabVision AI physiotherapy assistant. I can help you with exercise guidance, form corrections, and recovery questions. How is your recovery going today?', id: 0 }
    ]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const [userContext, setUserContext] = useState({});

    // Load user context for personalized responses
    useEffect(() => {
        const loadUserContext = async () => {
            const user = getCurrentUser();
            if (user) {
                const profile = await getUserProfile(user.uid);
                if (profile?.medicalProfile) {
                    setUserContext({
                        injury: profile.medicalProfile.primaryInjury?.type || 'Not specified',
                        painLevel: profile.medicalProfile.currentPainLevel || 0,
                        daysSinceInjury: profile.medicalProfile.primaryInjury?.daysSinceInjury || 0,
                        currentExercise: 'General guidance'
                    });
                }
            }
        };
        loadUserContext();
    }, []);

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const userMsg = { role: 'user', text: inputText, id: Date.now() };
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setInputText('');
        setLoading(true);

        try {
            // Call Gemini with user context
            const aiResponseText = await sendMessageToGemini(
                newMessages.filter(m => m.role !== 'system'),
                inputText,
                userContext
            );

            const aiMsg = { role: 'model', text: aiResponseText, id: Date.now() + 1 };
            setMessages([...newMessages, aiMsg]);
        } catch (error) {
            const errorMsg = { role: 'model', text: 'I apologize, but I encountered an error. Please try again.', id: Date.now() + 1 };
            setMessages([...newMessages, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={100}
        >
            <ScrollView
                style={styles.messagesContainer}
                contentContainerStyle={{ paddingBottom: 20 }}
            >
                {messages.map((msg) => (
                    <View
                        key={msg.id}
                        style={[
                            styles.messageBubble,
                            msg.role === 'user'
                                ? { alignSelf: 'flex-end', backgroundColor: theme.colors.primaryContainer }
                                : { alignSelf: 'flex-start', backgroundColor: theme.colors.surfaceVariant }
                        ]}
                    >
                        <Text>{msg.text}</Text>
                    </View>
                ))}
                {loading && <Text style={{ marginLeft: 20, fontStyle: 'italic' }}>AI is typing...</Text>}
            </ScrollView>

            <Surface style={styles.inputContainer} elevation={4}>
                <TextInput
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="Type a message..."
                    style={styles.input}
                    mode="outlined"
                    disabled={loading}
                />
                <Button mode="contained" onPress={handleSend} disabled={loading || !inputText} style={styles.sendButton}>
                    Send
                </Button>
            </Surface>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    messagesContainer: {
        flex: 1,
        padding: 10,
    },
    messageBubble: {
        maxWidth: '80%',
        padding: 10,
        borderRadius: 15,
        marginBottom: 10,
    },
    inputContainer: {
        padding: 10,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
    },
    input: {
        flex: 1,
        marginRight: 10,
    },
    sendButton: {
        justifyContent: 'center',
    }
});
