import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { View } from 'react-native';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#C8A2C8',
                tabBarInactiveTintColor: '#888888',
                tabBarStyle: {
                    position: 'absolute',
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    borderTopWidth: 0,
                    height: 80,
                    paddingBottom: 15,
                    paddingTop: 10,
                    marginHorizontal: 16,
                    marginBottom: 10,
                    borderRadius: 20,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 5,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
                tabBarIconStyle: {
                    marginBottom: -4,
                },
            }}
        >
            <Tabs.Screen
                name="recordings"
                options={{
                    title: 'Sessions',
                    tabBarIcon: ({ color }) => (
                        <MaterialCommunityIcons name="microphone" size={28} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="folders"
                options={{
                    title: 'Folders',
                    tabBarIcon: ({ color, focused }) => (
                        <View>
                            <MaterialCommunityIcons name="folder" size={28} color={color} />
                            {focused && (
                                <View className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-accent" />
                            )}
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                    tabBarIcon: ({ color }) => (
                        <MaterialCommunityIcons name="cog" size={28} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}