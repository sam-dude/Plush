import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { WhisperProvider } from '../contexts/WhisperContext';
import "../global.css";
import { loadPersistedData, store } from '../store';
import { setFolders } from '../store/slices/foldersSlice';
import { setRecordings } from '../store/slices/recordingsSlice';

SplashScreen.preventAutoHideAsync();

function RootLayoutContent() {
  useEffect(() => {
    const initApp = async () => {
      const { recordings, folders } = await loadPersistedData();
      store.dispatch(setRecordings(recordings));
      if (folders) {
        store.dispatch(setFolders(folders));
      }
      await SplashScreen.hideAsync();
    };

    initApp();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)/login" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(recording)/active-recording" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <WhisperProvider>
        <RootLayoutContent />
      </WhisperProvider>
    </Provider>
  );
}
