import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      layout: path.resolve(__dirname, "./src/layout"),
      shared: path.resolve(__dirname, "./src/shared"),
      pages: path.resolve(__dirname, "./src/pages"),
      routes: path.resolve(__dirname, "./src/routes"),
      store: path.resolve(__dirname, "./src/store"),
      assets: path.resolve(__dirname, "./src/assets"),
      resources: path.resolve(__dirname, "./src/resources"),
    },
  },
  plugins: [react()],
  server: {
    https: {
      key: fs.readFileSync(path.resolve(__dirname, "certificates/key.pem")),
      cert: fs.readFileSync(path.resolve(__dirname, "certificates/cert.pem")),
    },
  },
});
