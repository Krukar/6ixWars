import { defineStore } from 'pinia';
import { computed } from 'vue';

import { EVENTS } from '@Game/events';
import { useGameStore } from '@Stores/game';

/* ====================
    Pinia store for the day's loot event: the event that happened today, if any.
==================== */
export const useEventStore = defineStore('event', () => {
    const game_store = useGameStore();

    const current = computed(() => EVENTS.find((event) => event.id === game_store.game.event) ?? null);

    return {
        current,
    };
});
