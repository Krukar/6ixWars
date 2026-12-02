<script setup lang="ts">
import { useGameStore } from '@Stores/game';

const store = useGameStore();
</script>

<template>
    <div class="w-full space-y-2">
        <div>Inventory — {{ store.inventory.count }} of {{ store.game.capacity }} units used ({{ store.inventory.percent }}%)</div>

        <div class="h-2 border border-current" role="meter" aria-label="Inventory" aria-valuemin="0" :aria-valuemax="store.game.capacity" :aria-valuenow="store.inventory.count">
            <div class="h-full bg-current transition-[width]" :style="{ width: `${store.inventory.percent}%` }"></div>
        </div>
    </div>
</template>
