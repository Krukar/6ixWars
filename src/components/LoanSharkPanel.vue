<script setup lang="ts">
import { ref } from 'vue';

import { format_money } from '@Game/format';
import { useLoanStore } from '@Stores/loan';

const loan = useLoanStore();

const pay_amount = ref<number | ''>('');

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

        <form @submit.prevent="submit_payment">
            <input v-model.number="pay_amount" type="number" min="1" :max="loan.max_payment" placeholder="amt" aria-label="Payment amount" />

            <button type="submit" :disabled="loan.max_payment < 1">Pay</button>
        </form>
    </div>
</template>
