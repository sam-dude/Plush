import { Directory, File, Paths } from "expo-file-system";
import {
  createDownloadResumable,
  type DownloadProgressData,
  type FileSystemDownloadResult,
} from "expo-file-system/legacy";
import { useCallback, useEffect, useState } from "react";
import type { WhisperContext } from "whisper.rn/index.js";
import { initWhisper } from "whisper.rn/index.js";

export interface WhisperModel {
  id: string;
  label: string;
  url: string;
  filename: string;
  size: string;
  capabilities: {
    multilingual: boolean;
  };
}

// Only support up to small model
export const WHISPER_MODELS: WhisperModel[] = [
  {
    id: "tiny",
    label: "Tiny (Fast)",
    url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.en.bin",
    filename: "ggml-tiny.en.bin",
    size: "75 MB",
    capabilities: {
      multilingual: false,
    },
  },
  {
    id: "base",
    label: "Base (Balanced)",
    url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin",
    filename: "ggml-base.bin",
    size: "142 MB",
    capabilities: {
      multilingual: true,
    },
  },
  {
    id: "small",
    label: "Small (Accurate)",
    url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin",
    filename: "ggml-small.bin",
    size: "466 MB",
    capabilities: {
      multilingual: true,
    },
  },
];

interface ModelFileInfo {
  path: string;
  size: number;
}

