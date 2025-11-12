import React, { createContext, ReactNode, useContext } from 'react';
import type { WhisperContext as WhisperContextType } from 'whisper.rn/index.js';
import { useWhisperModels } from '../hooks/useWhisperModels';

interface WhisperContextValue {
    modelFiles: Record<string, { path: string; size: number }>;
    downloadProgress: Record<string, number>;
    isDownloading: boolean;
    isInitializingModel: boolean;
    whisperContext: WhisperContextType | null;
    currentModelId: string | null;
    downloadModel: (model: any) => Promise<string>;
    initializeWhisperModel: (modelId: string) => Promise<WhisperContextType>;
    resetWhisperContext: () => void;
    deleteModel: (modelId: string) => Promise<void>;
    getModelById: (modelId: string) => any;
    getCurrentModel: () => any;
    isModelDownloaded: (modelId: string) => boolean;
    getDownloadProgress: (modelId: string) => number;
    availableModels: any[];
}

const WhisperContext = createContext<WhisperContextValue | undefined>(undefined);

export function WhisperProvider({ children }: { children: ReactNode }) {
    const whisperModels = useWhisperModels();

    return (
        <WhisperContext.Provider value={whisperModels}>
            {children}
        </WhisperContext.Provider>
    );
}

export function useWhisper() {
    const context = useContext(WhisperContext);
    if (context === undefined) {
        throw new Error('useWhisper must be used within a WhisperProvider');
    }
    return context;
}