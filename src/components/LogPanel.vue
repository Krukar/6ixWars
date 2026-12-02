<script setup lang="ts">
import { useLogStore } from '@Stores/log';

const log = useLogStore();
</script>

<template>
    <div>
        <h2>Event log</h2>

        <ul v-if="log.entries.length > 0">
            <li v-for="(entry, index) in log.entries" :key="log.entries.length - index">{{ entry }}</li>
        </ul>

        <div v-else>-- No events yet --</div>
    </div>
</template>
