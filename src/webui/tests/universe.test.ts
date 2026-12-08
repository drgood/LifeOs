import { describe, it, expect } from "vitest";

import { isLifeosUniverse, isDevUniverse, getHosting } from "#/core/universe";
import { Hosting } from "@jupiter/webapi-client";

describe("universe helpers", () => {
  it("detects lifeos universe", () => {
    expect(isLifeosUniverse("lifeos")).toBe(true);
    expect(isLifeosUniverse("dev")).toBe(false);
  });

  it("detects dev universe", () => {
    expect(isDevUniverse("dev")).toBe(true);
    expect(isDevUniverse("lifeos")).toBe(false);
  });

  it("maps universe to hosting", () => {
    expect(getHosting("lifeos")).toBe(Hosting.HOSTED_GLOBAL);
    expect(getHosting("dev")).toBe(Hosting.LOCAL);
    expect(getHosting("selfhosted")).toBe(Hosting.SELF_HOSTED);
  });
});