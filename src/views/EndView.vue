<script setup lang="ts">
import { useGameStore } from '@Stores/game';

import { format_money } from '@Game/format';

import LogPanel from '@Components/LogPanel.vue';

const store = useGameStore();
</script>

<template>
    <main>
        <h1>Game over</h1>

        <div>Score {{ format_money(store.score) }}</div>

        <div>Cash {{ format_money(store.game.cash) }}</div>

        <div>Bank {{ format_money(store.game.bank) }}</div>

        <div>Debt {{ format_money(store.game.debt) }}</div>

        <div>Seed {{ store.game.seed }}</div>

        <LogPanel />

        <nav>
            <RouterLink :to="{ name: 'play' }">Play again</RouterLink>
            <RouterLink :to="{ name: 'scores' }">High scores</RouterLink>
            <RouterLink :to="{ name: 'title' }">Back to title</RouterLink>
        </nav>
    </main>
</template>
