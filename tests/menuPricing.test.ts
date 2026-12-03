import { describe, expect, it } from "vitest";
import { priceMenuItem } from "../src/menuPricing";

describe("menu pricing", () => {
  it("includes labor and rounds the suggested menu price", () => {
    const result = priceMenuItem({ name: "Bowl ejecutivo", ingredientCost: 9000, prepMinutes: 20, targetMargin: 0.65 });
    expect(result.laborCost).toBe(2400);
    expect(result.suggestedPrice).toBe(33000);
  });
});