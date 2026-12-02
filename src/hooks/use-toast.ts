import { toast as notify } from "sonner";
import type { ReactNode } from "react";

type ToastMessage = { title?: ReactNode; description?: ReactNode; variant?: "default" | "destructive" };
export function toast(message: ToastMessage): void {
  if (message.variant === "destructive") {
    notify.error(message.title, { description: message.description });
    return;
  }
  notify.message(message.title, { description: message.description });
}
type ToastApi = { toast: typeof toast };
export function useToast(): ToastApi {
  return { toast };
}
