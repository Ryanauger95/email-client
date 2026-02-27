"use client";

import * as React from "react";

export type ToastVariant = "default" | "destructive" | "success";

export interface ToastMessage {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

type ToastAction =
  | { type: "ADD"; toast: ToastMessage }
  | { type: "DISMISS"; id: string };

const TOAST_LIMIT = 5;
const DEFAULT_DURATION = 5000;

let listeners: Array<(toasts: ToastMessage[]) => void> = [];
let memoryState: ToastMessage[] = [];

function dispatch(action: ToastAction) {
  switch (action.type) {
    case "ADD":
      memoryState = [action.toast, ...memoryState].slice(0, TOAST_LIMIT);
      break;
    case "DISMISS":
      memoryState = memoryState.filter((t) => t.id !== action.id);
      break;
  }
  for (const listener of listeners) {
    listener(memoryState);
  }
}

let toastCount = 0;

/**
 * Show a toast notification.
 */
export function toast(options: Omit<ToastMessage, "id">) {
  const id = String(++toastCount);
  const message: ToastMessage = { id, ...options };
  dispatch({ type: "ADD", toast: message });

  const duration = options.duration ?? DEFAULT_DURATION;
  setTimeout(() => {
    dispatch({ type: "DISMISS", id });
  }, duration);

  return id;
}

/**
 * Hook to consume toast notifications.
 */
export function useToast() {
  const [toasts, setToasts] = React.useState<ToastMessage[]>(memoryState);

  React.useEffect(() => {
    listeners.push(setToasts);
    return () => {
      listeners = listeners.filter((l) => l !== setToasts);
    };
  }, []);

  return {
    toasts,
    toast,
    dismiss: (id: string) => dispatch({ type: "DISMISS", id }),
  };
}
