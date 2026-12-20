import { merchantRepository } from "../repositories/merchant.repository";
import { PublicMerchant } from "../repositories/dtos";
import { prisma } from "@/lib/db";
import { FALLBACK_STORES } from "@/lib/fallback-catalog";

export class MerchantService {
  /**
   * Retrieves a public merchant by its slug.
   * Encapsulates any business rules required before returning to the frontend.
   */
  async getMerchantBySlug(slug: string): Promise<PublicMerchant | null> {
    const merchant = await merchantRepository.getPublicMerchantBySlug(slug);
    
    // Future business rules can be added here
    // e.g. checking if merchant is soft-banned, has active fraud alerts, etc.
    
    return merchant;
  }

  async getFeaturedMerchants(limit: number = 10): Promise<PublicMerchant[]> {
    return await merchantRepository.getFeaturedMerchants(limit);
  }

  async getCompetitors(storeId: string, categoryIds: string[], limit: number = 3) {
    return await merchantRepository.getCompetitors(storeId, categoryIds, limit);
  }

  async getStoreBankOffers(storeId: string) {
    return await merchantRepository.getStoreBankOffers(storeId);
  }

  async getStoreShoppingTips(categoryIds: string[]) {
    return await merchantRepository.getStoreShoppingTips(categoryIds);
  }

  /**
   * Retrieves top active store slugs for build-time static generation.
   * Directly limits query in SQL to prevent transferring 1,500+ records during build.
   */
  async getAllStoreSlugs(limit: number = 50): Promise<{ slug: string }[]> {
    try {
      const stores = await prisma.store.findMany({
        where: { isActive: true },
        select: { slug: true },
        take: limit,
        orderBy: { activeOfferCount: 'desc' }
      });
      if (!stores.some((s) => s.slug === "tripcom")) {
        stores.push({ slug: "tripcom" });
      }
      return stores;
    } catch (err) {
      console.warn("[MerchantService] getAllStoreSlugs failed, using fallback catalog:", err);
      const fallback = FALLBACK_STORES.slice(0, limit).map((s) => ({ slug: s.slug }));
      if (!fallback.some((s) => s.slug === "tripcom")) {
        fallback.push({ slug: "tripcom" });
      }
      return fallback;
    }
  }
}

export const merchantService = new MerchantService();
