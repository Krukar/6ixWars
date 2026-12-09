import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';

import { nanoid } from 'nanoid';

import { LOCATIONS } from '@Game/data';
import { carried, new_game, score as final_score } from '@Game/engine';

import type { GameState } from '@Game/types';

const SAVE_KEY = '6ix_wars_save';
const SAVE_VERSION = 1;

interface SaveFile {
    version: number;
    game: GameState;
}

/* ====================
    Deletes the saved game from localStorage, skipping silently if storage isn't available.
==================== */
const clear_save = () => {
    try {
        localStorage.removeItem(SAVE_KEY);
    } catch {
        // Storage is blocked, so there's nothing to clear.
    }
};

/* ====================
    Reads the saved game from localStorage, or null if there is none, it's from an older save version, it's finished, or storage isn't available.
==================== */
const load_save = (): GameState | null => {
    try {
        const saved = localStorage.getItem(SAVE_KEY);

        if (!saved) return null;

        const file = JSON.parse(saved) as SaveFile;

        if (file.version !== SAVE_VERSION || !file.game || file.game.status === 'game_over') return null;

        return file.game;
    } catch {
        return null;
    }
};

/* ====================
    Returns a random 6-character seed for a new game.
==================== */
const random_seed = (): string => nanoid(6);

/* ====================
    Saves the game to localStorage and returns whether it worked, skipping silently if storage isn't available.
==================== */
const write_save = (game: GameState): boolean => {
    try {
        const file: SaveFile = { version: SAVE_VERSION, game };

        localStorage.setItem(SAVE_KEY, JSON.stringify(file));

        return true;
    } catch {
        // Storage is full or blocked, so this game just can't be continued later.
        return false;
    }
};

/* ====================
    Pinia store that holds the current game and the values derived from it. The game is autosaved after every change and loaded back when the store starts.
==================== */
export const useGameStore = defineStore('game', () => {
    const saved = load_save();

    const game = ref<GameState>(saved ?? new_game(random_seed()));

    const has_save = ref(saved !== null);

    const inventory = computed(() => {
        const count = carried(game.value);

        return { count, percent: Math.floor((count / game.value.capacity) * 100) };
    });

    const location_name = computed(() => LOCATIONS.find((location) => location.id === game.value.location)?.name ?? game.value.location);

    const score = computed(() => final_score(game.value));

    const start = () => {
        game.value = new_game(random_seed());
    };

    watch(game, (state) => {
        if (state.status === 'game_over') {
            clear_save();
            has_save.value = false;

            return;
        }

        has_save.value = write_save(state);
    });

    return {
        game,
        has_save,
        inventory,
        location_name,
        score,
        start,
    };
});
