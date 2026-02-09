import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AlertProvider, AuthProvider } from '@/template';
import { useEffect } from 'react';
import { initBackend } from '@/services/backend';
import { Provider as PaperProvider, MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { getAppColors } from '@/constants/theme';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';
import { Platform } from 'react-native';


export default function RootLayout() {
  const scheme = useColorScheme();
  const [fontsLoaded] = useFonts({
    ...(MaterialIcons as any).font,
  });

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (process.env.NODE_ENV !== 'development') return;

    const originalWarn = console.warn;
    console.warn = (...args: any[]) => {
      const first = args?.[0];
      if (typeof first === 'string' && first.includes('props.pointerEvents is deprecated')) {
        return;
      }
      originalWarn(...args);
    };

    return () => {
      console.warn = originalWarn;
    };
  }, []);

  useEffect(() => {
    initBackend().catch((e) => {
      console.error('Failed to initialize in-app backend:', e);
    });
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  const appColors = getAppColors(scheme as any);
  const base = scheme === 'light' ? MD3LightTheme : MD3DarkTheme;
  const paperTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: appColors.primary,
      background: appColors.background,
      surface: appColors.surface,
      onSurface: appColors.textPrimary,
      onBackground: appColors.textPrimary,
      outline: appColors.border,
    },
  };

  return (
    <PaperProvider theme={paperTheme as any}>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} backgroundColor="transparent" translucent />
      <AlertProvider>
        <AuthProvider>
          <SafeAreaProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="onboarding" />
              <Stack.Screen name="terms" />
              <Stack.Screen name="login" />
              <Stack.Screen name="(student)" />
              <Stack.Screen name="(admin)" />
            </Stack>
          </SafeAreaProvider>
        </AuthProvider>
      </AlertProvider>
    </PaperProvider>
  );
}
