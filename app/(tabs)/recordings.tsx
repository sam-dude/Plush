import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F5',
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 24,
    },
    greetingContainer: {
        marginBottom: 32,
    },
    greeting: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#4A4A4A',
        marginBottom: 8,
    },
    subGreeting: {
        fontSize: 16,
        color: '#888888',
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 48,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#C8A2C8',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#888888',
        fontWeight: '600',
    },
    recordButtonContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginBottom: 140,
    },
    pulseContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    recordButton: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#C8A2C8',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#C8A2C8',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
        zIndex: 2,
    },
    pulseWave: {
        position: 'absolute',
        width: 90,
        height: 90,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: '#C8A2C8',
    },
    recordButtonText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginTop: 6,
    },
});

export default function RecordingsScreen() {
    const router = useRouter();
    const [currentHour] = useState(new Date().getHours());

    // Multiple pulse waves with different delays
    const scale1 = useSharedValue(1);
    const opacity1 = useSharedValue(0.8);

    const scale2 = useSharedValue(1);
    const opacity2 = useSharedValue(0.8);

    const scale3 = useSharedValue(1);
    const opacity3 = useSharedValue(0.8);

    useEffect(() => {
        // First wave
        scale1.value = withRepeat(
            withTiming(2.5, {
                duration: 2000,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1),
            }),
            -1
        );
        opacity1.value = withRepeat(
            withTiming(0, {
                duration: 2000,
                easing: Easing.bezier(0.25, 0.1, 0.25, 1),
            }),
            -1
        );

        // Second wave with delay
        setTimeout(() => {
            scale2.value = withRepeat(
                withTiming(2.5, {
                    duration: 2000,
                    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
                }),
                -1
            );
            opacity2.value = withRepeat(
                withTiming(0, {
                    duration: 2000,
                    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
                }),
                -1
            );
        }, 666);
    }, []);

    const animatedPulseStyle1 = useAnimatedStyle(() => ({
        transform: [{ scale: scale1.value }],
        opacity: opacity1.value,
    }));

    const animatedPulseStyle2 = useAnimatedStyle(() => ({
        transform: [{ scale: scale2.value }],
        opacity: opacity2.value,
    }));

    const animatedPulseStyle3 = useAnimatedStyle(() => ({
        transform: [{ scale: scale3.value }],
        opacity: opacity3.value,
    }));

    const getGreeting = () => {
        if (currentHour < 12) return 'Good Morning';
        if (currentHour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    const handleStartRecording = () => {
        router.push('/(recording)/active-recording');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Greeting */}
                <View style={styles.greetingContainer}>
                    <Text style={styles.greeting}>{getGreeting()}! 👋</Text>
                    <Text style={styles.subGreeting}>Ready to capture your next session?</Text>
                </View>

                {/* Stats */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>28</Text>
                        <Text style={styles.statLabel}>TOTAL SESSIONS</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>8h</Text>
                        <Text style={styles.statLabel}>THIS WEEK</Text>
                    </View>
                </View>

                {/* Record Button */}
                <View style={styles.recordButtonContainer}>
                    <View style={styles.pulseContainer}>
                        <Animated.View style={[styles.pulseWave, animatedPulseStyle1]} />
                        <Animated.View style={[styles.pulseWave, animatedPulseStyle2]} />
                        <Animated.View style={[styles.pulseWave, animatedPulseStyle3]} />

                        <TouchableOpacity
                            style={styles.recordButton}
                            activeOpacity={0.8}
                            onPress={handleStartRecording}
                        >
                            <MaterialCommunityIcons name="microphone" size={48} color="#FFFFFF" />
                            <Text style={styles.recordButtonText}>TAP TO RECORD</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
}