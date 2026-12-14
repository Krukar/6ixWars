import { describe, expect, it } from 'vitest';

import { ITEMS, LOCATIONS, POLICE, START } from '@Game/data';
import { borrow, bribe_cost, buy, carried, deposit, escape_chance, max_borrow, new_game, next_random, repay, resolve_police, score, sell, travel, withdraw } from '@Game/engine';
import { EVENTS } from '@Game/events';
import type { GameState, LocationId } from '@Game/types';

/* ====================
    Private
==================== */

/* ====================
    Returns a fresh game with some fields swapped out, so each test can start from exactly the state it needs.
==================== */
const make_state = (overrides: Partial<GameState> = {}): GameState => ({ ...new_game('test'), ...overrides });

/* ====================
    Travels to every location from many rng states and returns the ids of every event that fired.
==================== */
const events_seen = (state: GameState): Set<string> => {
    const seen = new Set<string>();

    for (let rng_state = 0; rng_state < 2000; rng_state++) {
        for (const location of LOCATIONS) {
            const from = location.id === 'york' ? 'etobicoke' : 'york';
            const result = travel({ ...state, rng_state, location: from }, location.id);

            if (result.event) seen.add(result.event);
        }
    }

    return seen;
};

/* ====================
    Tries rng states 0, 1, 2... until travelling from the given state gives a result that passes the check. Lets a test land on a police stop (or avoid one) without guessing a seed.
==================== */
const find_travel = (state: GameState, to: LocationId, check: (result: GameState) => boolean): GameState => {
    for (let rng_state = 0; rng_state < 10000; rng_state++) {
        const start = { ...state, rng_state };

        if (check(travel(start, to))) return start;
    }

    throw new Error('No rng state found');
};

/* ====================
    Returns a game that's been stopped by the police, with some fields swapped out.
==================== */
const police_stop = (overrides: Partial<GameState> = {}): GameState => make_state({ ...overrides, status: 'police' });

/* ====================
    Tests
==================== */

describe('next_random (seeded randomness)', () => {
    it('gives the same numbers for the same starting state', () => {
        expect(next_random(42)).toEqual(next_random(42));
    });

    it('always returns a value between 0 and 1', () => {
        let state = 1;

        for (let i = 0; i < 1000; i++) {
            const roll = next_random(state);

            expect(roll.value).toBeGreaterThanOrEqual(0);
            expect(roll.value).toBeLessThan(1);

            state = roll.state;
        }
    });
});

describe('new_game', () => {
    it('starts with the starting cash, debt, location and an empty bag', () => {
        const state = new_game('abc');

        expect(state).toMatchObject({ status: 'playing', day: 1, location: START.location, cash: START.cash, debt: START.debt, bank: 0, capacity: START.capacity });
        expect(carried(state)).toBe(0);
    });

    it('gives the same market for the same seed', () => {
        expect(new_game('same-seed')).toEqual(new_game('same-seed'));
    });

    it('gives a different market for a different seed', () => {
        expect(new_game('seed-a').prices).not.toEqual(new_game('seed-b').prices);
    });

    it('only prices items within their min and max', () => {
        for (let i = 0; i < 200; i++) {
            const { prices } = new_game(`seed-${i}`);

            for (const item of ITEMS) {
                const price = prices[item.id];

                if (price === undefined) continue;

                expect(price).toBeGreaterThanOrEqual(item.min_price);
                expect(price).toBeLessThanOrEqual(item.max_price);
            }
        }
    });
});

