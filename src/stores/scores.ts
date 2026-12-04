import { defineStore } from 'pinia';
import { ref } from 'vue';

import * as engine from '@Game/engine';

import type { GameState, HighScore } from '@Game/types';

const MAX_SCORES = 10;
const STORAGE_KEY = '6ix_wars_high_scores';

/* ====================
    Reads the saved high scores from localStorage, or an empty list if there are none or storage isn't available.
==================== */
const load_scores = (): HighScore[] => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        return saved ? (JSON.parse(saved) as HighScore[]) : [];
    } catch {
        return [];
    }
};

/* ====================
    Saves the high scores to localStorage, skipping silently if storage isn't available.
==================== */
const save_scores = (scores: HighScore[]) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    } catch {
        // Storage is full or blocked, so this run's score just isn't kept.
    }
};

/* ====================
    Pinia store for high scores: the top MAX_SCORES finished games, highest first, kept in localStorage with each game's full event log.
==================== */
export const useScoresStore = defineStore('scores', () => {
    const entries = ref<HighScore[]>(load_scores());

    const record = (game: GameState) => {
        const entry: HighScore = { score: engine.score(game), seed: game.seed, date: new Date().toISOString(), log: game.log };

        entries.value = [...entries.value, entry].sort((a, b) => b.score - a.score).slice(0, MAX_SCORES);

        save_scores(entries.value);
    };

    return {
        entries,
        record,
    };
});
