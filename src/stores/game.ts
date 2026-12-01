import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { nanoid } from 'nanoid';

import { ITEMS, LOCATIONS } from '@Game/data';
import { buy, carried, new_game, sell } from '@Game/engine';

import type { GameState, ItemId } from '@Game/types';

/* ====================
    Returns a random 6-character seed for a new game.
==================== */
const random_seed = (): string => nanoid(6);

/* ====================
    Pinia store that holds the current game and the values derived from it.
==================== */
export const useGameStore = defineStore('game', () => {
    const game = ref<GameState>(new_game(random_seed()));

    const buy_item = (item: ItemId, quantity: number) => {
        game.value = buy(game.value, item, quantity);
    };

    const inventory = computed(() => {
        const count = carried(game.value);

        return { count, percent: Math.floor((count / game.value.capacity) * 100) };
    });

    const location_name = computed(() => LOCATIONS.find((location) => location.id === game.value.location)?.name ?? game.value.location);

    const market = computed(() =>
        ITEMS.map((item) => {
            const price = game.value.prices[item.id];
            const free_space = game.value.capacity - inventory.value.count;

            return {
                id: item.id,
                name: item.name,
                owned: game.value.inventory[item.id],
                price,
                max_buy: price === undefined ? 0 : Math.min(Math.floor(game.value.cash / price), free_space),
            };
        }),
    );

    const sell_item = (item: ItemId, quantity: number) => {
        game.value = sell(game.value, item, quantity);
    };

    const start = () => {
        game.value = new_game(random_seed());
    };

    return {
        game,
        buy_item,
        inventory,
        location_name,
        market,
        sell_item,
        start,
    };
});