describe('buy', () => {
    it('takes the cash and adds the items', () => {
        const state = buy(make_state({ cash: 1000, prices: { weed: 100 } }), 'weed', 3);

        expect(state.cash).toBe(700);
        expect(state.inventory.weed).toBe(3);
        expect(state.log).toContain(`Day ${state.day}: Bought 3 Weed for $300`);
    });

    it('does nothing if the item is not for sale', () => {
        const start = make_state({ prices: {} });

        expect(buy(start, 'weed', 1)).toBe(start);
    });

    it('does nothing if the player cannot afford it', () => {
        const start = make_state({ cash: 50, prices: { weed: 100 } });

        expect(buy(start, 'weed', 1)).toBe(start);
    });

    it('does nothing if there is no room left', () => {
        const start = make_state({ capacity: 5, cash: 100000, prices: { weed: 1 } });

        expect(buy(start, 'weed', 6)).toBe(start);
    });

    it('does nothing for zero, negative or fractional amounts', () => {
        const start = make_state({ prices: { weed: 1 } });

        expect(buy(start, 'weed', 0)).toBe(start);
        expect(buy(start, 'weed', -1)).toBe(start);
        expect(buy(start, 'weed', 1.5)).toBe(start);
    });
});

describe('sell', () => {
    it('gives the cash and removes the items', () => {
        const start = make_state({ cash: 0, prices: { weed: 100 } });
        const state = sell({ ...start, inventory: { ...start.inventory, weed: 5 } }, 'weed', 2);

        expect(state.cash).toBe(200);
        expect(state.inventory.weed).toBe(3);
    });

    it('does nothing if the player does not have enough', () => {
        const start = make_state({ prices: { weed: 100 } });

        expect(sell(start, 'weed', 1)).toBe(start);
    });

    it('does nothing if nobody is buying the item here', () => {
        const base = make_state({ prices: {} });
        const start = { ...base, inventory: { ...base.inventory, weed: 5 } };

        expect(sell(start, 'weed', 1)).toBe(start);
    });
});

describe('bank and loan', () => {
    it('borrow adds to both cash and debt', () => {
        const state = borrow(make_state({ cash: 2000, debt: 5500 }), 3000);

        expect(state).toMatchObject({ cash: 5000, debt: 8500 });
    });

    it('can borrow up to the debt limit but not past it', () => {
        const start = make_state({ cash: 0, debt: START.max_debt - 1000 });

        expect(max_borrow(start)).toBe(1000);
        expect(borrow(start, 1000)).toMatchObject({ cash: 1000, debt: START.max_debt });
        expect(borrow(start, 1001)).toBe(start);
    });

    it('cannot borrow once interest has pushed the debt past the limit', () => {
        const start = make_state({ debt: START.max_debt + 500 });

        expect(max_borrow(start)).toBe(0);
        expect(borrow(start, 1)).toBe(start);
    });

    it('cannot borrow a zero, negative or fractional amount, or while stopped by the police', () => {
        const start = make_state();

        expect(borrow(start, 0)).toBe(start);
        expect(borrow(start, -100)).toBe(start);
        expect(borrow(start, 1.5)).toBe(start);

        const stopped = police_stop();

        expect(borrow(stopped, 100)).toBe(stopped);
    });

    it('deposit moves cash into the bank', () => {
        const state = deposit(make_state({ cash: 1000, bank: 0 }), 400);

        expect(state).toMatchObject({ cash: 600, bank: 400 });
    });

    it('cannot deposit more than you have', () => {
        const start = make_state({ cash: 100 });

        expect(deposit(start, 101)).toBe(start);
    });

    it('withdraw moves money out of the bank', () => {
        const state = withdraw(make_state({ cash: 0, bank: 500 }), 200);

        expect(state).toMatchObject({ cash: 200, bank: 300 });
    });

    it('cannot withdraw more than is in the bank', () => {
        const start = make_state({ bank: 100 });

        expect(withdraw(start, 101)).toBe(start);
    });

    it('repay lowers the debt', () => {
        const state = repay(make_state({ cash: 1000, debt: 5500 }), 1000);

        expect(state).toMatchObject({ cash: 0, debt: 4500 });
    });

    it('cannot repay more than you owe or more than you have', () => {
        const start = make_state({ cash: 1000, debt: 500 });

        expect(repay(start, 600)).toBe(start);
        expect(repay(start, 1001)).toBe(start);
    });
});

