import { customAlphabet } from "nanoid";

const generateRandomPart = customAlphabet(
  "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
  8,
);

export function generateBookingCode(): string {
  return `MJA-${generateRandomPart()}`;
}
