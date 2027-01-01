import { defineConfig } from "vite";

export default defineConfig({
  build: {
    outDir: "assets",
    emptyOutDir: false,
    lib: {
      entry: "src/main.js",
      name: "HumankindaGameplay",
      formats: ["es"],
      fileName: () => "humankinda.js",
    },
    minify: true,
    sourcemap: false,
  },
});
