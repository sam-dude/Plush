import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Folder, FoldersState } from "../types";

const initialState: FoldersState = {
  items: [
    {
      id: "1",
      name: "History 101",
      icon: "book-open-variant",
      color: "blue",
      recordingsCount: 15,
    },
    {
      id: "2",
      name: "Advanced Calculus",
      icon: "calculator",
      color: "peach",
      recordingsCount: 8,
    },
    {
      id: "3",
      name: "CHEM 230 Lab",
      icon: "flask",
      color: "mint",
      recordingsCount: 5,
    },
  ],
  selectedFolder: null,
};

const foldersSlice = createSlice({
  name: "folders",
  initialState,
  reducers: {
    addFolder: (state, action: PayloadAction<Folder>) => {
      state.items.push(action.payload);
      saveToStorage(state.items);
    },
    updateFolder: (state, action: PayloadAction<Folder>) => {
      const index = state.items.findIndex((f) => f.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
        saveToStorage(state.items);
      }
    },
    deleteFolder: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((f) => f.id !== action.payload);
      saveToStorage(state.items);
    },
    setFolders: (state, action: PayloadAction<Folder[]>) => {
      state.items = action.payload;
    },
    setSelectedFolder: (state, action: PayloadAction<string | null>) => {
      state.selectedFolder = action.payload;
    },
  },
});

const saveToStorage = async (folders: Folder[]) => {
  try {
    await AsyncStorage.setItem("folders", JSON.stringify(folders));
  } catch (error) {
    console.error("Failed to save folders", error);
  }
};

export const {
  addFolder,
  updateFolder,
  deleteFolder,
  setFolders,
  setSelectedFolder,
} = foldersSlice.actions;

export default foldersSlice.reducer;
