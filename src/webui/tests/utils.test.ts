import { describe, it, expect } from "vitest";

import { measureText, getPublicName } from "#/core/utils";

describe("measureText", () => {
  it("returns 0 for empty string", () => {
    expect(measureText("", 16)).toBe(0);
  });

  it("scales with font size", () => {
    const small = measureText("abc", 10);
    const large = measureText("abc", 20);
    expect(large).toBeCloseTo(small * 2, 5);
  });

  it("is positive for non-empty text", () => {
    expect(measureText("Hello", 16)).toBeGreaterThan(0);
  });
});

describe("getPublicName", () => {
  it("returns publicName for hosted global (lifeos universe)", () => {
    expect(
      getPublicName({ publicName: "LifeOS", universe: "lifeos", instance: "dev" }),
    ).toBe("LifeOS");
  });

  it("appends instance for self-hosted (unknown universe)", () => {
    expect(
      getPublicName({ publicName: "LifeOS", universe: "selfhosted", instance: "prod" }),
    ).toBe("LifeOS - prod");
  });

  it("returns publicName for dev universe", () => {
    expect(
      getPublicName({ publicName: "LifeOS", universe: "dev", instance: "dev" }),
    ).toBe("LifeOS");
  });
});