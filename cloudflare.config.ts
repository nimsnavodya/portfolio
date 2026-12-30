import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  accountId: "2fa4fd81e1e46d70429280e593f1b921",
  worker: defineWorker({
    name: "nimsara-portfolio",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-30",
    domains: ["nimsaraweerasinghe.me", "www.nimsaraweerasinghe.me"],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: [
        "/*",
        "!/_next/static/*",
        "!/*/_next/static/*",
        "!/images/*",
        "!/resumes/*",
        "!/square-to-wheel.html",
      ],
    },
    env: {
      ASSETS: bindings.assets(),
    },
  }),
});
