import type { z } from "zod";
import type { CreateCustomerOrderBody } from "@/lib/api-zod/generated/api";

const MAX_DZD = 2_147_483_647;
export const SECRET_LIKE_INPUT = /password|passcode|mot de passe|otp|one[- ]?time|verification code|login code|token|كلمة (?:ال)?(?:مرور|سر)|رمز التحقق|رمز الدخول/iu;

/* Orders and statuses may move freely between every status (administrator decision). */
export function canTransitionOrderStatus(current: string, next: string): boolean {
  const statuses = new Set(["pending", "accepted", "rejected", "processing", "completed"]);
  return statuses.has(current) && statuses.has(next);
}

export function inputHasConsistentEstimate(input: z.infer<typeof CreateCustomerOrderBody>): boolean {
  let knownSubtotal = 0;
  let unpricedCount = 0;

  for (const item of input.items) {
    if (!/^[a-z0-9-]+$/iu.test(item.gameSlug)) {return false;}
    if (SECRET_LIKE_INPUT.test(item.playerId)) {return false;}
    if (item.unitDzd === null) {
      if (item.lineTotalDzd !== null) {return false;}
      unpricedCount += 1;
      continue;
    }
    const expectedLineTotal = item.unitDzd * item.quantity;
    if (!Number.isSafeInteger(expectedLineTotal) || item.lineTotalDzd !== expectedLineTotal) {return false;}
    knownSubtotal += expectedLineTotal;
    if (knownSubtotal > MAX_DZD) {return false;}
  }

  return knownSubtotal === input.knownSubtotalDzd
    && unpricedCount === input.unpricedCount
    && (unpricedCount > 0
      ? input.requestedTotalDzd === null
      : input.requestedTotalDzd === knownSubtotal);
}

