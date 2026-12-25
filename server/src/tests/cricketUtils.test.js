import { describe, it, expect } from "vitest";

import {
  formatOvers,
  calculateRunRate,
  getRunsBucket,
  calculatePredictionPoints,
} from "../utils/cricketUtils.js";

describe("Cricket scoring utilities", () => {
  it("formats overs correctly", () => {
    expect(formatOvers(0)).toBe("0.0");
    expect(formatOvers(5)).toBe("0.5");
    expect(formatOvers(6)).toBe("1.0");
    expect(formatOvers(32)).toBe("5.2");
  });

  it("calculates run rate correctly", () => {
    expect(calculateRunRate(0, 0)).toBe(0);
    expect(calculateRunRate(45, 32)).toBe(8.44);
    expect(calculateRunRate(60, 36)).toBe(10);
  });

  it("assigns prediction buckets correctly", () => {
    expect(getRunsBucket(0)).toBe("0-5");
    expect(getRunsBucket(5)).toBe("0-5");
    expect(getRunsBucket(6)).toBe("6-10");
    expect(getRunsBucket(10)).toBe("6-10");
    expect(getRunsBucket(11)).toBe("11+");
  });

  it("awards 10 points for correct predictions", () => {
    expect(
      calculatePredictionPoints("6-10", "6-10")
    ).toBe(10);
  });

  it("awards 3 points for adjacent buckets", () => {
    expect(
      calculatePredictionPoints("0-5", "6-10")
    ).toBe(3);
  });

  it("awards 0 points for incorrect distant buckets", () => {
    expect(
      calculatePredictionPoints("0-5", "11+")
    ).toBe(0);
  });
});