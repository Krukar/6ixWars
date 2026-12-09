import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';

import { new_game, travel } from '@Game/engine';
import { useGameStore } from '@Stores/game';

const SAVE_KEY = '6ix_wars_save';

/* ====================
    Private
==================== */

/* ====================
    Starts a fresh Pinia so the game store runs its setup again, as it would after a page refresh.
==================== */
const reload_store = () => {
    setActivePinia(createPinia());

    return useGameStore();
};

/* ====================
    Tests
==================== */

describe('game store save', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('starts a new unsaved game when there is no save', () => {
        const store = reload_store();

        expect(store.has_save).toBe(false);
        expect(store.game.day).toBe(1);
    });

    it('saves after every change and loads the same game back', async () => {
        const store = reload_store();

        store.start();
        store.game = { ...store.game, cash: 1234 };
        await nextTick();

        expect(store.has_save).toBe(true);

        const reloaded = reload_store();

        expect(reloaded.has_save).toBe(true);
        expect(reloaded.game).toEqual(store.game);
    });

    it('keeps the rng state, so a reloaded game rolls the same outcome', async () => {
        const store = reload_store();

        store.start();
        await nextTick();

        const saved = store.game;
        const reloaded = reload_store();

        expect(travel(reloaded.game, 'york')).toEqual(travel(saved, 'york'));
    });

    it('deletes the save when the game ends', async () => {
        const store = reload_store();

        store.start();
        await nextTick();

        store.game = { ...store.game, status: 'game_over' };
        await nextTick();

        expect(store.has_save).toBe(false);
        expect(localStorage.getItem(SAVE_KEY)).toBeNull();
        expect(reload_store().has_save).toBe(false);
    });

    it('ignores a save from another version or a broken save', () => {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 0, game: new_game('old') }));

        expect(reload_store().has_save).toBe(false);

        localStorage.setItem(SAVE_KEY, '{not json');

        expect(reload_store().has_save).toBe(false);
    });
});
