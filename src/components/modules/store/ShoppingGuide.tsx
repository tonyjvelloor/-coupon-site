"use client";

import React from 'react';
import { SmartShoppingBlocks } from "@/components/ui/SmartShoppingBlocks";

export interface ShoppingGuideProps {
    storeName: string;
    storeSlug?: string;
    bestDeal?: any;
    contents: any[];
}

export function ShoppingGuide({ storeName, storeSlug, bestDeal, contents }: ShoppingGuideProps) {
    if (!contents || contents.length === 0) return null;

    return (
        <section className="pt-12 border-t border-slate-200 dark:border-slate-800">
            <SmartShoppingBlocks storeName={storeName} storeSlug={storeSlug} bestDeal={bestDeal} contents={contents} />
        </section>
    );
}
