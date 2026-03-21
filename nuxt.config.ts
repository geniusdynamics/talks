// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: ["@nuxt/fonts", "@nuxt/icon", "@nuxt/scripts", "shadcn-nuxt"],
  css: ["./app/assets/css/tailwind.css"],
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: {
    families: [
      { name: "Space Grotesk", provider: "google", weights: [400, 500, 600, 700] },
      { name: "JetBrains Mono", provider: "google", weights: [400, 500, 700] },
      { name: "Inter", provider: "google", weights: [300, 400, 500, 600] },
    ],
  },
  app: {
    head: {
      title: "Talks — GeniusDynamics",
      meta: [
        { name: "description", content: "Conference talks and developer presentations by GeniusDynamics" },
      ],
    },
  },
  shadcn: {
    /**
     * Prefix for all the imported component.
     */
    prefix: "",
    /**
     * Directory that the component lives in.
     * Will respect the Nuxt aliases.
     * @link https://nuxt.com/docs/api/nuxt-config#alias
     * @default "@/components/ui"
     */
    componentDir: "./app/components/ui",
  },
});

