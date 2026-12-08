import { defineConfig } from "vitest/config";
import path from "node:path";

const coreRoot = path.resolve(__dirname, "../core/jupiter/core");
const webapiClient = path.resolve(__dirname, "../../gen/ts/webapi-client");

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["app/**/*.test.{ts,tsx}", "tests/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: [
      { find: "#/core", replacement: coreRoot },
      { find: "@jupiter/core", replacement: coreRoot },
      { find: "@jupiter/webapi-client", replacement: webapiClient },
    ],
  },
});