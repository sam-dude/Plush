export interface Recording {
  id: string;
  title: string;
  audioUri: string;
  transcript: string;
  duration: number;
  date: string;
  folderId: string | null;
}

export interface Folder {
  id: string;
  name: string;
  icon: string;
  color: string;
  recordingsCount: number;
}

export interface RootState {
  recordings: RecordingsState;
  folders: FoldersState;
}

export interface RecordingsState {
  items: Recording[];
  isRecording: boolean;
  currentRecording: Recording | null;
}

export interface FoldersState {
  items: Folder[];
  selectedFolder: string | null;
}
