<script setup lang="ts">
import { useGameStore } from '@Stores/game';

import { START } from '@Game/data';

import FullscreenButton from '@Components/FullscreenButton.vue';

const store = useGameStore();
</script>

<template>
    <div class="flex justify-between">
        <div>6ix Wars</div>

        <div>Day {{ store.game.day }} / {{ START.days }}</div>

        <div>{{ store.location_name }}</div>

        <div><FullscreenButton /></div>
    </div>
</template>
