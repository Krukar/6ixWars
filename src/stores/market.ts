import { defineStore } from 'pinia';
import { computed } from 'vue';

import { ITEMS } from '@Game/data';
import * as engine from '@Game/engine';
import { useGameStore } from '@Stores/game';

import type { ItemId } from '@Game/types';

export interface MarketItem {
    id: ItemId;
    name: string;
    price: number | undefined;
    owned: number;
    max_buy: number;
    max_quantity: number;
}

/* ====================
    Pinia store for the market: what's for sale today, and buying and selling it.
==================== */
export const useMarketStore = defineStore('market', () => {
    const game_store = useGameStore();

    const buy = (item: ItemId, quantity: number) => {
        game_store.game = engine.buy(game_store.game, item, quantity);
    };

    const items = computed<MarketItem[]>(() =>
        ITEMS.map((item) => {
            const { game, inventory } = game_store;

            const owned = game.inventory[item.id];
            const price = game.prices[item.id];

            const max_buy = price === undefined ? 0 : Math.min(Math.floor(game.cash / price), game.capacity - inventory.count);

            return { id: item.id, name: item.name, price, owned, max_buy, max_quantity: Math.max(max_buy, owned) };
        }),
    );

    const sell = (item: ItemId, quantity: number) => {
        game_store.game = engine.sell(game_store.game, item, quantity);
    };

    return {
        buy,
        items,
        sell,
    };
});
