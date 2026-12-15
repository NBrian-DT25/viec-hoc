import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    // Unit test ở lib/, test giao diện ở components/. E2E nằm ở e2e/ do Playwright chạy.
    include: ["lib/**/*.test.ts", "components/**/*.test.tsx"],
  },
});
