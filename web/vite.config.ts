import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL(".", import.meta.url))
export default defineConfig({
  root,
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "framework", test: /node_modules/ },
            {
              name: "curriculum",
              test: /src[\\/]content[\\/](analysis|linear|sorting|trees|design|graphs|complexity|drills|variants|unit|network)\.ts$/,
            },
          ],
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    fs: {
      strict: true,
      allow: [root],
      deny: [".env", ".env.*", "**/.git/**", "**/Cmpt 307/**", "**/*.{pem,crt,pdf}"],
    },
  },
  preview: { host: "127.0.0.1", strictPort: true },
})
