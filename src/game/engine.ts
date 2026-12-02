// This file is handled entirely by Claude (I only asked for stylistic changes)
import { ITEMS, LOCATIONS, START } from './data';
import { format_money } from './format';
import type { GameState, ItemId, LocationId } from './types';

const SELL_CHANCE = 0.75;

/* ====================
    Private
==================== */

/* ====================
    Adds a day of interest to a whole-dollar amount, rounding the interest up to the next dollar so small balances still earn (or owe) something.
==================== */
const add_interest = (amount: number, rate: number): number => amount + Math.ceil(Math.round(amount * rate * 100) / 100);

/* ====================
    Hashes a seed string into a 32-bit integer (FNV-1a) to start the PRNG.
==================== */
const hash_seed = (seed: string): number => {
    let hash = 0x811c9dc5;

    for (const char of seed) {
        hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
    }

    return hash >>> 0;
};

/* ====================
    Returns true if the quantity is a positive whole number.
==================== */
const is_valid_quantity = (quantity: number): boolean => Number.isInteger(quantity) && quantity > 0;

/* ====================
    Returns an item's display name, falling back to its id.
==================== */
const item_name = (item: ItemId): string => ITEMS.find((entry) => entry.id === item)?.name ?? item;

/* ====================
    Returns a location's display name, falling back to its id.
==================== */
const location_name = (location: LocationId): string => LOCATIONS.find((entry) => entry.id === location)?.name ?? location;

/* ====================
    Adds a line to the log, prefixed with the state's current day.
==================== */
const log_event = (state: GameState, message: string): GameState => ({ ...state, log: [...state.log, `Day ${state.day}: ${message}`] });

/* ====================
    Rolls a new market: each item has a SELL_CHANCE of being for sale, at a random price within its min/max range.
==================== */
const roll_prices = (rng_state: number): { prices: Partial<Record<ItemId, number>>; rng_state: number } => {
    const prices: Partial<Record<ItemId, number>> = {};

    let state = rng_state;

    for (const item of ITEMS) {
        const sold = next_random(state);
        const price = next_random(sold.state);

        state = price.state;

        if (sold.value < SELL_CHANCE) {
            prices[item.id] = item.min_price + Math.floor(price.value * (item.max_price - item.min_price + 1));
        }
    }

    return { prices, rng_state: state };
};

/* ====================
    Public
==================== */

/* ====================
    Buys a quantity of an item at the current price if it's for sale and the player has the cash and space.
==================== */
export const buy = (state: GameState, item: ItemId, quantity: number): GameState => {
    const price = state.prices[item];

    if (state.status !== 'playing' || price === undefined || !is_valid_quantity(quantity)) return state;

    if (price * quantity > state.cash || carried(state) + quantity > state.capacity) return state;

    const next = {
        ...state,
        cash: state.cash - price * quantity,
        inventory: { ...state.inventory, [item]: state.inventory[item] + quantity },
    };

    return log_event(next, `Bought ${quantity} ${item_name(item)} for ${format_money(price * quantity)}`);
};

/* ====================
    Returns the total number of units currently in the player's inventory.
==================== */
export const carried = (state: GameState): number => Object.values(state.inventory).reduce((total, quantity) => total + quantity, 0);

/* ====================
    Moves an amount of cash into the bank if the player has that much cash.
==================== */
export const deposit = (state: GameState, amount: number): GameState => {
    if (state.status !== 'playing' || !is_valid_quantity(amount) || amount > state.cash) return state;

    return log_event({ ...state, cash: state.cash - amount, bank: state.bank + amount }, `Deposited ${format_money(amount)}`);
};

/* ====================
    Creates a fresh game from a seed string, at the starting location with starting cash, debt and an initial market.
==================== */
export const new_game = (seed: string): GameState => {
    const market = roll_prices(hash_seed(seed));

    return {
        seed,
        status: 'playing',
        day: 1,
        location: START.location,
        cash: START.cash,
        debt: START.debt,
        bank: 0,
        capacity: START.capacity,
        inventory: Object.fromEntries(ITEMS.map((item) => [item.id, 0])) as Record<ItemId, number>,
        prices: market.prices,
        rng_state: market.rng_state,
        log: [],
    };
};

/* ====================
    Seeded PRNG (mulberry32): returns a value in [0, 1) and the next state.
==================== */
export const next_random = (state: number): { value: number; state: number } => {
    const next = (state + 0x6d2b79f5) | 0;

    let t = Math.imul(next ^ (next >>> 15), next | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;

    return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, state: next };
};

/* ====================
    Pays an amount of cash toward the debt if the player has that much cash and owes at least that much.
==================== */
export const repay = (state: GameState, amount: number): GameState => {
    if (state.status !== 'playing' || !is_valid_quantity(amount) || amount > state.cash || amount > state.debt) return state;

    return log_event({ ...state, cash: state.cash - amount, debt: state.debt - amount }, `Paid ${format_money(amount)} to the loan shark`);
};

/* ====================
    Sells a quantity of an item at the current price if it's for sale and the player has enough.
==================== */
export const sell = (state: GameState, item: ItemId, quantity: number): GameState => {
    const price = state.prices[item];

    if (state.status !== 'playing' || price === undefined || !is_valid_quantity(quantity)) return state;

    if (quantity > state.inventory[item]) return state;

    const next = {
        ...state,
        cash: state.cash + price * quantity,
        inventory: { ...state.inventory, [item]: state.inventory[item] - quantity },
    };

    return log_event(next, `Sold ${quantity} ${item_name(item)} for ${format_money(price * quantity)}`);
};

/* ====================
    Moves to a new location: advances the day, compounds debt and bank interest and rolls a new market, or ends the game on the last day.
==================== */
export const travel = (state: GameState, to: LocationId): GameState => {
    if (state.status !== 'playing' || to === state.location) return state;

    if (state.day >= START.days) return { ...state, status: 'game_over' };

    const market = roll_prices(state.rng_state);

    const next = {
        ...state,
        day: state.day + 1,
        location: to,
        debt: add_interest(state.debt, START.daily_interest),
        bank: add_interest(state.bank, START.bank_interest),
        prices: market.prices,
        rng_state: market.rng_state,
    };

    return log_event(next, `Travelled to ${location_name(to)}`);
};

/* ====================
    Moves an amount out of the bank into cash if the bank holds that much.
==================== */
export const withdraw = (state: GameState, amount: number): GameState => {
    if (state.status !== 'playing' || !is_valid_quantity(amount) || amount > state.bank) return state;

    return log_event({ ...state, cash: state.cash + amount, bank: state.bank - amount }, `Withdrew ${format_money(amount)}`);
};
