import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MULTI-TECH Continental Compétence",
    short_name: "MULTI-TECH",
    description: "Mise en relation clients et techniciens au Cameroun.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F5",
    theme_color: "#C2410C",
    lang: "fr",
    icons: [{ src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" }],
  };
}