describe('travel', () => {
    it('moves to the new location and adds a day', () => {
        const start = make_state();
        const state = travel(start, 'scarborough');

        expect(state.location).toBe('scarborough');
        expect(state.day).toBe(start.day + 1);
    });

    it('adds a day of interest to the debt and the bank', () => {
        const quiet_day = (result: GameState): boolean => result.status === 'playing' && result.event === null;
        const start = find_travel(make_state({ debt: 5500, bank: 1000 }), 'scarborough', quiet_day);
        const state = travel(start, 'scarborough');

        expect(state.debt).toBe(5500 + 550);
        expect(state.bank).toBe(1000 + 20);
    });

    it('rounds interest up so even tiny balances grow', () => {
        const state = travel(make_state({ debt: 0, bank: 1 }), 'scarborough');

        expect(state.bank).toBe(2);
    });

    it('does nothing when travelling to where you already are', () => {
        const start = make_state({ location: 'york' });

        expect(travel(start, 'york')).toBe(start);
    });

    it('ends the game on the last day', () => {
        const state = travel(make_state({ day: START.days }), 'scarborough');

        expect(state.status).toBe('game_over');
    });

    it('plays out the same way twice with the same seed', () => {
        const play = (): GameState => {
            let state = new_game('replay');

            for (const location of ['etobicoke', 'york', 'scarborough', 'north_york'] as LocationId[]) {
                state = state.status === 'police' ? resolve_police(state, 'surrender') : travel(state, location);
            }

            return state;
        };

        expect(play()).toEqual(play());
    });

    it('can get you stopped by the police', () => {
        const start = find_travel(make_state(), 'scarborough', (result) => result.status === 'police');

        expect(travel(start, 'scarborough').status).toBe('police');
    });

    it('blocks buying, selling and travelling while stopped by the police', () => {
        const start = police_stop({ prices: { weed: 1 } });

        expect(buy(start, 'weed', 1)).toBe(start);
        expect(travel(start, 'york')).toBe(start);
    });
});

describe('police', () => {
    it('bribe costs a share of your cash, but never less than the minimum', () => {
        expect(bribe_cost(make_state({ cash: 100000 }))).toBe(100000 * POLICE.bribe_rate);
        expect(bribe_cost(make_state({ cash: 10 }))).toBe(POLICE.bribe_min);
    });

    it('bribing pays the cost and keeps your stash', () => {
        const base = police_stop({ cash: 10000 });
        const start = { ...base, inventory: { ...base.inventory, weed: 10 } };
        const state = resolve_police(start, 'bribe');

        expect(state.status).toBe('playing');
        expect(state.inventory.weed).toBeGreaterThan(0);
        expect(state.log).toContain(`Day ${start.day}: Bribed the police with $2,000`);
    });

    it('cannot bribe without enough cash', () => {
        const start = police_stop({ cash: 100 });

        expect(resolve_police(start, 'bribe')).toBe(start);
    });

    it('surrendering loses the stash', () => {
        const base = police_stop();
        const start = { ...base, inventory: { ...base.inventory, cocaine: 3 } };
        const state = resolve_police(start, 'surrender');

        expect(state.status).toBe('playing');
        expect(state.inventory.cocaine).toBe(0);
    });

    it('running sometimes works and sometimes gets you caught', () => {
        const outcomes = new Set<string>();

        for (let rng_state = 0; rng_state < 200; rng_state++) {
            const log = resolve_police(police_stop({ rng_state }), 'run').log.join();

            if (log.includes('Outran')) outcomes.add('escaped');
            if (log.includes('Caught running')) outcomes.add('caught');
        }

        expect(outcomes).toEqual(new Set(['escaped', 'caught']));
    });

    it('a heavier load makes it harder to escape', () => {
        const empty = make_state();
        const full = { ...empty, inventory: { ...empty.inventory, weed: empty.capacity } };

        expect(escape_chance(empty)).toBe(POLICE.base_escape_chance);
        expect(escape_chance(full)).toBeCloseTo(POLICE.base_escape_chance - POLICE.full_load_escape_penalty);
    });
});

