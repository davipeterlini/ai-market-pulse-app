import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";
import { readFileSync } from "fs";

const packageJson = JSON.parse(readFileSync("./package.json", "utf-8"));

export default defineConfig(({ mode }) => {
  return {
    server: {
      port: 3000,
      host: "0.0.0.0",
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom"],
            ui: ["lucide-react", "recharts"],
          },
        },
      },
      sourcemap: true,
    },
    plugins: [
      react(),
      VitePWA({
        registerType: "autoUpdate",
        manifest: {
          name: "AI Market Pulse",
          short_name: "AI Market Pulse",
          description: "Real-time AI industry intelligence dashboard",
          theme_color: "#0f172a",
          background_color: "#0f172a",
          display: "standalone",
          scope: "/",
          start_url: "/",
        },
      }),
    ],
    define: {
      "import.meta.env.APP_VERSION": JSON.stringify(packageJson.version),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});