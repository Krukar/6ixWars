<script setup lang="ts">
import { ref, watch } from 'vue';

import { format_money } from '@Game/format';
import { useMarketStore } from '@Stores/market';

import type { MarketItem } from '@Stores/market';

const props = defineProps<{ item: MarketItem }>();

const market = useMarketStore();
const quantity = ref(1);

/* ====================
    Buys the chosen quantity, then resets it to 1.
==================== */
const buy_quantity = () => {
    market.buy(props.item.id, quantity.value);
    quantity.value = 1;
};

/* ====================
    Keeps a typed quantity a whole number between 1 and the most you can buy or sell.
==================== */
const clamp_quantity = () => {
    const whole = Math.floor(Number(quantity.value)) || 1;

    quantity.value = Math.min(Math.max(whole, 1), Math.max(props.item.max_quantity, 1));
};

/* ====================
    Lowers the quantity by 1, stopping at 1.
==================== */
const decrease = () => {
    quantity.value = Math.max(quantity.value - 1, 1);
};

/* ====================
    Raises the quantity by 1, stopping at the most you can buy or sell.
==================== */
const increase = () => {
    quantity.value = Math.min(quantity.value + 1, props.item.max_quantity);
};

/* ====================
    Sells the chosen quantity, then resets it to 1.
==================== */
const sell_quantity = () => {
    market.sell(props.item.id, quantity.value);
    quantity.value = 1;
};

/* ====================
    Sets the quantity to the most you can buy or sell.
==================== */
const set_max = () => {
    quantity.value = Math.max(props.item.max_quantity, 1);
};

watch(() => props.item.max_quantity, clamp_quantity);
</script>

<template>
    <div class="flex justify-between">
        <div>{{ item.name }}</div>

        <div class="flex space-x-5">
            <div>{{ item.price === undefined ? '—' : format_money(item.price) }}</div>

            <div v-if="item.owned > 0">×{{ item.owned }}</div>

            <template v-if="item.price !== undefined">
                <div>
                    <button type="button" aria-label="Decrease quantity" :disabled="quantity <= 1" @click="decrease">−</button>

                    <input v-model.number="quantity" type="number" min="1" :max="item.max_quantity" :aria-label="`${item.name} quantity`" @change="clamp_quantity" />

                    <button type="button" aria-label="Increase quantity" :disabled="quantity >= item.max_quantity" @click="increase">+</button>

                    <button type="button" :disabled="item.max_quantity < 1" @click="set_max">Max</button>
                </div>

                <button type="button" :disabled="quantity > item.max_buy" @click="buy_quantity">Buy</button>

                <button v-if="item.owned > 0" type="button" :disabled="quantity > item.owned" @click="sell_quantity">Sell</button>
            </template>
        </div>
    </div>
</template>
