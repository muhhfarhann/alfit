import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "AllFit — Program Diet & Mental Health",
    short_name: "AllFit",
    description:
      "Pendamping harian program diet, nutrisi, hidrasi, dan kesehatan mental dalam satu aplikasi.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#f6f9fb",
    theme_color: "#14a3bd",
    lang: "id",
    categories: ["health", "fitness", "lifestyle", "medical"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Program Diet",
        short_name: "Diet",
        description: "Catat kalori, makanan, dan air minum",
        url: "/diet",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Mental Health",
        short_name: "Mental",
        description: "Mood tracker, latihan napas, jurnal, dan konselor",
        url: "/mental",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
