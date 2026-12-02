import { describe, expect, it } from "vitest";
import { CreateCustomerOrderBody } from "@/lib/api-zod/generated/api";
import { canTransitionOrderStatus, inputHasConsistentEstimate } from "@/lib/order-rules";
import { clampQty, removeCartLines } from "@/lib/cart";
import { isPlayerIdValid } from "@/lib/player-id-validation";

function unpricedOrder(): ReturnType<typeof CreateCustomerOrderBody.parse> {
  return CreateCustomerOrderBody.parse({
    customerName: "Test account", customerPhone: "", customerEmail: null, customerLanguage: "en",
    items: [{ gameSlug: "genshin-impact", gameName: "Genshin Impact", itemLabel: "60 Genesis Crystals", quantity: 1,
      playerId: "812345678", server: "Asia", platform: null, unitDzd: null, lineTotalDzd: null }],
    knownSubtotalDzd: 0, requestedTotalDzd: null, unpricedCount: 1,
    paymentMethod: "baridimob", paymentTime: "12:30", note: "", website: "",
  });
}

describe("Preserved Celestia rules", () => {
  it("allows completed and rejected orders to reopen as pending", () => {
    expect(canTransitionOrderStatus("completed", "pending")).toBe(true);
    expect(canTransitionOrderStatus("rejected", "pending")).toBe(true);
    expect(canTransitionOrderStatus("pending", "unknown")).toBe(false);
  });
  it("keeps an unpriced estimate unknown rather than making it free", () => {
    const order = unpricedOrder();
    expect(inputHasConsistentEstimate(order)).toBe(true);
    order.requestedTotalDzd = 0;
    expect(inputHasConsistentEstimate(order)).toBe(false);
  });
  it("checks priced quantities and concrete totals", () => {
    const order = unpricedOrder();
    const line = order.items[0];
    if (line === undefined) { throw new Error("Missing test line"); }
    line.quantity = 2; line.unitDzd = 100; line.lineTotalDzd = 200;
    order.knownSubtotalDzd = 200; order.requestedTotalDzd = 200; order.unpricedCount = 0;
    expect(inputHasConsistentEstimate(order)).toBe(true);
    line.lineTotalDzd = 100;
    expect(inputHasConsistentEstimate(order)).toBe(false);
  });
  it("keeps phone optional and accepts only a valid payment time", () => {
    expect(unpricedOrder().customerPhone).toBe("");
    expect(CreateCustomerOrderBody.safeParse({ ...unpricedOrder(), paymentTime: "24:00" }).success).toBe(false);
  });
  it("preserves the cart quantity ceiling of ten", () => {
    expect(clampQty(11)).toBe(10);
    expect(clampQty(0)).toBe(1);
  });
  it("removes only the submitted cart lines", () => {
    const lines = [{ game: "genshin-impact", pkg: "60", qty: 1 }, { game: "roblox", pkg: "80", qty: 2 }];
    expect(removeCartLines(lines, ["genshin-impact::60"])).toEqual([{ game: "roblox", pkg: "80", qty: 2 }]);
  });
  it("validates Genshin UID digits without inventing a length limit", () => {
    expect(isPlayerIdValid("genshin-impact", "812345678")).toBe(true);
    expect(isPlayerIdValid("genshin-impact", "123")).toBe(true);
    expect(isPlayerIdValid("genshin-impact", "player-name")).toBe(false);
  });
});
