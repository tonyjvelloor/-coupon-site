import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CouponHub - Verified Coupons & Cashback Deals",
    short_name: "CouponHub",
    description: "Browse verified promo codes, seasonal deals, and bank card offers across top online stores in India.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#5A4FCF",
    orientation: "portrait",
    categories: ["shopping", "lifestyle", "finance"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
