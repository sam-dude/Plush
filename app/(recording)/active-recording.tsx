import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import LiveTranscript from '../../components/LiveTranscript';
import RecordingControls from '../../components/RecordingControls';
import WaveformVisualizer from '../../components/WaveformVisualizer';
import { useWhisperTranscription } from '../../hooks/useWhisperTranscription';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addRecording } from '../../store/slices/recordingsSlice';

const { width } = Dimensions.get('window');
const VISUALIZER_WIDTH = width - 48;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F5',
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    recordingIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(255, 107, 107, 0.1)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    recordingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF6B6B',
    },
    recordingText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FF6B6B',
    },
    pausedIndicator: {
        backgroundColor: 'rgba(200, 162, 200, 0.1)',
    },
    pausedDot: {
        backgroundColor: '#C8A2C8',
    },
    pausedText: {
        color: '#C8A2C8',
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
    },
    timerSection: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 24,
    },
    timer: {
        fontSize: 56,
        fontWeight: 'bold',
        color: '#4A4A4A',
        fontVariant: ['tabular-nums'],
    },
    visualizerContainer: {
        height: 150,
        marginBottom: 24,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    transcriptSection: {
        marginBottom: 24,
    },
    controlsContainer: {
        marginTop: 'auto',
        marginBottom: 40,
    },
    saveSection: {
        flex: 1,
    },
    saveCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        marginBottom: 16,
    },
    saveTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#4A4A4A',
        marginBottom: 16,
    },
    input: {
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#4A4A4A',
        marginBottom: 16,
    },
    folderSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    folderText: {
        flex: 1,
        fontSize: 16,
        color: '#4A4A4A',
        marginLeft: 12,
    },
    audioPreview: {
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    audioPreviewTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#888888',
        marginBottom: 12,
    },
    playbackControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    playButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#C8A2C8',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playbackInfo: {
        flex: 1,
    },
    playbackTime: {
        fontSize: 14,
        color: '#4A4A4A',
        fontVariant: ['tabular-nums'],
    },
    playbackDuration: {
        fontSize: 12,
        color: '#888888',
        marginTop: 2,
    },
    saveButtonsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    saveButton: {
        flex: 1,
        backgroundColor: '#C8A2C8',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButton: {
        flex: 1,
        backgroundColor: '#F5F5F5',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#888888',
    },
});

