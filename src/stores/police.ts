import { defineStore } from 'pinia';
import { computed } from 'vue';

import * as engine from '@Game/engine';
import { useGameStore } from '@Stores/game';

import type { PoliceChoice } from '@Game/types';

/* ====================
    Pinia store for police stops: whether one is happening, what bribing and running mean right now, and resolving it.
==================== */
export const usePoliceStore = defineStore('police', () => {
    const game_store = useGameStore();

    const active = computed(() => game_store.game.status === 'police');

    const bribe_cost = computed(() => engine.bribe_cost(game_store.game));

    const can_bribe = computed(() => game_store.game.cash >= bribe_cost.value);

    const escape_percent = computed(() => Math.round(engine.escape_chance(game_store.game) * 100));

    const resolve = (choice: PoliceChoice) => {
        game_store.game = engine.resolve_police(game_store.game, choice);
    };

    return {
        active,
        bribe_cost,
        can_bribe,
        escape_percent,
        resolve,
    };
});
