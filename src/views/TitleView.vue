<script setup lang="ts">
import { useGameStore } from '@Stores/game';

const store = useGameStore();
</script>

<template>
    <main>
        <h1>6ix Wars</h1>

        <p>Drug Wars but set in Toronto</p>

        <nav>
            <RouterLink v-if="store.has_save" :to="{ name: 'play' }">Continue</RouterLink>
            <RouterLink :to="{ name: 'play' }" @click="store.start()">New game</RouterLink>
            <RouterLink :to="{ name: 'scores' }">High scores</RouterLink>
        </nav>
    </main>
</template>
