import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export default function LoginScreen() {
    const router = useRouter();
    const [isBiometricSupported, setIsBiometricSupported] = useState(false);

    useEffect(() => {
        checkBiometricSupport();
    }, []);

    const checkBiometricSupport = async () => {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        setIsBiometricSupported(compatible && enrolled);
    };

    const handleBiometricAuth = async () => {
        try {
            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Authenticate to access Plush',
                fallbackLabel: 'Use passcode',
                disableDeviceFallback: false,
            });

            if (result.success) {
                await AsyncStorage.setItem('userToken', 'authenticated');
                router.replace('/(tabs)/folders');
            } else {
                Alert.alert('Authentication Failed', 'Please try again');
            }
        } catch (error) {
            console.error('Biometric auth error:', error);
            Alert.alert('Error', 'Authentication failed');
        }
    };

    const handleSkipAuth = async () => {
        await AsyncStorage.setItem('userToken', 'authenticated');
        router.replace('/(tabs)/folders');
    };

    return (
        <View className="flex-1 bg-background-light items-center justify-center px-6">
            <Animated.View
                entering={FadeInUp.duration(1000).springify()}
                className="items-center mb-12"
            >
                <MaterialCommunityIcons name="toy-brick-outline" size={100} color="#C8A2C8" />
                <Text className="text-4xl font-bold text-text-primary mt-6">Plush</Text>
                <Text className="text-text-secondary mt-2">Your Class Recorder</Text>
            </Animated.View>

            <Animated.View
                entering={FadeInDown.duration(1000).delay(200).springify()}
                className="w-full"
            >
                {isBiometricSupported && (
                    <TouchableOpacity
                        onPress={handleBiometricAuth}
                        className="bg-accent py-4 px-8 rounded-2xl mb-4 flex-row items-center justify-center shadow-lg"
                        activeOpacity={0.8}
                    >
                        <MaterialCommunityIcons name="fingerprint" size={24} color="white" />
                        <Text className="text-white font-bold text-lg ml-3">
                            Login with Biometrics
                        </Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    onPress={handleSkipAuth}
                    className="border-2 border-accent py-4 px-8 rounded-2xl flex-row items-center justify-center"
                    activeOpacity={0.8}
                >
                    <Text className="text-accent font-bold text-lg">Continue</Text>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}