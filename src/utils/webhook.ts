// utils/webhook.ts
import { Decimal } from "@prisma/client/runtime/client";
import { logger } from "../config/logger";

type BookingWebhookPayload = {
  bookingCode: string;
  customerName: string;
  licensePlate: string;
  serviceName: string;
  totalHarga: Decimal;
  bookingDate: Date;
  bookingTime: string;
  waNumber: string | null;
  paymentMethod: string;
  receiptUrl: string;
};

type StatusUpdatePayload = {
  bookingCode: string;
  customerName: string;
  waNumber: string | null;
  bookingStatus: string;
  serviceName: string;
  bookingDate: Date;
  bookingTime: string;
};

export async function notifyBookingCreated(
  payload: BookingWebhookPayload,
): Promise<void> {
  const webhookUrl = process.env.N8N_BOOKING_WEBHOOK_URL;

  if (!webhookUrl) {
    return; // integrasi belum aktif, diamkan tanpa error
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    logger.warn(
      { status: response.status, bookingCode: payload.bookingCode },
      "n8n webhook returned non-OK status",
    );
  }
}

export async function notifyBookingStatusUpdated(
  payload: StatusUpdatePayload,
): Promise<void> {
  const webhookUrl = process.env.N8N_STATUS_WEBHOOK_URL;

  if (!webhookUrl) {
    return; // integrasi belum aktif, diamkan tanpa error
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    logger.warn(
      { status: response.status, bookingCode: payload.bookingCode },
      "n8n status webhook returned non-OK status",
    );
  }
}
