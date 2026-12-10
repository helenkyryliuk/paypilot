import api from "./axiosInstance";
import type { PaymentLink } from "../shared/types.ts";

export interface CreatePaymentLinkRequest {
  productName: string;
  description?: string;
  amount: number;
  currency: string;
  downloadUrl?: string;
}

export interface UpdatePaymentLinkStatusRequest {
  isActive: boolean;
}

export async function createPaymentLink(
  paymentLink: CreatePaymentLinkRequest,
): Promise<PaymentLink> {
  const response = await api.post<PaymentLink>("/payment-links", paymentLink);

  return response.data;
}

export async function getPaymentLinks(): Promise<PaymentLink[]> {
  const response = await api.get<PaymentLink[]>("/payment-links");

  return response.data;
}

export async function getPaymentLinkBySlug(slug: string): Promise<PaymentLink> {
  const response = await api.get<PaymentLink>(
    `/payment-links/${encodeURIComponent(slug)}`,
  );

  return response.data;
}

export async function updatePaymentLinkStatus(
  id: string,
  isActive: boolean,
): Promise<PaymentLink> {
  const response = await api.patch<PaymentLink>(`/payment-links/${id}/status`, {
    isActive,
  });

  return response.data;
}

export async function deletePaymentLink(id: string): Promise<void> {
  await api.delete(`/payment-links/${id}`);
}
