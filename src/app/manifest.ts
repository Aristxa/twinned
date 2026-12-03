import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Twinned · Find your Wrapped Audio Twin",
    short_name: "Twinned",
    description: "Find the Audio Twin Wrapped matched you with, and meet people who listen like you.",
    start_url: "/",
    display: "standalone",
    background_color: "#0e0d12",
    theme_color: "#3a4bff",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
