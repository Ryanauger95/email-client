"use client";

import { useToast } from "@/hooks/use-toast";
import { Toast, ToastContainer } from "./toast";

export function Toaster() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <ToastContainer>
      {toasts.map((t) => (
        <Toast
          key={t.id}
          variant={t.variant}
          title={t.title}
          description={t.description}
          onClose={() => dismiss(t.id)}
        />
      ))}
    </ToastContainer>
  );
}
