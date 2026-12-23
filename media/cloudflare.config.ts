import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    compatibilityDate: "2026-12-22",
    entrypoint: "./worker.ts",
    env: {
      VAN_PHOTOS: bindings.r2({ name: "van-life-photos" }),
    },
    name: "van-life-media",
    observability: {
      enabled: true,
      traces: { enabled: true },
    },
  },
});
