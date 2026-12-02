<script setup lang="ts">
import { useGameStore } from '@Stores/game';

import { format_money } from '@Game/format';

const store = useGameStore();
</script>

<template>
    <div class="flex justify-between">
        <div>Cash {{ format_money(store.game.cash) }}</div>

        <div>Bank {{ format_money(store.game.bank) }}</div>

        <div>Debt {{ format_money(store.game.debt) }}</div>

        <div>Inventory {{ store.inventory.count }} / {{ store.game.capacity }}</div>
    </div>
</template>
