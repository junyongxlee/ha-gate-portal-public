import { defineConfig } from "vite";

export default defineConfig({
  server: {
    proxy: {
      "/api/gate_portal": {
        target: "http://localhost:8123",
        changeOrigin: true,
      },
    },
  },
});
