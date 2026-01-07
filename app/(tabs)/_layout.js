import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';

export default function TabLayout() {
    const theme = useTheme();

    return (
        <Tabs
            screenOptions={{
                headerStyle: { backgroundColor: theme.colors.primary },
                headerTintColor: '#fff',
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: 'gray',
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Heal',
                    tabBarIcon: ({ color }) => <MaterialCommunityIcons name="heart-pulse" size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="chat"
                options={{
                    title: 'AI Coach',
                    tabBarIcon: ({ color }) => <MaterialCommunityIcons name="doctor" size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="history"
                options={{
                    title: 'Progress',
                    tabBarIcon: ({ color }) => <MaterialCommunityIcons name="chart-line" size={24} color={color} />,
                }}
            />
        </Tabs>
    );
}
