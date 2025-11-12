import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Recording, RecordingsState } from "../types";

const initialState: RecordingsState = {
  items: [],
  isRecording: false,
  currentRecording: null,
};

const recordingsSlice = createSlice({
  name: "recordings",
  initialState,
  reducers: {
    addRecording: (state, action: PayloadAction<Recording>) => {
      state.items.unshift(action.payload);
      saveToStorage(state.items);
    },
    updateRecording: (state, action: PayloadAction<Recording>) => {
      const index = state.items.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
        saveToStorage(state.items);
      }
    },
    deleteRecording: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((r) => r.id !== action.payload);
      saveToStorage(state.items);
    },
    setRecordings: (state, action: PayloadAction<Recording[]>) => {
      state.items = action.payload;
    },
    setIsRecording: (state, action: PayloadAction<boolean>) => {
      state.isRecording = action.payload;
    },
    setCurrentRecording: (state, action: PayloadAction<Recording | null>) => {
      state.currentRecording = action.payload;
    },
  },
});

const saveToStorage = async (recordings: Recording[]) => {
  try {
    await AsyncStorage.setItem("recordings", JSON.stringify(recordings));
  } catch (error) {
    console.error("Failed to save recordings", error);
  }
};

export const {
  addRecording,
  updateRecording,
  deleteRecording,
  setRecordings,
  setIsRecording,
  setCurrentRecording,
} = recordingsSlice.actions;

export default recordingsSlice.reducer;