export default function ActiveRecordingScreen() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const folders = useAppSelector(state => state.folders.items);

    const [seconds, setSeconds] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [audioUri, setAudioUri] = useState<string | null>(null);
    const [showSaveSection, setShowSaveSection] = useState(false);
    const [recordingTitle, setRecordingTitle] = useState('');
    const [selectedFolder, setSelectedFolder] = useState<string | null>(null);

    // Playback state
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackPosition, setPlaybackPosition] = useState(0);

    // Audio visualization
    const [waveformData, setWaveformData] = useState<number[]>(Array(60).fill(0.5));
    const waveformIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const dotOpacity = useSharedValue(1);

    // Whisper transcription - REAL-TIME
    const {
        transcript,
        isTranscribing,
        error: transcriptionError,
        startRealtimeTranscription,
        stopRealtimeTranscription,
        hasModel,
    } = useWhisperTranscription({
        language: 'en',
        enableTimestamps: true,
    });

    // Handle back button press
    useEffect(() => {
        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            if (!showSaveSection) {
                handleBackPress();
                return true; // Prevent default behavior
            }
            return false; // Allow default behavior for save section
        });

        return () => backHandler.remove();
    }, [showSaveSection, recording]);

    useEffect(() => {
        startRecording();

        dotOpacity.value = withRepeat(
            withTiming(0.2, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
            -1,
            true
        );

        return () => {
            cleanup();
        };
    }, []);

    useEffect(() => {
        if (!isPaused && !showSaveSection && recording) {
            startWaveformAnimation();
        } else {
            stopWaveformAnimation();
        }

        return () => stopWaveformAnimation();
    }, [isPaused, showSaveSection, recording]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (!isPaused && recording && !showSaveSection) {
            interval = setInterval(() => {
                setSeconds(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isPaused, recording, showSaveSection]);

    // Start real-time transcription when recording starts
    useEffect(() => {
        if (recording && !isPaused && !showSaveSection && hasModel && !isTranscribing) {
            console.log('[ActiveRecording] Starting real-time transcription');
            startRealtimeTranscription();
        }
    }, [recording, isPaused, showSaveSection, hasModel]);

    // Stop transcription when paused
    useEffect(() => {
        if (isPaused && isTranscribing) {
            console.log('[ActiveRecording] Pausing transcription');
            stopRealtimeTranscription();
        }
    }, [isPaused, isTranscribing]);

    const startWaveformAnimation = () => {
        if (waveformIntervalRef.current) return;

        waveformIntervalRef.current = setInterval(() => {
            setWaveformData(prev => {
                const amplitude = 0.3 + Math.random() * 0.7;
                const smoothedValue = (prev[prev.length - 1] * 0.7 + amplitude * 0.3);
                return [...prev.slice(1), smoothedValue];
            });
        }, 50);
    };

    const stopWaveformAnimation = () => {
        if (waveformIntervalRef.current) {
            clearInterval(waveformIntervalRef.current);
            waveformIntervalRef.current = null;
        }
        setWaveformData(prev => prev.map(v => v * 0.9 + 0.5 * 0.1));
    };

    const cleanup = async () => {
        if (waveformIntervalRef.current) {
            clearInterval(waveformIntervalRef.current);
        }
        if (recording) {
            try {
                await recording.stopAndUnloadAsync();
            } catch (e) {
                console.error('Error stopping recording:', e);
            }
        }
        if (sound) {
            try {
                await sound.unloadAsync();
            } catch (e) {
                console.error('Error unloading sound:', e);
            }
        }
        await stopRealtimeTranscription();
    };

    const handleBackPress = () => {
        Alert.alert(
            'Stop Recording?',
            'Are you sure you want to stop and discard this recording?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Discard',
                    style: 'destructive',
                    onPress: async () => {
                        await cleanup();
                        router.back();
                    },
                },
            ]
        );
    };

    const startRecording = async () => {
        try {
            const { status } = await Audio.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Required', 'Please grant microphone permission.');
                router.back();
                return;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording: newRecording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );

            setRecording(newRecording);
            console.log('[ActiveRecording] Recording started');
        } catch (err) {
            console.error('Failed to start recording', err);
            Alert.alert('Error', 'Failed to start recording');
            router.back();
        }
    };

    const stopRecordingAndCleanup = async () => {
        if (recording) {
            try {
                await stopRealtimeTranscription();
                await recording.stopAndUnloadAsync();
                const uri = recording.getURI();
                console.log('[ActiveRecording] Recording stopped, URI:', uri);
                setAudioUri(uri);
                return uri;
            } catch (err) {
                console.error('Failed to stop recording', err);
            }
        }
        return null;
    };

    const handlePauseResume = async () => {
        if (!recording) return;

        try {
            if (isPaused) {
                await recording.startAsync();
                if (hasModel) {
                    startRealtimeTranscription();
                }
            } else {
                await recording.pauseAsync();
                await stopRealtimeTranscription();
            }
            setIsPaused(!isPaused);
        } catch (err) {
            console.error('Failed to pause/resume recording', err);
        }
    };

    const handleStop = async () => {
        console.log('[ActiveRecording] Handle stop called');
        const uri = await stopRecordingAndCleanup();
        if (uri) {
            console.log('[ActiveRecording] Moving to save section with URI:', uri);
            setShowSaveSection(true);
            setRecordingTitle(`Recording ${new Date().toLocaleDateString()}`);
            await loadSound(uri);
        }
    };

    const loadSound = async (uri: string) => {
        try {
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri },
                { shouldPlay: false },
                onPlaybackStatusUpdate
            );
            setSound(newSound);
        } catch (err) {
            console.error('Failed to load sound', err);
        }
    };

    const onPlaybackStatusUpdate = (status: any) => {
        if (status.isLoaded) {
            setPlaybackPosition(status.positionMillis);
            setIsPlaying(status.isPlaying);

            if (status.didJustFinish) {
                setIsPlaying(false);
                sound?.setPositionAsync(0);
            }
        }
    };

    const handlePlayPause = async () => {
        if (!sound) return;

        try {
            if (isPlaying) {
                await sound.pauseAsync();
            } else {
                await sound.playAsync();
            }
        } catch (err) {
            console.error('Playback error', err);
        }
    };

    const handleSave = () => {
        if (!audioUri || !recordingTitle.trim()) {
            Alert.alert('Error', 'Please enter a title for your recording');
            return;
        }

        const newRecording = {
            id: Date.now().toString(),
            title: recordingTitle,
            audioUri,
            transcript,
            duration: seconds,
            date: new Date().toISOString(),
            folderId: selectedFolder,
        };

        dispatch(addRecording(newRecording));

        if (sound) {
            sound.unloadAsync();
        }

        router.back();
    };

    const formatTime = (totalSeconds: number) => {
        const hrs = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const formatMillis = (millis: number) => {
        const totalSeconds = Math.floor(millis / 1000);
        return formatTime(totalSeconds);
    };

    const animatedDotStyle = useAnimatedStyle(() => ({
        opacity: dotOpacity.value,
    }));

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={showSaveSection ? () => router.back() : handleBackPress}
                    >
                        <MaterialCommunityIcons name="arrow-left" size={24} color="#4A4A4A" />
                    </TouchableOpacity>

                    {!showSaveSection && (
                        <View style={[
                            styles.recordingIndicator,
                            isPaused && styles.pausedIndicator
                        ]}>
                            <Animated.View style={[
                                styles.recordingDot,
                                isPaused && styles.pausedDot,
                                !isPaused && animatedDotStyle
                            ]} />
                            <Text style={[
                                styles.recordingText,
                                isPaused && styles.pausedText
                            ]}>
                                {isPaused ? 'PAUSED' : 'RECORDING'}
                            </Text>
                        </View>
                    )}

                    <View style={{ width: 40 }} />
                </View>

                {!showSaveSection ? (
                    <>
                        {/* Timer */}
                        <View style={styles.timerSection}>
                            <Text style={styles.timer}>{formatTime(seconds)}</Text>
                        </View>

                        {/* Audio Visualizer */}
                        <View style={styles.visualizerContainer}>
                            <WaveformVisualizer
                                data={waveformData}
                                width={VISUALIZER_WIDTH}
                                height={150}
                                color="#C8A2C8"
                                strokeWidth={3}
                            />
                        </View>

                        {/* Live Transcript */}
                        <View style={styles.transcriptSection}>
                            <LiveTranscript
                                transcript={transcript}
                                isTranscribing={isTranscribing}
                                error={transcriptionError}
                            />
                        </View>

                        {/* Controls */}
                        <View style={styles.controlsContainer}>
                            <RecordingControls
                                isPaused={isPaused}
                                onPauseResume={handlePauseResume}
                                onStop={handleStop}
                                onBookmark={() => console.log('Bookmark added')}
                            />
                        </View>
                    </>
                ) : (
                    <View style={styles.saveSection}>
                        <View style={styles.saveCard}>
                            <Text style={styles.saveTitle}>Save Recording</Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Recording title"
                                placeholderTextColor="#CCCCCC"
                                value={recordingTitle}
                                onChangeText={setRecordingTitle}
                            />

                            {/* Audio Playback Preview */}
                            <View style={styles.audioPreview}>
                                <Text style={styles.audioPreviewTitle}>PREVIEW</Text>
                                <View style={styles.playbackControls}>
                                    <TouchableOpacity
                                        style={styles.playButton}
                                        onPress={handlePlayPause}
                                        activeOpacity={0.8}
                                    >
                                        <MaterialCommunityIcons
                                            name={isPlaying ? "pause" : "play"}
                                            size={24}
                                            color="#FFFFFF"
                                        />
                                    </TouchableOpacity>
                                    <View style={styles.playbackInfo}>
                                        <Text style={styles.playbackTime}>
                                            {formatMillis(playbackPosition)}
                                        </Text>
                                        <Text style={styles.playbackDuration}>
                                            Duration: {formatTime(seconds)}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {/* Show transcript preview */}
                            {transcript && (
                                <View style={[styles.audioPreview, { maxHeight: 150 }]}>
                                    <Text style={styles.audioPreviewTitle}>TRANSCRIPT</Text>
                                    <ScrollView>
                                        <Text style={styles.playbackDuration}>{transcript}</Text>
                                    </ScrollView>
                                </View>
                            )}

                            <TouchableOpacity style={styles.folderSelector}>
                                <MaterialCommunityIcons name="folder" size={24} color="#C8A2C8" />
                                <Text style={styles.folderText}>
                                    {selectedFolder
                                        ? folders.find(f => f.id === selectedFolder)?.name
                                        : 'Select folder (Optional)'}
                                </Text>
                                <MaterialCommunityIcons name="chevron-right" size={24} color="#888888" />
                            </TouchableOpacity>

                            <View style={styles.saveButtonsRow}>
                                <TouchableOpacity
                                    style={styles.cancelButton}
                                    onPress={() => router.back()}
                                    activeOpacity={0.8}
                                >
                                    <Text style={styles.cancelButtonText}>Discard</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.saveButton}
                                    onPress={handleSave}
                                    activeOpacity={0.8}
                                >
                                    <Text style={styles.saveButtonText}>Save</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}