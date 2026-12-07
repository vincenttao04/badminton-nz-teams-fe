import { defineConfig } from "vitest/config";

// Unit tests for the plain helpers in src/lib.
// Run in Node, nothing renders, and use the same "@/" paths as the app.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ["tests/**/*.test.ts"] },
});