describe('events', () => {
    it('every event uses real items and locations', () => {
        const item_ids = ITEMS.map((item) => item.id);
        const location_ids = LOCATIONS.map((location) => location.id);

        const used_locations = EVENTS.flatMap((event) => event.locations ?? []);
        const used_items = EVENTS.flatMap((event) => event.effects.flatMap((effect) => ('item' in effect ? [effect.item] : [])));

        for (const location of used_locations) expect(location_ids).toContain(location);
        for (const item of used_items) expect(item_ids).toContain(item);
    });

    it('happen sometimes when travelling', () => {
        const start = find_travel(make_state(), 'scarborough', (result) => result.event !== null);

        expect(travel(start, 'scarborough').event).not.toBeNull();
    });

    it('skip events that would do nothing', () => {
        const empty_handed = events_seen(make_state({ debt: 0 }));

        expect(empty_handed).not.toContain('hole_in_pocket');
        expect(empty_handed).not.toContain('subway_delay');
        expect(empty_handed).not.toContain('loan_shark_mood');

        const base = make_state();
        const full_bag = events_seen({ ...base, inventory: { ...base.inventory, cocaine: base.capacity } });

        expect(full_bag).not.toContain('taylor_creek_stash');
    });

    it('still happen when they would change something', () => {
        const base = make_state({ debt: 5000 });
        const seen = events_seen({ ...base, inventory: { ...base.inventory, weed: 20, shrooms: 20 } });

        expect(seen).toContain('hole_in_pocket');
        expect(seen).toContain('subway_delay');
        expect(seen).toContain('loan_shark_mood');
        expect(seen).toContain('taylor_creek_stash');
    });

    it('Matt and Jay from the future hand over money that turns out to be worthless', () => {
        const base = make_state({ cash: 1234 });
        const start = find_travel(base, 'scarborough', (result) => result.event === 'matt_and_jay');
        const result = travel(start, 'scarborough');

        expect(result.cash).toBe(start.cash);
        expect(result.capacity).toBe(start.capacity);
        expect(result.inventory).toEqual(start.inventory);
        expect(result.log).toContainEqual(expect.stringContaining('Matt and Jay from the future'));
    });

    it("God's Plan gives you $10,000", () => {
        const base = make_state({ cash: 500 });
        const start = find_travel(base, 'scarborough', (result) => result.event === 'gods_plan');
        const result = travel(start, 'scarborough');

        expect(result.cash).toBe(start.cash + 10000);
        expect(result.log).toContainEqual(expect.stringContaining("God's Plan"));
    });

    it('never push cash, debt or inventory below zero, or inventory over capacity', () => {
        for (let rng_state = 0; rng_state < 2000; rng_state++) {
            for (const location of LOCATIONS) {
                const base = make_state({ rng_state, cash: 0, debt: 0, location: location.id === 'york' ? 'etobicoke' : 'york' });
                const state = travel(base, location.id);

                expect(state.cash).toBeGreaterThanOrEqual(0);
                expect(state.debt).toBeGreaterThanOrEqual(0);
                expect(carried(state)).toBeLessThanOrEqual(state.capacity);

                for (const quantity of Object.values(state.inventory)) expect(quantity).toBeGreaterThanOrEqual(0);
            }
        }
    });
});

describe('score', () => {
    it('is cash plus bank minus debt', () => {
        expect(score(make_state({ cash: 3000, bank: 2000, debt: 1000 }))).toBe(4000);
    });

    it('ignores anything still in your bag', () => {
        const base = make_state({ cash: 0, bank: 0, debt: 0 });

        expect(score({ ...base, inventory: { ...base.inventory, cocaine: 50 } })).toBe(0);
    });
});
