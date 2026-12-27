import { useCallback, useEffect, useState } from "react";
import { Keyboard, Platform, type LayoutChangeEvent } from "react-native";

/**
 * Computes extra bottom padding needed on Android when the soft keyboard opens.
 * React Native's keyboardDidShow reports `imeInsets.bottom - systemBars.bottom`,
 * so edge-to-edge containers that extend behind the navigation bar need `bottomInset`
 * added back, minus any resize the OS/window already applied (`closedHeight - containerHeight`).
 */
export function useAndroidKeyboardInset(active = true, bottomInset = 0) {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [closedHeight, setClosedHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== "android" || !active) {
      setKeyboardHeight(0);
      return;
    }

    const showSub = Keyboard.addListener("keyboardDidShow", (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [active]);

  const onContainerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = event.nativeEvent.layout.height;
      setContainerHeight(nextHeight);
      if (keyboardHeight === 0 && nextHeight > 0) {
        setClosedHeight(nextHeight);
      }
    },
    [keyboardHeight],
  );

  if (Platform.OS !== "android" || !active) {
    return {
      keyboardVisible: false,
      extraBottomPadding: 0,
      onContainerLayout: undefined,
    };
  }

  const alreadyResized =
    closedHeight > 0 && containerHeight > 0
      ? Math.max(0, closedHeight - containerHeight)
      : 0;
  const totalKeyboardHeight = keyboardHeight + bottomInset;
  const extraBottomPadding =
    keyboardHeight > 0 ? Math.max(0, totalKeyboardHeight - alreadyResized) : 0;

  return {
    keyboardVisible: keyboardHeight > 0,
    extraBottomPadding,
    onContainerLayout,
  };
}
