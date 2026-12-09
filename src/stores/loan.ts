import { defineStore } from 'pinia';
import { computed } from 'vue';

import { START } from '@Game/data';
import * as engine from '@Game/engine';
import { useGameStore } from '@Stores/game';

/* ====================
    Pinia store for the loan shark: the debt, its daily interest, borrowing more, and paying it back.
==================== */
export const useLoanStore = defineStore('loan', () => {
    const game_store = useGameStore();

    const borrow = (amount: number) => {
        game_store.game = engine.borrow(game_store.game, amount);
    };

    const debt = computed(() => game_store.game.debt);

    const interest_percent = computed(() => Math.round(START.daily_interest * 100));

    const max_borrow = computed(() => engine.max_borrow(game_store.game));

    const max_payment = computed(() => Math.min(game_store.game.cash, game_store.game.debt));

    const repay = (amount: number) => {
        game_store.game = engine.repay(game_store.game, amount);
    };

    return {
        borrow,
        debt,
        interest_percent,
        max_borrow,
        max_payment,
        repay,
    };
});
