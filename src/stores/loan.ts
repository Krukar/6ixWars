import { defineStore } from 'pinia';
import { computed } from 'vue';

import { START } from '@Game/data';
import * as engine from '@Game/engine';
import { useGameStore } from '@Stores/game';

/* ====================
    Pinia store for the loan shark: the debt, its daily interest, and paying it back.
==================== */
export const useLoanStore = defineStore('loan', () => {
    const game_store = useGameStore();

    const debt = computed(() => game_store.game.debt);

    const interest_percent = computed(() => Math.round(START.daily_interest * 100));

    const max_payment = computed(() => Math.min(game_store.game.cash, game_store.game.debt));

    const repay = (amount: number) => {
        game_store.game = engine.repay(game_store.game, amount);
    };

    return {
        debt,
        interest_percent,
        max_payment,
        repay,
    };
});
