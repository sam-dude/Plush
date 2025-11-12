import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const userToken = await AsyncStorage.getItem('userToken');

      if (userToken) {
        router.replace('/(tabs)/folders');
      } else {
        router.replace('/(auth)/login');
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      router.replace('/(auth)/login');
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-background-light">
      <ActivityIndicator size="large" color="#C8A2C8" />
    </View>
  );
}
