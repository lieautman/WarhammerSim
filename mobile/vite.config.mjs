import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const mobileRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: mobileRoot,
  plugins: [react()],
  base:
    process.env.NODE_ENV === "production"
      ? "/WarhammerSim/mobile/"
      : "/",
  publicDir: resolve(mobileRoot, "../web/public"),
  build: {
    outDir: resolve(mobileRoot, "../build/mobile"),
    emptyOutDir: true
  }
});
