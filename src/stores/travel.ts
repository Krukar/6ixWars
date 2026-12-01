import { defineStore } from 'pinia';
import { computed } from 'vue';

import { LOCATIONS } from '@Game/data';
import * as engine from '@Game/engine';
import { useGameStore } from '@Stores/game';

import type { LocationId } from '@Game/types';

/* ====================
    Pinia store for travel: where you can go next, and going there.
==================== */
export const useTravelStore = defineStore('travel', () => {
    const game_store = useGameStore();

    const destinations = computed(() => LOCATIONS.filter((location) => location.id !== game_store.game.location));

    const go = (to: LocationId) => {
        game_store.game = engine.travel(game_store.game, to);
    };

    return {
        destinations,
        go,
    };
});
