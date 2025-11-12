import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface RecordingControlsProps {
    isPaused: boolean;
    onPauseResume: () => void;
    onStop: () => void;
    onBookmark?: () => void;
}

const RecordingControls = memo(({
    isPaused,
    onPauseResume,
    onStop,
    onBookmark
}: RecordingControlsProps) => {
    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.controlButton}
                onPress={onPauseResume}
                activeOpacity={0.8}
            >
                <MaterialCommunityIcons
                    name={isPaused ? "play" : "pause"}
                    size={28}
                    color="#4A4A4A"
                />
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.stopButton}
                onPress={onStop}
                activeOpacity={0.8}
            >
                <MaterialCommunityIcons name="stop" size={32} color="#FFFFFF" />
            </TouchableOpacity>

            {onBookmark && (
                <TouchableOpacity
                    style={styles.controlButton}
                    onPress={onBookmark}
                    activeOpacity={0.8}
                >
                    <MaterialCommunityIcons name="bookmark-outline" size={24} color="#4A4A4A" />
                </TouchableOpacity>
            )}
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
    },
    controlButton: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    stopButton: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#FF6B6B',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#FF6B6B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
});

RecordingControls.displayName = 'RecordingControls';

export default RecordingControls;