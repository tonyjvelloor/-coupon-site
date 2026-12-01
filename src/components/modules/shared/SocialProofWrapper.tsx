import { prisma } from "@/lib/db";
import { SocialProofToast } from "./SocialProofToast";

const FALLBACK_STORES = [
  { name: "Amazon", logo: "/images/stores/amazon.svg" },
  { name: "Flipkart", logo: "/images/stores/flipkart.svg" },
  { name: "Myntra", logo: "/images/stores/myntra.svg" },
  { name: "AJIO", logo: "/images/stores/ajio.svg" },
  { name: "Swiggy", logo: "/images/stores/swiggy.svg" },
  { name: "Zomato", logo: "/images/stores/zomato.svg" },
  { name: "Tata CLiQ", logo: "/images/stores/tata-cliq.jpg" },
  { name: "Nykaa Beauty", logo: "/images/stores/nykaa-beauty.jpg" },
];

export async function SocialProofWrapper() {
  try {
    // Fetch 15 popular stores to cycle through
    const stores = await prisma.store.findMany({
      where: { isActive: true },
      take: 15,
      orderBy: { clicks: 'desc' },
      select: { name: true, logo: true }
    });

    if (stores && stores.length > 0) {
      return <SocialProofToast stores={stores} />;
    }
  } catch (e) {
    console.error("Failed to load stores for SocialProofWrapper", e);
  }

  return <SocialProofToast stores={FALLBACK_STORES} />;
}
