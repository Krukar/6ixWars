<script setup lang="ts">
import { watch } from 'vue';
import { useRouter } from 'vue-router';

import { useGameStore } from '@Stores/game';

import BankPanel from '@Components/BankPanel.vue';
import InformationPanel from '@/components/InformationPanel.vue';
import InventoryBar from '@/components/InventoryBar.vue';
import HeaderPanel from '@/components/HeaderPanel.vue';
import LoanSharkPanel from '@Components/LoanSharkPanel.vue';
import LogPanel from '@Components/LogPanel.vue';
import MarketPanel from '@Components/MarketPanel.vue';
import TravelPanel from '@Components/TravelPanel.vue';

const router = useRouter();
const store = useGameStore();
store.start();

watch(
    () => store.game.status,
    (status) => {
        if (status === 'game_over') void router.push({ name: 'end' });
    },
);
</script>

<template>
    <main class="w-2/3 mx-auto space-y-10 my-10">
        <section>
            <HeaderPanel />
        </section>

        <section>
            <InformationPanel />
        </section>

        <section>
            <InventoryBar />
        </section>

        <section>
            <MarketPanel />
        </section>

        <section>
            <TravelPanel />
        </section>

        <section class="flex justify-between">
            <BankPanel />

            <LoanSharkPanel />

            <LogPanel />
        </section>
    </main>
</template>
