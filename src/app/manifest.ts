import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "CaterCalc — Catering Calculator",
    short_name: "CaterCalc",
    description:
      "Calculate exact ingredient quantities and catering budgets for any guest count.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#f8f7f4",
    theme_color: "#0f766e",
    categories: ["food", "productivity", "business"],
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "New Report",
        short_name: "Calculator",
        description: "Calculate ingredients and budget for an event",
        url: "/calculator",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Ingredients",
        short_name: "Ingredients",
        description: "Manage ingredients and market prices",
        url: "/ingredients",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Foods",
        short_name: "Foods",
        description: "Create and edit food recipes",
        url: "/foods",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192" }],
      },
    ],
  };
}
