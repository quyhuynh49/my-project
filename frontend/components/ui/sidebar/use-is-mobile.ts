"use client";

import * as React from "react";

export function useIsMobile(breakpoint: number) {
  const mediaQuery = React.useMemo(
    () => `(max-width: ${Math.max(0, breakpoint - 0.02)}px)`,
    [breakpoint],
  );

  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      const mediaQueryList = window.matchMedia(mediaQuery);

      mediaQueryList.addEventListener("change", onStoreChange);

      return () => {
        mediaQueryList.removeEventListener("change", onStoreChange);
      };
    },
    [mediaQuery],
  );

  const getSnapshot = React.useCallback(
    () => window.matchMedia(mediaQuery).matches,
    [mediaQuery],
  );

  const getServerSnapshot = React.useCallback(() => false, []);

  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
