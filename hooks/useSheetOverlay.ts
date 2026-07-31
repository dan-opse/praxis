"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

/**
 * Shared open-count for full-screen bottom sheets/modals. `BottomNav` is a
 * fixed-position sibling of the page content rather than a true ancestor of
 * these sheets, so relying solely on z-index to keep sheet actions (e.g. the
 * "Delete" button) clickable above it is fragile across browsers. Hiding the
 * nav outright while any sheet is open removes that ambiguity entirely.
 */
let openCount = 0;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return openCount > 0;
}

function getServerSnapshot() {
  return false;
}

/** Call from a sheet/modal component with its current open state. */
export function useSheetOverlay(isOpen: boolean) {
  useLayoutEffect(() => {
    if (!isOpen) return;

    openCount += 1;
    notify();
    return () => {
      openCount -= 1;
      notify();
    };
  }, [isOpen]);
}

/** Call from `BottomNav` to know whether it should hide itself. */
export function useAnySheetOpen() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