export function useWhisperModels() {
  const [modelFiles, setModelFiles] = useState<Record<string, ModelFileInfo>>(
    {}
  );
  const [downloadProgress, setDownloadProgress] = useState<
    Record<string, number>
  >({});
  const [isDownloading, setIsDownloading] = useState(false);
  const [isInitializingModel, setIsInitializingModel] = useState(false);
  const [whisperContext, setWhisperContext] = useState<WhisperContext | null>(
    null
  );
  const [currentModelId, setCurrentModelId] = useState<string | null>(null);

  const getModelDirectory = useCallback(async () => {
    const documentDirectory = Paths.document;
    if (!documentDirectory?.uri) {
      throw new Error("Document directory is not available.");
    }

    const directory = new Directory(documentDirectory, "whisper-models");
    directory.create({ idempotent: true, intermediates: true });
    return directory;
  }, []);

  const downloadModel = useCallback(
    async (model: WhisperModel) => {
      const directory = await getModelDirectory();
      const file = new File(directory, model.filename);

      const updateModelFileInfo = () => {
        try {
          const stats = file.info();
          if (!stats.exists) throw new Error("File not found");
          setModelFiles((prev) => ({
            ...prev,
            [model.id]: {
              path: file.uri,
              size: Number(stats.size) || 0,
            },
          }));
        } catch (statError) {
          console.warn(`Failed to stat model file ${model.id}:`, statError);
        }
      };

      // Check if file already exists
      try {
        const existingInfo = file.info();
        if (existingInfo.exists) {
          console.log(`Model ${model.id} already exists`);
          updateModelFileInfo();
          return file.uri;
        }
      } catch (error) {
        // File doesn't exist, continue with download
      }

      setIsDownloading(true);
      console.log(`Downloading model ${model.id} from ${model.url}`);

      try {
        const downloadResumable = createDownloadResumable(
          model.url,
          file.uri,
          undefined,
          (progressData: DownloadProgressData) => {
            const { totalBytesWritten, totalBytesExpectedToWrite } =
              progressData;
            const fraction =
              totalBytesExpectedToWrite > 0
                ? totalBytesWritten / totalBytesExpectedToWrite
                : 0;
            setDownloadProgress((prev) => ({
              ...prev,
              [model.id]: fraction,
            }));
          }
        );

        const downloadResult = (await downloadResumable.downloadAsync()) as
          | FileSystemDownloadResult
          | undefined;

        if (
          downloadResult &&
          (downloadResult.status === 0 ||
            (downloadResult.status >= 200 && downloadResult.status < 300))
        ) {
          console.log(`Successfully downloaded model ${model.id}`);
          updateModelFileInfo();
          setDownloadProgress((prev) => ({ ...prev, [model.id]: 1 }));
          return file.uri;
        } else {
          throw new Error(
            `Download failed with status: ${downloadResult?.status}`
          );
        }
      } catch (error) {
        console.error(`Error downloading model ${model.id}:`, error);
        throw error;
      } finally {
        setIsDownloading(false);
      }
    },
    [getModelDirectory]
  );

  const initializeWhisperModel = useCallback(
    async (modelId: string) => {
      const model = WHISPER_MODELS.find((m) => m.id === modelId);
      if (!model) throw new Error("Invalid model selected");

      try {
        setIsInitializingModel(true);
        console.log(`Initializing Whisper model: ${model.label}`);

        const modelPath = await downloadModel(model);
        const context = await initWhisper({ filePath: modelPath });

        setWhisperContext(context);
        setCurrentModelId(modelId);
        console.log(`Whisper context initialized for model: ${model.label}`);

        return context;
      } catch (error) {
        console.error("Model initialization error:", error);
        throw error;
      } finally {
        setIsInitializingModel(false);
      }
    },
    [downloadModel]
  );

  const resetWhisperContext = useCallback(() => {
    setWhisperContext(null);
    setCurrentModelId(null);
    console.log("Whisper context reset");
  }, []);

  const getModelById = useCallback((modelId: string) => {
    return WHISPER_MODELS.find((m) => m.id === modelId);
  }, []);

  const getCurrentModel = useCallback(() => {
    return currentModelId ? getModelById(currentModelId) : null;
  }, [currentModelId, getModelById]);

  const isModelDownloaded = useCallback(
    (modelId: string) => {
      return modelFiles[modelId] !== undefined;
    },
    [modelFiles]
  );

  const getDownloadProgress = useCallback(
    (modelId: string) => {
      return downloadProgress[modelId] || 0;
    },
    [downloadProgress]
  );

  const deleteModel = useCallback(
    async (modelId: string) => {
      const fileInfo = modelFiles[modelId];
      if (!fileInfo) return;

      try {
        const file = new File(fileInfo.path);
        const info = file.info();
        if (info.exists) {
          file.delete();
          console.log(`Deleted model file at ${fileInfo.path}`);
        }
      } catch (error) {
        console.error(`Failed to delete model ${modelId}:`, error);
        throw error;
      }

      setModelFiles((prev) => {
        const next = { ...prev };
        delete next[modelId];
        return next;
      });

      if (currentModelId === modelId) {
        if (whisperContext?.release) {
          await whisperContext.release();
        }
        setWhisperContext(null);
        setCurrentModelId(null);
      }
    },
    [currentModelId, modelFiles, whisperContext]
  );

  useEffect(() => {
    const loadExistingModels = async () => {
      try {
        const directory = await getModelDirectory();
        const entries = await Promise.all(
          WHISPER_MODELS.map(async (model) => {
            const file = new File(directory, model.filename);
            try {
              const fileInfo = file.info();
              if (!fileInfo.exists) return null;

              return {
                id: model.id,
                info: {
                  path: file.uri,
                  size: Number(fileInfo.size) || 0,
                },
              };
            } catch {
              return null;
            }
          })
        );

        const fileMap: Record<string, ModelFileInfo> = {};
        entries.forEach((entry) => {
          if (entry) {
            fileMap[entry.id] = entry.info;
          }
        });

        if (Object.keys(fileMap).length > 0) {
          setModelFiles(fileMap);
        }
      } catch (error) {
        console.warn("Failed to load existing Whisper models:", error);
      }
    };

    loadExistingModels();
  }, [getModelDirectory]);

  return {
    modelFiles,
    downloadProgress,
    isDownloading,
    isInitializingModel,
    whisperContext,
    currentModelId,
    downloadModel,
    initializeWhisperModel,
    resetWhisperContext,
    deleteModel,
    getModelById,
    getCurrentModel,
    isModelDownloaded,
    getDownloadProgress,
    availableModels: WHISPER_MODELS,
  };
}
