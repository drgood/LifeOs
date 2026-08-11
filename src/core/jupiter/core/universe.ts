import { Hosting, Universe } from "@jupiter/webapi-client";

const LIFEOS_UNIVERSE = "lifeos";
const DEV_UNIVERSE = "dev";

export function isLifeosUniverse(universe: Universe): boolean {
  return universe === LIFEOS_UNIVERSE;
}

export function isDevUniverse(universe: Universe): boolean {
  return universe === DEV_UNIVERSE;
}

export function getHosting(universe: Universe): Hosting {
  if (isLifeosUniverse(universe)) {
    return Hosting.HOSTED_GLOBAL;
  }
  if (isDevUniverse(universe)) {
    return Hosting.LOCAL;
  }
  return Hosting.SELF_HOSTED;
}
