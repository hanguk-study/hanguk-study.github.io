import { readdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const audioDir = resolve(import.meta.dirname, "public/korean-audio");
const audioFiles = () => readdirSync(audioDir).filter((name) => name.endsWith(".mp3")).sort();

/** Emits audio-list.json and a versioned service worker that precaches the app shell. */
function offlineApp(): Plugin {
  return {
    name: "offline-app",
    configureServer(server) {
      server.middlewares.use("/audio-list.json", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(audioFiles()));
      });
    },
    generateBundle(_options, bundle) {
      const shell = ["./", "index.html", "pronunciation.html", "manifest.webmanifest", "hangul.svg", "favicon.svg",
        "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "audio-list.json",
        ...Object.keys(bundle).filter((name) => !name.endsWith(".html"))];
      const template = readFileSync(resolve(import.meta.dirname, "src/sw.js"), "utf8");
      const version = createHash("sha256").update(template).update(shell.join("|")).update(JSON.stringify(audioFiles())).digest("hex").slice(0, 12);
      this.emitFile({ type: "asset", fileName: "audio-list.json", source: JSON.stringify(audioFiles()) });
      this.emitFile({ type: "asset", fileName: "sw.js", source: template.replace("__VERSION__", version).replace("__SHELL__", JSON.stringify(shell)) });
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), offlineApp()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        pronunciation: resolve(import.meta.dirname, "pronunciation.html"),
      },
    },
  },
});
