import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "personal-website",
    compatibilityDate: "2026-12-29",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./dist/worker.mjs",
    domains: ["blog.lumivale.cv"],
    env: {
      ASSETS: bindings.assets(),
    },
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
      runWorkerFirst: ["/api/*"],
    },
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        invocationLogs: true,
      },
      traces: {
        enabled: true,
      },
    },
  },
});
