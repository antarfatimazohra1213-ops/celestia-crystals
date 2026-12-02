import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { PushSubscription, RequestOptions } from "web-push";
import type { AdminOrder, OrderPaymentMethodSetting } from "@/lib/api-client/generated/api.schemas";
import { CreateCustomerOrderBody } from "@/lib/api-zod/generated/api";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database, Json } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];
export type OrderRow = Tables["customer_orders"]["Row"];
type ProofRow = Tables["customer_order_proofs"]["Row"];
export type OrderStatus = Database["public"]["Enums"]["customer_order_status"];
export type PaymentMethod = Database["public"]["Enums"]["customer_order_payment_method"];
export type OrderEmailEvent = "accepted" | "completed";

export const PAYMENT_METHODS: ReadonlyArray<PaymentMethod> = ["baridimob", "ccp", "binance"];
export const PROOF_BUCKET = "payment-proofs";
export const MAX_PROOF_BYTES = 10 * 1024 * 1024;
const STORE_CONTACT_EMAIL = "antar.fatima.zohra1213@gmail.com";

export type OrderLine = {
  gameSlug: string;
  gameName: string;
  gameNameAr?: string;
  itemLabel: string;
  itemLabelAr?: string;
  quantity: number;
  playerId: string;
  server: string | null;
  platform: string | null;
  unitDzd: number | null;
  lineTotalDzd: number | null;
};

// ---------------------------------------------------------------- HTTP helpers

type StoreResponseBody = Json;
export function json(body: StoreResponseBody, status = 200, extra: HeadersInit = {}): Response {
  const headers = new Headers(extra);
  headers.set("Cache-Control", "no-store");
  return Response.json(body, { status, headers });
}

export function errorResponse(code: string, status: number): Response {
  return json({ error: code }, status);
}

