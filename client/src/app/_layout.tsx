import {
  NotoSansHK_400Regular,
  NotoSansHK_600SemiBold,
  NotoSansHK_700Bold,
  useFonts as useNotoSansHKFonts,
} from "@expo-google-fonts/noto-sans-hk";
import {
  NotoSansMono_400Regular,
  useFonts as useNotoSansMonoFonts,
} from "@expo-google-fonts/noto-sans-mono";

import { Stack, router, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { getToken } from "@/lib/api";

const RootLayout = () => {
  const [hkFontsLoaded, hkFontError] = useNotoSansHKFonts({
    "NotoSansHK-Regular": NotoSansHK_400Regular,
    "NotoSansHK-SemiBold": NotoSansHK_600SemiBold,
    "NotoSansHK-Bold": NotoSansHK_700Bold,
  });
  const [monoFontsLoaded, monoFontError] = useNotoSansMonoFonts({
    "NotoSansMono-Regular": NotoSansMono_400Regular,
  });

  const segments = useSegments();
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getToken().then((token) => {
      if (cancelled) return;
      const inAuthGroup = segments[0] === "(auth)";
      if (!token && !inAuthGroup) {
        router.replace("/(auth)/login");
      }
      setAuthChecked(true);
    });

    return () => {
      cancelled = true;
    };
  }, [segments]);

  useEffect(() => {
    if (hkFontError) throw hkFontError;
    if (monoFontError) throw monoFontError;
    if (hkFontsLoaded && monoFontsLoaded && authChecked) {
      SplashScreen.hideAsync();
    }
  }, [hkFontError, hkFontsLoaded, monoFontError, monoFontsLoaded, authChecked]);

  if (!hkFontsLoaded || !monoFontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(main)" />
          <Stack.Screen name="(auth)" />
        </Stack>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
};

export default RootLayout;