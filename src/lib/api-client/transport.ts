import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const failureSchema = z.object({ error: z.string().default("request_failed") });
export class ApiError extends Error {
  constructor(readonly status: number, readonly data: { error: string }) {
    super(data.error);
  }
}

export async function apiRequest<T>(path: string, schema: z.ZodType<T>, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token !== undefined) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (options.body !== undefined && options.body !== null) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(path, { ...options, headers, cache: "no-store" });
  const body: unknown = await response.json();
  if (!response.ok) {
    const parsed = failureSchema.safeParse(body);
    throw new ApiError(response.status, parsed.success ? parsed.data : { error: "request_failed" });
  }
  return schema.parse(body);
}
