import { useQuery } from "@tanstack/react-query";
import type { UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import type { z } from "zod";
import type { ApiError } from "./transport";
import { apiRequest } from "./transport";
import type { CustomerOrderInput, PaymentProofUploadRequest, OrderPaymentMethodValue, OrderPaymentMethodUpdate, CustomerOrderStatusUpdate, GetAdminOrdersParams } from "./generated/api.schemas";
import { GetCustomerOrderStatusResponse, CreateCustomerOrderResponse, RequestCustomerOrderProofUploadResponse, CompleteCustomerOrderProofUploadResponse, GetOrderPaymentMethodsResponse, GetAdminOrderPaymentMethodsResponse, UpdateAdminOrderPaymentMethodResponse, GetAdminOrderNotificationsResponse, MarkAdminOrderNotificationReadResponse, GetAdminOrdersResponse, GetAdminOrderSummaryResponse, UpdateAdminOrderStatusResponse, GetAdminOrderEmailSettingsResponse } from "@/lib/api-zod/generated/api";
export type { CustomerOrderStatusValue, OrderPaymentMethodValue, CustomerOrderInput } from "./generated/api.schemas";
type QuerySettings<T> = { query?: Partial<UseQueryOptions<T, ApiError>>; request?: RequestInit };

export function getCustomerOrderStatus(reference: string, options: RequestInit = {}): Promise<z.output<typeof GetCustomerOrderStatusResponse>> {
  return apiRequest(`/api/orders/${reference}/status`, GetCustomerOrderStatusResponse, options);
}

export function useGetCustomerOrderStatus(reference: string, options: QuerySettings<z.output<typeof GetCustomerOrderStatusResponse>> = {}): UseQueryResult<z.output<typeof GetCustomerOrderStatusResponse>, ApiError> {
  return useQuery({ ...options.query, queryKey: [`/api/orders/${reference}/status`], queryFn: () => getCustomerOrderStatus(reference, options.request) });
}

export function createCustomerOrder(input: CustomerOrderInput, options: RequestInit = {}): Promise<z.output<typeof CreateCustomerOrderResponse>> {
  return apiRequest("/api/orders", CreateCustomerOrderResponse, { ...options, method: "POST", body: JSON.stringify(input) });
}

export function requestCustomerOrderProofUpload(reference: string, input: PaymentProofUploadRequest, options: RequestInit = {}): Promise<z.output<typeof RequestCustomerOrderProofUploadResponse>> {
  return apiRequest(`/api/orders/${reference}/payment-proof/upload-url`, RequestCustomerOrderProofUploadResponse, { ...options, method: "POST", body: JSON.stringify(input) });
}

export function completeCustomerOrderProofUpload(reference: string, options: RequestInit = {}): Promise<z.output<typeof CompleteCustomerOrderProofUploadResponse>> {
  return apiRequest(`/api/orders/${reference}/payment-proof/complete`, CompleteCustomerOrderProofUploadResponse, { ...options, method: "POST" });
}

export function getOrderPaymentMethods(options: RequestInit = {}): Promise<z.output<typeof GetOrderPaymentMethodsResponse>> {
  return apiRequest("/api/order-payment-methods", GetOrderPaymentMethodsResponse, options);
}

export function useGetOrderPaymentMethods(options: QuerySettings<z.output<typeof GetOrderPaymentMethodsResponse>> = {}): UseQueryResult<z.output<typeof GetOrderPaymentMethodsResponse>, ApiError> {
  return useQuery({ ...options.query, queryKey: ["/api/order-payment-methods"], queryFn: () => getOrderPaymentMethods(options.request) });
}

export function getAdminOrderPaymentMethods(options: RequestInit = {}): Promise<z.output<typeof GetAdminOrderPaymentMethodsResponse>> {
  return apiRequest("/api/admin/order-payment-methods", GetAdminOrderPaymentMethodsResponse, options);
}

export function useGetAdminOrderPaymentMethods(options: QuerySettings<z.output<typeof GetAdminOrderPaymentMethodsResponse>> = {}): UseQueryResult<z.output<typeof GetAdminOrderPaymentMethodsResponse>, ApiError> {
  return useQuery({ ...options.query, queryKey: ["/api/admin/order-payment-methods"], queryFn: () => getAdminOrderPaymentMethods(options.request) });
}

export function updateAdminOrderPaymentMethod(method: OrderPaymentMethodValue, input: OrderPaymentMethodUpdate, options: RequestInit = {}): Promise<z.output<typeof UpdateAdminOrderPaymentMethodResponse>> {
  return apiRequest(`/api/admin/order-payment-methods/${method}`, UpdateAdminOrderPaymentMethodResponse, { ...options, method: "PUT", body: JSON.stringify(input) });
}

export function getAdminOrderNotifications(options: RequestInit = {}): Promise<z.output<typeof GetAdminOrderNotificationsResponse>> {
  return apiRequest("/api/admin/order-notifications", GetAdminOrderNotificationsResponse, options);
}

export function useGetAdminOrderNotifications(options: QuerySettings<z.output<typeof GetAdminOrderNotificationsResponse>> = {}): UseQueryResult<z.output<typeof GetAdminOrderNotificationsResponse>, ApiError> {
  return useQuery({ ...options.query, queryKey: ["/api/admin/order-notifications"], queryFn: () => getAdminOrderNotifications(options.request) });
}

export function markAdminOrderNotificationRead(id: string, options: RequestInit = {}): Promise<z.output<typeof MarkAdminOrderNotificationReadResponse>> {
  return apiRequest(`/api/admin/order-notifications/${id}/read`, MarkAdminOrderNotificationReadResponse, { ...options, method: "PATCH" });
}

export function getAdminOrderSummary(options: RequestInit = {}): Promise<z.output<typeof GetAdminOrderSummaryResponse>> {
  return apiRequest("/api/admin/orders/summary", GetAdminOrderSummaryResponse, options);
}

export function useGetAdminOrderSummary(options: QuerySettings<z.output<typeof GetAdminOrderSummaryResponse>> = {}): UseQueryResult<z.output<typeof GetAdminOrderSummaryResponse>, ApiError> {
  return useQuery({ ...options.query, queryKey: ["/api/admin/orders/summary"], queryFn: () => getAdminOrderSummary(options.request) });
}

export function updateAdminOrderStatus(id: string, input: CustomerOrderStatusUpdate, options: RequestInit = {}): Promise<z.output<typeof UpdateAdminOrderStatusResponse>> {
  return apiRequest(`/api/admin/orders/${id}`, UpdateAdminOrderStatusResponse, { ...options, method: "PATCH", body: JSON.stringify(input) });
}

export function getAdminOrderEmailSettings(options: RequestInit = {}): Promise<z.output<typeof GetAdminOrderEmailSettingsResponse>> {
  return apiRequest("/api/admin/order-email-settings", GetAdminOrderEmailSettingsResponse, options);
}

export function useGetAdminOrderEmailSettings(options: QuerySettings<z.output<typeof GetAdminOrderEmailSettingsResponse>> = {}): UseQueryResult<z.output<typeof GetAdminOrderEmailSettingsResponse>, ApiError> {
  return useQuery({ ...options.query, queryKey: ["/api/admin/order-email-settings"], queryFn: () => getAdminOrderEmailSettings(options.request) });
}

export function useGetAdminOrders(params: GetAdminOrdersParams = {}, options: QuerySettings<z.output<typeof GetAdminOrdersResponse>> = {}): UseQueryResult<z.output<typeof GetAdminOrdersResponse>, ApiError> {
  const query = new URLSearchParams();
  if (params.page !== undefined) { query.set("page", String(params.page)); }
  if (params.status !== undefined) { query.set("status", params.status); }
  if (params.search !== undefined) { query.set("search", params.search); }
  return useQuery({
    ...options.query,
    queryKey: ["/api/admin/orders", params],
    queryFn: () => apiRequest(`/api/admin/orders?${query}`, GetAdminOrdersResponse, options.request),
  });
}
