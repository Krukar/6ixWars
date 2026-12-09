<script setup lang="ts">
import { ref } from 'vue';

import { format_money } from '@Game/format';
import { useLoanStore } from '@Stores/loan';

const loan = useLoanStore();

const borrow_amount = ref<number | ''>('');
const pay_amount = ref<number | ''>('');

/* ====================
    Borrows the typed amount, then clears the field.
==================== */
const submit_borrow = () => {
    loan.borrow(Number(borrow_amount.value));
    borrow_amount.value = '';
};

/* ====================
    Pays the typed amount toward the debt, then clears the field.
==================== */
const submit_payment = () => {
    loan.repay(Number(pay_amount.value));
    pay_amount.value = '';
};
</script>

<template>
    <div>
        <h2>Loan shark (+{{ loan.interest_percent }}%/day)</h2>

        <div>Debt: {{ format_money(loan.debt) }}</div>

        <form @submit.prevent="submit_borrow">
            <input v-model.number="borrow_amount" type="number" min="1" :max="loan.max_borrow" placeholder="amt" aria-label="Borrow amount" />

            <button type="submit" :disabled="loan.max_borrow < 1">Borrow</button>
        </form>

        <form @submit.prevent="submit_payment">
            <input v-model.number="pay_amount" type="number" min="1" :max="loan.max_payment" placeholder="amt" aria-label="Payment amount" />

            <button type="submit" :disabled="loan.max_payment < 1">Pay</button>
        </form>
    </div>
</template>
