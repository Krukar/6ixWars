<script setup lang="ts">
import { useGameStore } from '@Stores/game';
import { useMarketStore } from '@Stores/market';

import MarketRow from '@Components/MarketRow.vue';

const store = useGameStore();
const market = useMarketStore();
</script>

<template>
    <div>
        <h2>Market — {{ store.location_name }}</h2>

        <div className="space-y-5">
            <MarketRow v-for="item in market.items" :key="item.id" :item="item" />
        </div>
    </div>
</template>
