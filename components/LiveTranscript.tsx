import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming
} from 'react-native-reanimated';
import { useWhisper } from '../contexts/WhisperContext';

interface LiveTranscriptProps {
    transcript: string;
    isTranscribing: boolean;
    error?: string | null;
}

const LiveTranscript = memo(({
    transcript,
    isTranscribing,
    error
}: LiveTranscriptProps) => {
    const { currentModelId } = useWhisper();
    const scrollViewRef = useRef<ScrollView>(null);
    const pulseOpacity = useSharedValue(1);

    useEffect(() => {
        console.log('[LiveTranscript] Updated', {
            transcriptLength: transcript.length,
            isTranscribing,
            hasError: !!error,
            hasModel: !!currentModelId,
        });

        // Auto-scroll to bottom when transcript updates
        if (transcript && scrollViewRef.current) {
            scrollViewRef.current.scrollToEnd({ animated: true });
        }
    }, [transcript, isTranscribing, error, currentModelId]);

    useEffect(() => {
        if (isTranscribing) {
            pulseOpacity.value = withRepeat(
                withSequence(
                    withTiming(0.3, { duration: 800 }),
                    withTiming(1, { duration: 800 })
                ),
                -1,
                false
            );
        } else {
            pulseOpacity.value = withTiming(1, { duration: 300 });
        }
    }, [isTranscribing]);

    const animatedDotStyle = useAnimatedStyle(() => ({
        opacity: pulseOpacity.value,
    }));

    return (
        <Animated.View
            entering={FadeInDown.duration(400)}
            style={styles.container}
        >
            <View style={styles.header}>
                <MaterialCommunityIcons name="message-text-outline" size={16} color="#888888" />
                <Text style={styles.title}>LIVE TRANSCRIPT</Text>
                {isTranscribing && (
                    <Animated.View style={[styles.transcribingIndicator, animatedDotStyle]}>
                        <View style={styles.transcribingDot} />
                        <Text style={styles.listeningText}>Listening...</Text>
                    </Animated.View>
                )}
            </View>

            <ScrollView
                ref={scrollViewRef}
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
            >
                {!currentModelId ? (
                    <Text style={styles.errorText}>
                        📥 Please download a model in Settings first
                    </Text>
                ) : error ? (
                    <Text style={styles.errorText}>{error}</Text>
                ) : transcript ? (
                    <Text style={styles.transcriptText} selectable>
                        {transcript}
                    </Text>
                ) : (
                    <Text style={styles.placeholderText}>
                        {isTranscribing
                            ? 'Listening... Start speaking to see transcript'
                            : 'Transcript will appear here when you start recording'}
                    </Text>
                )}
            </ScrollView>
        </Animated.View>
    );
});

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        maxHeight: 250,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    title: {
        fontSize: 12,
        fontWeight: '600',
        color: '#888888',
        flex: 1,
    },
    transcribingIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    transcribingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4CAF50',
    },
    listeningText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#4CAF50',
    },
    scrollView: {
        maxHeight: 180,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 8,
    },
    transcriptText: {
        fontSize: 14,
        color: '#4A4A4A',
        lineHeight: 22,
    },
    placeholderText: {
        fontSize: 14,
        color: '#CCCCCC',
        fontStyle: 'italic',
        lineHeight: 22,
    },
    errorText: {
        fontSize: 14,
        color: '#FF6B6B',
        lineHeight: 22,
    },
});

LiveTranscript.displayName = 'LiveTranscript';

export default LiveTranscript;