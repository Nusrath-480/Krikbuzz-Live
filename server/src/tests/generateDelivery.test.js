import { describe, it, expect } from "vitest";
import generateDelivery from "../simulator/generateDelivery.js";

describe("Delivery generator", () => {
  it("generates valid cricket deliveries", () => {
    for (let i = 0; i < 1000; i++) {
      const delivery = generateDelivery();

      expect(delivery.runs).toBeGreaterThanOrEqual(0);

      if (
        delivery.event === "wide" ||
        delivery.event === "no-ball"
      ) {
        expect(delivery.isLegal).toBe(false);
        expect(delivery.extraRuns).toBe(1);
      } else {
        expect(delivery.isLegal).toBe(true);
      }

      if (delivery.isWicket) {
        expect(delivery.runs).toBe(0);
      }
    }
  });
});