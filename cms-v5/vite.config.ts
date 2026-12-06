import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const rootDir = import.meta.dirname;
const cmsBasePath = process.env.CMS_BASE_PATH || "/admin-demo/";
const cmsOutDir = process.env.CMS_OUT_DIR || "../dist/admin-demo";

export default defineConfig({
    base: cmsBasePath.endsWith("/") ? cmsBasePath : `${cmsBasePath}/`,
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: [
            { find: "@/components/application", replacement: path.resolve(rootDir, "src/components/uui/application") },
            { find: "@/components/base", replacement: path.resolve(rootDir, "src/components/uui/base") },
            { find: "@/components/foundations", replacement: path.resolve(rootDir, "src/components/uui/foundations") },
            { find: "@/components/shared-assets", replacement: path.resolve(rootDir, "src/components/uui/shared-assets") },
            { find: "@/hooks", replacement: path.resolve(rootDir, "src/hooks") },
            { find: "@/utils", replacement: path.resolve(rootDir, "src/utils") },
            { find: "@", replacement: path.resolve(rootDir, "src") },
            { find: "motion/react", replacement: path.resolve(rootDir, "src/components/uui/_adapters/motion-react.tsx") },
        ],
    },
    build: {
        outDir: cmsOutDir,
        emptyOutDir: true,
        target: "esnext",
        chunkSizeWarningLimit: 900,
        sourcemap: false,
        minify: true,
    },
});
