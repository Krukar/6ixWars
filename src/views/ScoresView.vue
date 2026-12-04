<script setup lang="ts">
import { useScoresStore } from '@Stores/scores';

import { format_date, format_money } from '@Game/format';

const scores = useScoresStore();
</script>

<template>
    <main>
        <h1>High scores</h1>

        <ol v-if="scores.entries.length > 0">
            <li v-for="entry in scores.entries" :key="entry.date">
                <div>{{ format_money(entry.score) }} · Seed {{ entry.seed }} · {{ format_date(entry.date) }}</div>

                <details>
                    <summary>Event log</summary>

                    <ul>
                        <li v-for="(line, index) in entry.log" :key="index">{{ line }}</li>
                    </ul>
                </details>
            </li>
        </ol>

        <div v-else>-- No scores yet --</div>

        <RouterLink :to="{ name: 'title' }">Back to title</RouterLink>
    </main>
</template>
