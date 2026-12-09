<script setup lang="ts">
import { format_money } from '@Game/format';
import { useEventStore } from '@Stores/event';
import { usePoliceStore } from '@Stores/police';

const event = useEventStore();
const police = usePoliceStore();
</script>

<template>
    <div v-if="police.active">
        <h2>Police</h2>

        <div>You've been stopped by the police.</div>

        <div>
            <button type="button" @click="police.resolve('run')">Run ({{ police.escape_percent }}% escape)</button>

            <button type="button" :disabled="!police.can_bribe" @click="police.resolve('bribe')">Bribe ({{ format_money(police.bribe_cost) }})</button>

            <button type="button" @click="police.resolve('surrender')">Surrender</button>
        </div>
    </div>

    <div v-else-if="event.current">
        <h2>{{ event.current.title }}</h2>

        <img :src="event.current.image" :alt="event.current.title" />

        <div>{{ event.current.description }}</div>
    </div>
</template>
