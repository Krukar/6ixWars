<script setup lang="ts">
import { watch } from 'vue';
import { useRouter } from 'vue-router';

import { useGameStore } from '@Stores/game';
import { useScoresStore } from '@Stores/scores';

import BankPanel from '@Components/BankPanel.vue';
import EventPanel from '@Components/EventPanel.vue';
import HeaderPanel from '@Components/HeaderPanel.vue';
import InformationPanel from '@Components/InformationPanel.vue';
import InventoryBar from '@Components/InventoryBar.vue';
import LoanSharkPanel from '@Components/LoanSharkPanel.vue';
import LogPanel from '@Components/LogPanel.vue';
import MarketPanel from '@Components/MarketPanel.vue';
import TravelPanel from '@Components/TravelPanel.vue';

const router = useRouter();
const scores = useScoresStore();
const store = useGameStore();
if (store.game.status === 'game_over') store.start();

watch(
    () => store.game.status,
    (status) => {
        if (status !== 'game_over') return;

        scores.record(store.game);
        void router.replace({ name: 'end' });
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

        <section>
            <EventPanel />
        </section>
    </main>
</template>
