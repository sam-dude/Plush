import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F5',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 48,
    },
    logoIcon: {
        marginBottom: 16,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#4A4A4A',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#888888',
    },
    buttonContainer: {
        width: '100%',
        gap: 12,
    },
    biometricButton: {
        backgroundColor: '#C8A2C8',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#C8A2C8',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    biometricButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    biometricButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginLeft: 12,
    },
    continueButton: {
        borderWidth: 2,
        borderColor: '#C8A2C8',
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    continueButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#C8A2C8',
    },
});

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
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Logo Section */}
                <Animated.View
                    entering={FadeInUp.duration(1000).springify()}
                    style={styles.logoContainer}
                >
                    <View style={styles.logoIcon}>
                        <MaterialCommunityIcons name="toy-brick-outline" size={100} color="#C8A2C8" />
                    </View>
                    <Text style={styles.title}>Plush</Text>
                    <Text style={styles.subtitle}>Your Class Recorder</Text>
                </Animated.View>

                {/* Buttons Section */}
                <Animated.View
                    entering={FadeInDown.duration(1000).delay(200).springify()}
                    style={styles.buttonContainer}
                >
                    {isBiometricSupported && (
                        <TouchableOpacity
                            onPress={handleBiometricAuth}
                            style={styles.biometricButton}
                            activeOpacity={0.8}
                        >
                            <View style={styles.biometricButtonContent}>
                                <MaterialCommunityIcons
                                    name="fingerprint"
                                    size={24}
                                    color="#FFFFFF"
                                />
                                <Text style={styles.biometricButtonText}>
                                    Login with Biometrics
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        onPress={handleSkipAuth}
                        style={styles.continueButton}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.continueButtonText}>Continue</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </SafeAreaView>
    );
}