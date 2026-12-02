<script setup lang="ts">
import { ref } from 'vue';

import { format_money } from '@Game/format';
import { useBankStore } from '@Stores/bank';
import { useGameStore } from '@Stores/game';

const bank = useBankStore();
const store = useGameStore();

const deposit_amount = ref<number | ''>('');
const withdraw_amount = ref<number | ''>('');

/* ====================
    Deposits the typed amount, then clears the field.
==================== */
const submit_deposit = () => {
    bank.deposit(Number(deposit_amount.value));
    deposit_amount.value = '';
};

/* ====================
    Withdraws the typed amount, then clears the field.
==================== */
const submit_withdraw = () => {
    bank.withdraw(Number(withdraw_amount.value));
    withdraw_amount.value = '';
};
</script>

<template>
    <div>
        <h2>Bank (+{{ bank.interest_percent }}%/day)</h2>

        <div>Balance: {{ format_money(bank.balance) }}</div>

        <form @submit.prevent="submit_deposit">
            <input v-model.number="deposit_amount" type="number" min="1" :max="store.game.cash" placeholder="amt" aria-label="Deposit amount" />

            <button type="submit">Deposit</button>
        </form>

        <form @submit.prevent="submit_withdraw">
            <input v-model.number="withdraw_amount" type="number" min="1" :max="bank.balance" placeholder="amt" aria-label="Withdraw amount" />

            <button type="submit">Withdraw</button>
        </form>
    </div>
</template>