export async function readJson(request: Request): Promise<Json> {
  try { return z.json().parse(await request.json()); } catch { return null; }
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (origin === null) {
    return true;
  }
  const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwarded !== undefined && forwarded !== "" ? forwarded : request.headers.get("host");
  try {
    return host !== null && new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

export function sessionSecret(): string | null {
  const value = process.env["SESSION_SECRET"];
  return value !== undefined && value !== "" ? value : null;
}

export function clientFingerprint(request: Request, secret: string): string {
  const address = request.headers.get("cf-connecting-ip")
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
  return createHmac("sha256", secret).update(address).digest("hex");
}

export function hmac(secret: string, ...parts: Array<string>): string {
  const h = createHmac("sha256", secret);
  for (const part of parts) {
    h.update(part);
  }
  return h.digest("hex");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function newTrackingToken(): string {
  return randomBytes(32).toString("base64url");
}

export function makeReference(): string {
  return `CEL-${randomBytes(10).toString("hex").toUpperCase()}`;
}

// ---------------------------------------------------------------- admin auth

/* Verifies the bearer token and the store-admin role. Returns the admin's user id or an error response. */
type AdminAccess = { authorized: true; userId: string } | { authorized: false; response: Response };

export async function requireAdmin(request: Request): Promise<AdminAccess> {
  if (!sameOrigin(request)) {
    return { authorized: false, response: errorResponse("forbidden", 403) };
  }
  const header = request.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  if (token === "") {
    return { authorized: false, response: errorResponse("unauthorized", 401) };
  }
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error !== null || data.user === null) {
    return { authorized: false, response: errorResponse("unauthorized", 401) };
  }
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (url === undefined || key === undefined) { return { authorized: false, response: errorResponse("admin_identity_unavailable", 503) }; }
  const caller = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: role, error: roleError } = await caller
    .from("user_roles")
    .select("id")
    .eq("user_id", data.user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (roleError !== null) {
    return { authorized: false, response: errorResponse("admin_identity_unavailable", 503) };
  }
  if (role === null) {
    return { authorized: false, response: errorResponse("forbidden", 403) };
  }
  return { authorized: true, userId: data.user.id };
}

// ---------------------------------------------------------------- orders

type OrderResponse = Omit<AdminOrder, "customerEmail" | "customerLanguage" | "acceptanceEmailStatus" | "acceptanceEmailAttempts" | "acceptanceEmailAttemptedAt" | "acceptanceEmailSentAt" | "acceptanceEmailLastError" | "completionEmailStatus" | "completionEmailAttempts" | "completionEmailAttemptedAt" | "completionEmailSentAt" | "completionEmailLastError">;

type HistoryItem = { status: OrderStatus; changedAt: string };
type ProofSummary = Pick<ProofRow, "file_name" | "size_bytes" | "uploaded_at">;

export function orderLines(items: Json): Array<OrderLine> {
  return CreateCustomerOrderBody.shape.items.parse(items).map((item) => {
    const line: OrderLine = { gameSlug: item.gameSlug, gameName: item.gameName, itemLabel: item.itemLabel, quantity: item.quantity, playerId: item.playerId, server: item.server, platform: item.platform, unitDzd: item.unitDzd, lineTotalDzd: item.lineTotalDzd };
    if (item.gameNameAr !== undefined) { line.gameNameAr = item.gameNameAr; }
    if (item.itemLabelAr !== undefined) { line.itemLabelAr = item.itemLabelAr; }
    return line;
  });
}

export function responseOrder(order: OrderRow, history: Array<HistoryItem>, proof: ProofSummary | null): OrderResponse {
  const uploaded = proof !== null && proof.uploaded_at !== null;
  return {
    id: order.id,
    reference: order.reference,
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    items: orderLines(order.items),
    knownSubtotalDzd: order.known_subtotal_dzd,
    requestedTotalDzd: order.requested_total_dzd,
    unpricedCount: order.unpriced_count,
    paymentMethod: order.payment_method,
    paymentTime: order.payment_time,
    hasPaymentProof: uploaded,
    paymentProofFileName: uploaded ? proof.file_name : null,
    paymentProofSizeBytes: uploaded ? proof.size_bytes : null,
    note: order.note,
    rejectionReason: order.rejection_reason,
    status: order.status,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    statusHistory: history,
  };
}

export function responseAdminOrder(order: OrderRow, history: Array<HistoryItem>, proof: ProofSummary | null): AdminOrder {
  return {
    ...responseOrder(order, history, proof),
    customerEmail: order.customer_email,
    customerLanguage: order.customer_language === "ar" ? "ar" : "en",
    acceptanceEmailStatus: order.acceptance_email_status,
    acceptanceEmailAttempts: order.acceptance_email_attempts,
    acceptanceEmailAttemptedAt: order.acceptance_email_attempted_at,
    acceptanceEmailSentAt: order.acceptance_email_sent_at,
    acceptanceEmailLastError: order.acceptance_email_last_error,
    completionEmailStatus: order.completion_email_status,
    completionEmailAttempts: order.completion_email_attempts,
    completionEmailAttemptedAt: order.completion_email_attempted_at,
    completionEmailSentAt: order.completion_email_sent_at,
    completionEmailLastError: order.completion_email_last_error,
  };
}

export async function loadHistories(orderIds: Array<string>): Promise<Map<string, Array<HistoryItem>>> {
  const map = new Map<string, Array<HistoryItem>>();
  for (const id of orderIds) {
    map.set(id, []);
  }
  if (orderIds.length === 0) {
    return map;
  }
  const { data, error } = await supabaseAdmin
    .from("customer_order_status_events")
    .select("order_id, status, changed_at")
    .in("order_id", orderIds)
    .order("changed_at", { ascending: true });
  if (error !== null) {
    throw new Error("history_unavailable");
  }
  for (const event of data) {
    map.get(event.order_id)?.push({ status: event.status, changedAt: event.changed_at });
  }
  return map;
}

export async function loadProofs(orderIds: Array<string>): Promise<Map<string, ProofSummary>> {
  const map = new Map<string, ProofSummary>();
  if (orderIds.length === 0) {
    return map;
  }
  const { data, error } = await supabaseAdmin
    .from("customer_order_proofs")
    .select("order_id, file_name, size_bytes, uploaded_at")
    .in("order_id", orderIds);
  if (error !== null) {
    throw new Error("proofs_unavailable");
  }
  for (const proof of data) {
    map.set(proof.order_id, proof);
  }
  return map;
}

export async function adminOrderResponse(orderId: string): Promise<AdminOrder | null> {
  const { data: order } = await supabaseAdmin.from("customer_orders").select("*").eq("id", orderId).maybeSingle();
  if (order === null) {
    return null;
  }
  const histories = await loadHistories([order.id]);
  const proofs = await loadProofs([order.id]);
  const history = histories.get(order.id) ?? [];
  return responseAdminOrder(
    order,
    history.length > 0 ? history : [{ status: order.status, changedAt: order.updated_at }],
    proofs.get(order.id) ?? null,
  );
}

export async function findOrderByToken(reference: string, token: string): Promise<OrderRow | null> {
  const { data, error } = await supabaseAdmin
    .from("customer_orders")
    .select("*")
    .eq("reference", reference)
    .eq("tracking_token_hash", hashToken(token))
    .maybeSingle();
  if (error !== null) {
    throw new Error("orders_unavailable");
  }
  return data;
}

// ---------------------------------------------------------------- payment settings

export async function getPaymentSettings(): Promise<Array<OrderPaymentMethodSetting>> {
  const { data, error } = await supabaseAdmin.from("customer_order_payment_settings").select("*");
  if (error !== null) {
    throw new Error("payment_settings_unavailable");
  }
  const byMethod = new Map(data.map((row) => [row.method, row]));
  return PAYMENT_METHODS.map((method) => {
    const row = byMethod.get(method);
    return {
      method,
      accountDetails: row?.account_details ?? "",
      instructions: row?.instructions ?? "",
      editable: method !== "binance",
      updatedAt: row?.updated_at ?? null,
    };
  });
}

// ---------------------------------------------------------------- proof content

export function isPaymentProofContentValid(contentType: string, bytes: Uint8Array): boolean {
  const ascii = (start: number, end: number): string => Buffer.from(bytes.subarray(start, end)).toString("ascii");
  if (contentType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return bytes.length >= 8
      && Buffer.from(bytes.subarray(0, 8)).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (contentType === "image/webp") {
    return bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
  }
  if (contentType === "application/pdf") {
    return bytes.length >= 5 && ascii(0, 5) === "%PDF-";
  }
  return false;
}

export function sanitizeProofFileName(value: string): string {
  const leaf = value.replaceAll('\\', "/").split("/").pop() ?? "";
  const printable = Array.from(leaf).filter((char) => {
    const code = (char.codePointAt(0) ?? 0);
    return code > 0x1f && code !== 0x7f;
  }).join("");
  return printable.replaceAll(/[<>:"|?*]/gu, "_").slice(0, 255);
}

export function proofMetadataIsValid(name: string, contentType: string): boolean {
  const dot = name.lastIndexOf(".");
  const extension = dot >= 0 ? name.slice(dot).toLowerCase() : "";
  const expected = new Map<string, Array<string>>(Object.entries({
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
    "application/pdf": [".pdf"],
  } satisfies Record<string, Array<string>>));
  return expected.get(contentType)?.includes(extension) ?? false;
}

// ---------------------------------------------------------------- order emails (Resend)

function senderAddress(): string | null {
  const from = process.env["RESEND_FROM_EMAIL"]?.trim();
  return from !== undefined && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(from) ? from : null;
}

export function isOrderEmailDeliveryEnabled(): boolean {
  const key = process.env["RESEND_API_KEY"];
  return process.env["RESEND_EMAIL_NOTIFICATIONS_ENABLED"] === "true"
    && senderAddress() !== null
    && key !== undefined && key !== "";
}

async function sendOrderStatusEmail(order: OrderRow, event: OrderEmailEvent): Promise<void> {
  const from = senderAddress();
  const key = process.env["RESEND_API_KEY"];
  if (!isOrderEmailDeliveryEnabled() || from === null || key === undefined || order.customer_email === null) {
    throw new Error("email_notifications_not_configured");
  }
  const { buildOrderStatusEmail } = await import("./order-status-email.server");
  const payload = buildOrderStatusEmail({
    id: order.id,
    reference: order.reference,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    customerLanguage: order.customer_language === "ar" ? "ar" : "en",
    items: orderLines(order.items),
    requestedTotalDzd: order.requested_total_dzd,
    paymentMethod: order.payment_method,
    updatedAt: new Date(order.updated_at),
  }, event, from);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `celestia-order-${event}-${order.id}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`resend_http_${response.status}`);
  }
}

type OrderUpdate = Tables["customer_orders"]["Update"];
type EmailDelivery = Database["public"]["Enums"]["customer_order_completion_email_status"];

type EmailUpdateValues = { status: EmailDelivery; lastError: string | null; attempts?: number; attemptedAt?: string; sentAt?: string };
function emailUpdate(event: OrderEmailEvent, values: EmailUpdateValues): OrderUpdate {
  const update: OrderUpdate = {};
  if (event === "accepted") {
    update.acceptance_email_status = values.status;
    update.acceptance_email_last_error = values.lastError;
    if (values.attempts !== undefined) { update.acceptance_email_attempts = values.attempts; }
    if (values.attemptedAt !== undefined) { update.acceptance_email_attempted_at = values.attemptedAt; }
    if (values.sentAt !== undefined) { update.acceptance_email_sent_at = values.sentAt; }
  } else {
    update.completion_email_status = values.status;
    update.completion_email_last_error = values.lastError;
    if (values.attempts !== undefined) { update.completion_email_attempts = values.attempts; }
    if (values.attemptedAt !== undefined) { update.completion_email_attempted_at = values.attemptedAt; }
    if (values.sentAt !== undefined) { update.completion_email_sent_at = values.sentAt; }
  }
  return update;
}

export async function processOrderEmail(orderId: string, event: OrderEmailEvent): Promise<void> {
  const { data: current } = await supabaseAdmin.from("customer_orders").select("*").eq("id", orderId).maybeSingle();
  if (current === null) {
    return;
  }
  const reached = event === "completed"
    ? current.status === "completed"
    : current.status === "accepted" || current.status === "processing" || current.status === "completed";
  if (!reached) {
    return;
  }
  const statusColumn = event === "accepted" ? "acceptance_email_status" : "completion_email_status";
  const delivery = event === "accepted" ? current.acceptance_email_status : current.completion_email_status;
  const attempts = event === "accepted" ? current.acceptance_email_attempts : current.completion_email_attempts;
  const attemptedAt = event === "accepted" ? current.acceptance_email_attempted_at : current.completion_email_attempted_at;

  if (current.customer_email === null || !isOrderEmailDeliveryEnabled()) {
    if (delivery === "not_started" || delivery === "not_configured") {
      const next: EmailDelivery = current.customer_email === null ? "skipped" : "not_configured";
      await supabaseAdmin.from("customer_orders")
        .update(emailUpdate(event, { status: next, lastError: null }))
        .eq("id", orderId)
        .eq(statusColumn, delivery);
    }
    return;
  }
  if (delivery === "sent" || delivery === "skipped") {
    return;
  }
  const stale = delivery === "sending" && attemptedAt !== null && new Date(attemptedAt).getTime() < Date.now() - 10 * 60 * 1000;
  if (delivery === "sending" && !stale) {
    return;
  }
  const { data: claimed } = await supabaseAdmin.from("customer_orders")
    .update(emailUpdate(event, { status: "sending", lastError: null, attempts: attempts + 1, attemptedAt: new Date().toISOString() }))
    .eq("id", orderId)
    .eq(statusColumn, delivery)
    .select("*")
    .maybeSingle();
  if (claimed === null) {
    return;
  }
  try {
    await sendOrderStatusEmail(claimed, event);
    await supabaseAdmin.from("customer_orders")
      .update(emailUpdate(event, { status: "sent", lastError: null, sentAt: new Date().toISOString() }))
      .eq("id", orderId).eq(statusColumn, "sending");
  } catch (error) {
    const parsedError = z.object({ message: z.string() }).safeParse(error);
    const message = parsedError.success ? parsedError.data.message.slice(0, 500) : "email_delivery_failed";
    await supabaseAdmin.from("customer_orders")
      .update(emailUpdate(event, { status: "failed", lastError: message }))
      .eq("id", orderId).eq(statusColumn, "sending");
  }
}

// ---------------------------------------------------------------- admin web push

function encryptionKey(secret: string): Buffer {
  return createHmac("sha256", secret).update("celestia-admin-web-push-storage-v1").digest();
}

export function encryptPushData(plaintext: string, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(secret), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}

export function decryptPushData(value: string, secret: string): string {
  const [ivPart, tagPart, cipherPart] = value.split(".");
  if (ivPart === undefined || tagPart === undefined || cipherPart === undefined) {
    throw new Error("invalid_encrypted_push_data");
  }
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(secret), Buffer.from(ivPart, "base64url"));
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(cipherPart, "base64url")), decipher.final()]).toString("utf8");
}

const pushSubscriptionSchema = z.object({ endpoint: z.url(), keys: z.object({ p256dh: z.string(), auth: z.string() }) });

function requireSecret(): string {
  const secret = sessionSecret();
  if (secret === null) {
    throw new Error("push_secret_unavailable");
  }
  return secret;
}

export function endpointHash(endpoint: string): string {
  return createHash("sha256").update(endpoint).digest("hex");
}

async function getVapidKeys(): Promise<{ publicKey: string; privateKey: string }> {
  const secret = requireSecret();
  const { data: stored } = await supabaseAdmin.from("admin_push_vapid_settings").select("*").eq("singleton_id", 1).maybeSingle();
  if (stored !== null) {
    return { publicKey: stored.public_key, privateKey: decryptPushData(stored.encrypted_private_key, secret) };
  }
  const webPush = await import("web-push");
  const keys = webPush.default.generateVAPIDKeys();
  await supabaseAdmin.from("admin_push_vapid_settings").upsert({
    singleton_id: 1,
    public_key: keys.publicKey,
    encrypted_private_key: encryptPushData(keys.privateKey, secret),
  }, { onConflict: "singleton_id", ignoreDuplicates: true });
  const { data: persisted } = await supabaseAdmin.from("admin_push_vapid_settings").select("*").eq("singleton_id", 1).maybeSingle();
  if (persisted === null) {
    throw new Error("push_configuration_unavailable");
  }
  return { publicKey: persisted.public_key, privateKey: decryptPushData(persisted.encrypted_private_key, secret) };
}

export async function getAdminPushSettings(adminUserId: string): Promise<{ publicKey: string; subscriptionCount: number }> {
  const { publicKey } = await getVapidKeys();
  const { count } = await supabaseAdmin.from("admin_push_subscriptions")
    .select("id", { count: "exact", head: true })
    .eq("admin_user_id", adminUserId);
  return { publicKey, subscriptionCount: count ?? 0 };
}

export async function getAdminPushSubscriptionStatus(adminUserId: string, endpoint: string): Promise<boolean> {
  const { data } = await supabaseAdmin.from("admin_push_subscriptions").select("id")
    .eq("admin_user_id", adminUserId).eq("endpoint_hash", endpointHash(endpoint)).maybeSingle();
  return data !== null;
}

export async function saveAdminPushSubscription(adminUserId: string, subscription: PushSubscription, userAgent: string | null): Promise<void> {
  const secret = requireSecret();
  const endpoint = subscription.endpoint;
  const { error } = await supabaseAdmin.from("admin_push_subscriptions").upsert({
    admin_user_id: adminUserId,
    endpoint_hash: endpointHash(endpoint),
    encrypted_subscription: encryptPushData(JSON.stringify(subscription), secret),
    user_agent: userAgent !== null && userAgent !== "" ? userAgent.slice(0, 512) : null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "endpoint_hash" });
  if (error !== null) {
    throw new Error("push_subscription_unavailable");
  }
}

export async function deleteAdminPushSubscription(adminUserId: string, endpoint: string): Promise<void> {
  await supabaseAdmin.from("admin_push_subscriptions").delete()
    .eq("admin_user_id", adminUserId).eq("endpoint_hash", endpointHash(endpoint));
}

type PushPayload = { title: string; body: string; tag: string; url: string; orderReference?: string };

export type PushDeliveryResult = { pushServiceAccepted: number; removedExpired: number; failed: number };

async function sendToAdmins(adminUserIds: Array<string>, payload: PushPayload): Promise<PushDeliveryResult> {
  const empty: PushDeliveryResult = { pushServiceAccepted: 0, removedExpired: 0, failed: 0 };
  if (adminUserIds.length === 0) {
    return empty;
  }
  const { data: rows } = await supabaseAdmin.from("admin_push_subscriptions").select("*").in("admin_user_id", adminUserIds);
  if (rows === null || rows.length === 0) {
    return empty;
  }
  const keys = await getVapidKeys();
  const secret = requireSecret();
  const webPush = (await import("web-push")).default;
  const options: RequestOptions = {
    vapidDetails: { subject: `mailto:${STORE_CONTACT_EMAIL}`, publicKey: keys.publicKey, privateKey: keys.privateKey },
    TTL: 60,
    urgency: "high",
    timeout: 5000,
  };
  // A sequential promise reduction keeps outbound requests below the platform limit.
  return rows.reduce(async (previous, row) => {
    const result = await previous;
    try {
      const subscription = pushSubscriptionSchema.parse(JSON.parse(decryptPushData(row.encrypted_subscription, secret)));
      await webPush.sendNotification(subscription, new URLSearchParams({ title: payload.title, body: payload.body, tag: payload.tag, url: payload.url }).toString(), options);
      await supabaseAdmin.from("admin_push_subscriptions").update({ last_sent_at: new Date().toISOString() }).eq("id", row.id);
      result.pushServiceAccepted += 1;
    } catch (error) {
      const parsedError = z.object({ statusCode: z.number() }).safeParse(error);
      const statusCode = parsedError.success ? parsedError.data.statusCode : null;
      if (statusCode === 404 || statusCode === 410) {
        await supabaseAdmin.from("admin_push_subscriptions").delete().eq("id", row.id);
        result.removedExpired += 1;
      } else {
        result.failed += 1;
      }
    }
    return result;
  }, Promise.resolve(empty));
}

export function sendAdminTestPush(adminUserId: string): Promise<PushDeliveryResult> {
  return sendToAdmins([adminUserId], {
    title: "Celestia · Test notification",
    body: "Admin push notifications are connected · إشعارات المسؤول متصلة",
    tag: "celestia-admin-push-test",
    url: "/admin",
  });
}

export async function sendAdminNewOrderPush(order: { id: string; reference: string; customerName: string; items: Array<OrderLine> }): Promise<PushDeliveryResult> {
  const { data: admins } = await supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin");
  const adminUserIds = (admins ?? []).map((row) => row.user_id);
  const products = order.items.map((item) => `${item.gameName} · ${item.itemLabel} × ${item.quantity}`).join(" | ");
  return sendToAdmins(adminUserIds, {
    title: "Celestia · New order / طلب جديد",
    body: `${order.reference} · ${order.customerName}${products === "" ? "" : ` · ${products}`}`,
    tag: `celestia-order-${order.id}`,
    url: `/admin/orders?search=${encodeURIComponent(order.reference)}`,
    orderReference: order.reference,
  });
}
