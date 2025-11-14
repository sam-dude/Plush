import { useCallback, useRef, useState } from "react";
import { TranscribeRealtimeOptions } from "whisper.rn/index.js";
import { useWhisper } from "../contexts/WhisperContext";

interface TranscriptionOptions {
  language?: string;
  enableTimestamps?: boolean;
}

export const useWhisperTranscription = (options: TranscriptionOptions = {}) => {
  const { whisperContext, currentModelId } = useWhisper();
  const [transcript, setTranscript] = useState("");
  const [segments, setSegments] = useState<
    Array<{ text: string; timestamp: number }>
  >([]);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const realtimeTranscriberRef = useRef<any>(null);

  const startRealtimeTranscription = useCallback(async () => {
    console.log("[Transcription] Starting real-time transcription", {
      hasWhisperContext: !!whisperContext,
      currentModelId,
      language: options.language || "en",
    });

    if (!whisperContext) {
      const errorMsg =
        "No model loaded. Please download a model from Settings.";
      console.error("[Transcription]", errorMsg);
      setError(errorMsg);
      return;
    }

    setIsTranscribing(true);
    setError(null);
    setTranscript("");
    setSegments([]);

    try {
      console.log("[Transcription] Starting whisperContext.transcribeRealtime");

      const realtimeOptions: TranscribeRealtimeOptions = {
        language: options.language || "en",
        realtimeAudioSec: 300, // 5 minutes session
        realtimeAudioSliceSec: 15, // Process every 15 seconds
        realtimeAudioMinSec: 2, // Minimum 2 seconds before processing
      };

      const { stop, subscribe } = await whisperContext.transcribeRealtime(
        realtimeOptions
      );

      // Subscribe to transcription events
      subscribe((event: any) => {
        const { isCapturing, data, processTime, recordingTime } = event;

        console.log("[Transcription] Real-time event:", {
          isCapturing,
          hasData: !!data,
          result: data?.result?.slice(0, 50),
          processTime,
          recordingTime,
        });

        if (data?.result) {
          const currentResult = data.result.trim();
          console.log("[Transcription] Updating transcript:", {
            length: currentResult.length,
            lastWords: currentResult.split(" ").slice(-5).join(" "),
          });

          setTranscript(currentResult);

          if (options.enableTimestamps) {
            setSegments((prev) => [
              ...prev,
              {
                text: currentResult,
                timestamp: Date.now(),
              },
            ]);
          }
        }
      });

      // Store the stop function
      realtimeTranscriberRef.current = { stop };
      console.log("[Transcription] Real-time transcription started");
    } catch (err) {
      const errorMsg = `Real-time transcription error: ${
        err instanceof Error ? err.message : String(err)
      }`;
      console.error("[Transcription]", errorMsg, err);
      setError("Failed to start transcription");
      setIsTranscribing(false);
    }
  }, [whisperContext, currentModelId, options]);

  const stopRealtimeTranscription = useCallback(async () => {
    console.log("[Transcription] Stopping real-time transcription");

    try {
      if (realtimeTranscriberRef.current?.stop) {
        await realtimeTranscriberRef.current.stop();
        realtimeTranscriberRef.current = null;
      }
      setIsTranscribing(false);
      console.log("[Transcription] Real-time transcription stopped");
    } catch (err) {
      console.error("[Transcription] Error stopping:", err);
    }
  }, []);

  const clearTranscript = useCallback(() => {
    console.log("[Transcription] Clearing transcript");
    setTranscript("");
    setSegments([]);
    setError(null);
  }, []);

  return {
    transcript,
    segments,
    isTranscribing,
    error,
    startRealtimeTranscription,
    stopRealtimeTranscription,
    clearTranscript,
    hasModel: !!currentModelId,
  };
};
