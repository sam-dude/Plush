import { useCallback, useState } from "react";
import { transcribeRealtime } from "whisper.rn";
import { useWhisper } from "../contexts/WhisperContext";

interface TranscriptionOptions {
  language?: string;
  enableTimestamps?: boolean;
}

export const useWhisperTranscription = (
  audioUri: string | null,
  options: TranscriptionOptions = {}
) => {
  const { whisperContext, currentModelId } = useWhisper();
  const [transcript, setTranscript] = useState("");
  const [segments, setSegments] = useState<
    Array<{ text: string; timestamp: number }>
  >([]);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startTranscription = useCallback(async () => {
    if (!audioUri || !whisperContext) {
      setError("No model loaded. Please download a model from Settings.");
      return;
    }

    setIsTranscribing(true);
    setError(null);

    try {
      const result = await transcribeRealtime(whisperContext, audioUri, {
        language: options.language || "en",
        maxLen: 1,
        onProgress: (progress: any) => {
          if (progress.text) {
            setTranscript((prev) => prev + " " + progress.text);
            if (options.enableTimestamps) {
              setSegments((prev) => [
                ...prev,
                { text: progress.text, timestamp: Date.now() },
              ]);
            }
          }
        },
      });

      setTranscript(result.text);
    } catch (err) {
      console.error("Transcription error:", err);
      setError("Failed to transcribe audio");
    } finally {
      setIsTranscribing(false);
    }
  }, [audioUri, whisperContext, options]);

  const stopTranscription = useCallback(() => {
    setIsTranscribing(false);
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript("");
    setSegments([]);
    setError(null);
  }, []);

  return {
    transcript,
    segments,
    isTranscribing,
    error,
    startTranscription,
    stopTranscription,
    clearTranscript,
    hasModel: !!currentModelId,
  };
};
