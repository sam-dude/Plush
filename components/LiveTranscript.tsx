import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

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
    return (
        <Animated.View
            entering={FadeInDown.duration(400)}
            style={styles.container}
        >
            <View style={styles.header}>
                <MaterialCommunityIcons name="text-to-speech" size={16} color="#888888" />
                <Text style={styles.title}>LIVE TRANSCRIPT</Text>
                {isTranscribing && (
                    <View style={styles.transcribingIndicator}>
                        <View style={styles.transcribingDot} />
                    </View>
                )}
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {error ? (
                    <Text style={styles.errorText}>{error}</Text>
                ) : transcript ? (
                    <Text style={styles.transcriptText}>{transcript}</Text>
                ) : (
                    <Text style={styles.placeholderText}>
                        {isTranscribing
                            ? 'Listening and transcribing...'
                            : 'Transcription will appear here'}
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
        maxHeight: 200,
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
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4CAF50',
    },
    transcribingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4CAF50',
    },
    scrollView: {
        maxHeight: 150,
    },
    scrollContent: {
        flexGrow: 1,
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
    },
    errorText: {
        fontSize: 14,
        color: '#FF6B6B',
    },
});

LiveTranscript.displayName = 'LiveTranscript';

export default LiveTranscript;