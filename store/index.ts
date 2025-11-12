import AsyncStorage from "@react-native-async-storage/async-storage";
import { configureStore } from "@reduxjs/toolkit";
import foldersReducer from "./slices/foldersSlice";
import recordingsReducer from "./slices/recordingsSlice";

export const store = configureStore({
  reducer: {
    recordings: recordingsReducer,
    folders: foldersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Load persisted data on app start
export const loadPersistedData = async () => {
  try {
    const recordingsData = await AsyncStorage.getItem("recordings");
    const foldersData = await AsyncStorage.getItem("folders");

    return {
      recordings: recordingsData ? JSON.parse(recordingsData) : [],
      folders: foldersData ? JSON.parse(foldersData) : null,
    };
  } catch (error) {
    console.error("Failed to load persisted data", error);
    return { recordings: [], folders: null };
  }
};

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
