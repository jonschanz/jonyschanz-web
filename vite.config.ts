import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query"],
  },
  build: {
    target: "es2020",
    cssCodeSplit: true,
    minify: "esbuild",
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor crítico (carga al inicio): React + Router
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          // Radix Dialog: solo se usa cuando se abre un modal (lazy)
          "radix-dialog": ["@radix-ui/react-dialog"],
          // Radix tooltip + accordion: lazy desde App / FAQ
          "radix-ui": ["@radix-ui/react-tooltip", "@radix-ui/react-accordion"],
          // Iconos: usados en muchas secciones, separar para cache
          "icons": ["lucide-react"],
          // React Query: usado por providers, no crítico
          "react-query": ["@tanstack/react-query"],
        },
      },
    },
  },
}));
