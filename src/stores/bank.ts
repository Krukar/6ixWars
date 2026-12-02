import { defineStore } from 'pinia';
import { computed } from 'vue';

import { START } from '@Game/data';
import * as engine from '@Game/engine';
import { useGameStore } from '@Stores/game';

/* ====================
    Pinia store for the bank: the balance, its daily interest, and moving cash in and out.
==================== */
export const useBankStore = defineStore('bank', () => {
    const game_store = useGameStore();

    const balance = computed(() => game_store.game.bank);

    const deposit = (amount: number) => {
        game_store.game = engine.deposit(game_store.game, amount);
    };

    const interest_percent = computed(() => Math.round(START.bank_interest * 100));

    const withdraw = (amount: number) => {
        game_store.game = engine.withdraw(game_store.game, amount);
    };

    return {
        balance,
        deposit,
        interest_percent,
        withdraw,
    };
});
