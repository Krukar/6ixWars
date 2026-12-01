<script setup lang="ts">
import { useGameStore } from '@Stores/game';

import { format_money } from '@Game/format';

const store = useGameStore();
</script>

<template>
    <main>
        <h1>Game over</h1>

        <div>Cash {{ format_money(store.game.cash) }}</div>

        <div>Bank {{ format_money(store.game.bank) }}</div>

        <div>Debt {{ format_money(store.game.debt) }}</div>

        <div>Seed {{ store.game.seed }}</div>

        <nav>
            <RouterLink :to="{ name: 'play' }">Play again</RouterLink>
            <RouterLink :to="{ name: 'title' }">Back to title</RouterLink>
        </nav>
    </main>
</template>
