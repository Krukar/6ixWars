import { defineStore } from 'pinia';
import { computed } from 'vue';

import { useGameStore } from '@Stores/game';

/* ====================
    Pinia store for the event log: the game's log lines, newest first.
==================== */
export const useLogStore = defineStore('log', () => {
    const game_store = useGameStore();

    const entries = computed(() => [...game_store.game.log].reverse());

    return {
        entries,
    };
});
