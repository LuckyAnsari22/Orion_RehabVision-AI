import { Stack } from 'expo-router';
import { PaperProvider, MD3LightTheme as DefaultTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const theme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        primary: '#1976D2', // Medical Blue
        secondary: '#4CAF50', // Healing Green
        tertiary: '#FFC107', // Warning Amber
    },
};

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <PaperProvider theme={theme}>
                <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="(tabs)" />
                </Stack>
            </PaperProvider>
        </SafeAreaProvider>
    );
}
