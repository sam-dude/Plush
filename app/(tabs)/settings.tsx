import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWhisper } from '../../contexts/WhisperContext';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F5',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#4A4A4A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#888888',
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A4A4A',
    marginBottom: 16,
  },
  modelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  modelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modelInfo: {
    flex: 1,
  },
  modelName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A4A4A',
    marginBottom: 4,
  },
  modelSize: {
    fontSize: 14,
    color: '#888888',
  },
  modelBadge: {
    backgroundColor: '#C8A2C8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  modelBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  currentBadge: {
    backgroundColor: '#4CAF50',
  },
  downloadButton: {
    backgroundColor: '#C8A2C8',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  downloadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#F5F5F5',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#C8A2C8',
  },
  progressText: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
    textAlign: 'center',
  },
});

export default function SettingsScreen() {
  const {
    availableModels,
    isModelDownloaded,
    downloadProgress: getDownloadProgress,
    downloadModel,
    initializeWhisperModel,
    deleteModel,
    currentModelId,
    isDownloading,
    isInitializingModel,
  } = useWhisper();

  const handleDownload = async (model: any) => {
    try {
      await downloadModel(model);
      Alert.alert('Success', `${model.label} downloaded successfully!`);
    } catch (error) {
      Alert.alert('Error', `Failed to download ${model.label}`);
    }
  };

  const handleInitialize = async (modelId: string) => {
    try {
      await initializeWhisperModel(modelId);
      Alert.alert('Success', 'Model initialized and ready to use!');
    } catch (error) {
      Alert.alert('Error', 'Failed to initialize model');
    }
  };

  const handleDelete = async (modelId: string, modelName: string) => {
    Alert.alert(
      'Delete Model',
      `Are you sure you want to delete ${modelName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteModel(modelId);
              Alert.alert('Success', 'Model deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete model');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage transcription models</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Whisper Models</Text>
          <Text style={[styles.subtitle, { marginBottom: 16 }]}>
            Download models for offline transcription
          </Text>

          {availableModels.map((model) => {
            const isDownloaded = isModelDownloaded(model.id);
            const progress = getDownloadProgress(model.id);
            const isCurrent = currentModelId === model.id;
            const isDownloadingThis = isDownloading && progress > 0 && progress < 1;

            return (
              <View key={model.id} style={styles.modelCard}>
                <View style={styles.modelHeader}>
                  <View style={styles.modelInfo}>
                    <Text style={styles.modelName}>{model.label}</Text>
                    <Text style={styles.modelSize}>{model.size}</Text>
                    {model.capabilities.multilingual && (
                      <Text style={[styles.modelSize, { marginTop: 4 }]}>
                        🌍 Multilingual
                      </Text>
                    )}
                  </View>
                  {isCurrent && (
                    <View style={[styles.modelBadge, styles.currentBadge]}>
                      <Text style={styles.modelBadgeText}>ACTIVE</Text>
                    </View>
                  )}
                  {isDownloaded && !isCurrent && (
                    <View style={styles.modelBadge}>
                      <Text style={styles.modelBadgeText}>DOWNLOADED</Text>
                    </View>
                  )}
                </View>

                {isDownloadingThis && (
                  <>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${progress * 100}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressText}>
                      Downloading... {Math.round(progress * 100)}%
                    </Text>
                  </>
                )}

                {!isDownloaded && !isDownloadingThis && (
                  <TouchableOpacity
                    style={styles.downloadButton}
                    onPress={() => handleDownload(model)}
                    disabled={isDownloading}
                  >
                    <Text style={styles.downloadButtonText}>
                      <MaterialCommunityIcons name="download" size={16} /> Download
                    </Text>
                  </TouchableOpacity>
                )}

                {isDownloaded && !isCurrent && (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                      style={[styles.downloadButton, { flex: 1 }]}
                      onPress={() => handleInitialize(model.id)}
                      disabled={isInitializingModel}
                    >
                      <Text style={styles.downloadButtonText}>
                        {isInitializingModel ? 'Initializing...' : 'Use This Model'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.deleteButton, { flex: 1 }]}
                      onPress={() => handleDelete(model.id, model.label)}
                    >
                      <Text style={styles.downloadButtonText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {isCurrent && (
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(model.id, model.label)}
                  >
                    <Text style={styles.downloadButtonText}>Delete</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}