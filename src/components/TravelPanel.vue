<script setup lang="ts">
import { useTravelStore } from '@Stores/travel';

const travel = useTravelStore();
</script>

<template>
    <div>
        <h2>Travel to</h2>

        <div class="flex justify-between">
            <button v-for="location in travel.destinations" :key="location.id" type="button" @click="travel.go(location.id)">{{ location.name }}</button>
        </div>
    </div>
</template>
