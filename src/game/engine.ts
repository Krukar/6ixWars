// This file is handled entirely by Claude (I only asked for stylistic changes)
import { EVENT_WEIGHTS, ITEMS, LOCATIONS, POLICE, START } from './data';
import { EVENTS } from './events';
import { format_money } from './format';
import type { EventEffect, EventTier, GameEvent, GameState, Item, ItemId, LocationId, PoliceChoice } from './types';

const SELL_CHANCE = 0.75;

/* ====================
    Private
==================== */

/* ====================
    Adds a day of interest to a whole-dollar amount, rounding the interest up to the next dollar so small balances still earn (or owe) something.
==================== */
const add_interest = (amount: number, rate: number): number => amount + Math.ceil(Math.round(amount * rate * 100) / 100);

/* ====================
    Applies one event effect to the state. Cash, debt and inventory never go below zero, inventory never goes over capacity, capacity never drops below what's carried, and a price effect puts the item on sale if it isn't already.
==================== */
const apply_effect = (state: GameState, effect: EventEffect): GameState => {
    switch (effect.type) {
        case 'capacity':
            return { ...state, capacity: Math.max(carried(state), state.capacity + effect.amount) };

        case 'cash':
            return { ...state, cash: Math.max(0, state.cash + effect.amount) };

        case 'debt':
            return { ...state, debt: Math.max(0, state.debt + effect.amount) };

        case 'inventory': {
            const space = state.capacity - carried(state);
            const quantity = Math.max(0, state.inventory[effect.item] + Math.min(effect.amount, space));

            return { ...state, inventory: { ...state.inventory, [effect.item]: quantity } };
        }

        case 'price': {
            const item = ITEMS.find((entry) => entry.id === effect.item);

            if (!item) return state;

            const current = state.prices[item.id];
            const roll = next_random(state.rng_state);

            const base = current ?? random_price(item, roll.value);
            const rng_state = current === undefined ? roll.state : state.rng_state;

            return { ...state, prices: { ...state.prices, [item.id]: Math.max(1, Math.round(base * effect.multiplier)) }, rng_state };
        }
    }
};

/* ====================
    Returns an inventory holding zero of every item.
==================== */
const empty_inventory = (): Record<ItemId, number> => Object.fromEntries(ITEMS.map((item) => [item.id, 0])) as Record<ItemId, number>;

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
    Returns true if the event should be allowed to fire. An event with no effects is pure flavour (e.g. Matt and Jay's worthless future money) and always counts. Otherwise at least one effect must change the state: price effects always count; cash, debt, capacity and inventory effects only count if clamping doesn't leave the value where it was (e.g. losing weed when you have none).
==================== */
const has_effect = (state: GameState, event: GameEvent): boolean =>
    event.effects.length === 0 ||
    event.effects.some((effect) => {
        if (effect.type === 'price') return true;

        const next = apply_effect(state, effect);

        if (effect.type === 'inventory') return next.inventory[effect.item] !== state.inventory[effect.item];

        return next[effect.type] !== state[effect.type];
    });

/* ====================
    Returns true if the quantity is a positive whole number.
==================== */
const is_valid_quantity = (quantity: number): boolean => Number.isInteger(quantity) && quantity > 0;

/* ====================
    Returns an item's display name, falling back to its id.
==================== */
const item_name = (item: ItemId): string => ITEMS.find((entry) => entry.id === item)?.name ?? item;

/* ====================
    Returns how full the inventory is, from 0 (empty) to 1 (at capacity).
==================== */
const load_ratio = (state: GameState): number => carried(state) / state.capacity;

/* ====================
    Returns a location's display name, falling back to its id.
==================== */
const location_name = (location: LocationId): string => LOCATIONS.find((entry) => entry.id === location)?.name ?? location;

/* ====================
    Adds a line to the log, prefixed with the state's current day.
==================== */
const log_event = (state: GameState, message: string): GameState => ({ ...state, log: [...state.log, `Day ${state.day}: ${message}`] });

/* ====================
    Picks a tier (or 'none') from a set of weights, using a random value in [0, 1).
==================== */
const pick_tier = (weights: Record<EventTier | 'none', number>, value: number): EventTier | 'none' => {
    const total = Object.values(weights).reduce((sum, weight) => sum + weight, 0);

    let target = value * total;

    for (const [tier, weight] of Object.entries(weights) as [EventTier | 'none', number][]) {
        if (target < weight) return tier;

        target -= weight;
    }

    return 'none';
};

/* ====================
    Applies the outcome of a police choice to a state that's already back to playing. Bribe pays bribe_cost and keeps everything, run escapes with escape_chance or loses everything carried plus a POLICE.fine_rate share of cash, and surrender loses everything carried.
==================== */
const police_outcome = (state: GameState, choice: PoliceChoice): GameState => {
    if (choice === 'bribe') {
        const cost = bribe_cost(state);

        return log_event({ ...state, cash: state.cash - cost }, `Bribed the police with ${format_money(cost)}`);
    }

    if (choice === 'surrender') return log_event({ ...state, inventory: empty_inventory() }, 'Surrendered to the police and lost your stash');

    const roll = next_random(state.rng_state);

    if (roll.value < escape_chance(state)) return log_event({ ...state, rng_state: roll.state }, 'Outran the police');

    const fine = Math.ceil(state.cash * POLICE.fine_rate);
    const caught = { ...state, cash: state.cash - fine, inventory: empty_inventory(), rng_state: roll.state };

    return log_event(caught, fine > 0 ? `Caught running: lost your stash and paid a ${format_money(fine)} fine` : 'Caught running and lost your stash');
};

/* ====================
    Returns a random price within an item's min/max range, using a random value in [0, 1).
==================== */
const random_price = (item: Item, value: number): number => item.min_price + Math.floor(value * (item.max_price - item.min_price + 1));

/* ====================
    Rolls the day's event: picks a tier with EVENT_WEIGHTS (the sixth_day weights on every 6th day), then one event of that tier that can happen at the current location and would actually change something, and applies its effects.
==================== */
const roll_event = (state: GameState): GameState => {
    const weights = state.day % 6 === 0 ? EVENT_WEIGHTS.sixth_day : EVENT_WEIGHTS.normal;
    const tier_roll = next_random(state.rng_state);
    const tier = pick_tier(weights, tier_roll.value);

    const next = { ...state, rng_state: tier_roll.state };

    if (tier === 'none') return next;

    const eligible = EVENTS.filter((event) => event.tier === tier && (!event.locations || event.locations.includes(state.location)) && has_effect(state, event));
    const event_roll = next_random(next.rng_state);
    const event = eligible[Math.floor(event_roll.value * eligible.length)];

    if (!event) return next;

    const applied = event.effects.reduce(apply_effect, { ...next, event: event.id, rng_state: event_roll.state });

    return log_event(applied, event.title);
};

/* ====================
    Rolls for a police stop: the chance starts at POLICE.base_stop_chance and rises with the load, by up to POLICE.full_load_stop_chance at capacity.
==================== */
const roll_police = (state: GameState): GameState => {
    const roll = next_random(state.rng_state);
    const chance = POLICE.base_stop_chance + POLICE.full_load_stop_chance * load_ratio(state);

    const next = { ...state, rng_state: roll.state };

    if (roll.value >= chance) return next;

    return log_event({ ...next, status: 'police' }, 'Stopped by the police');
};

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
            prices[item.id] = random_price(item, price.value);
        }
    }

    return { prices, rng_state: state };
};

/* ====================
    Public
==================== */

/* ====================
    Borrows an amount from the loan shark, adding it to both cash and debt, as long as the debt stays at or under START.max_debt.
==================== */
export const borrow = (state: GameState, amount: number): GameState => {
    if (state.status !== 'playing' || !is_valid_quantity(amount) || amount > max_borrow(state)) return state;

    return log_event({ ...state, cash: state.cash + amount, debt: state.debt + amount }, `Borrowed ${format_money(amount)} from the loan shark`);
};

/* ====================
    Returns what bribing the police costs: POLICE.bribe_rate of the player's cash, but never less than POLICE.bribe_min.
==================== */
export const bribe_cost = (state: GameState): number => Math.max(POLICE.bribe_min, Math.ceil(state.cash * POLICE.bribe_rate));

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
    Returns the chance of outrunning the police: POLICE.base_escape_chance, lowered with the load by up to POLICE.full_load_escape_penalty at capacity.
==================== */
export const escape_chance = (state: GameState): number => POLICE.base_escape_chance - POLICE.full_load_escape_penalty * load_ratio(state);

/* ====================
    Returns how much more the loan shark will lend: whatever keeps the debt at or under START.max_debt. Zero once interest has pushed the debt past it.
==================== */
export const max_borrow = (state: GameState): number => Math.max(0, START.max_debt - state.debt);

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
        inventory: empty_inventory(),
        prices: market.prices,
        event: null,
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
    Resolves a police stop with the player's choice (bribe only if they can afford it), then rolls the day's event.
==================== */
export const resolve_police = (state: GameState, choice: PoliceChoice): GameState => {
    if (state.status !== 'police') return state;

    if (choice === 'bribe' && bribe_cost(state) > state.cash) return state;

    return roll_event(police_outcome({ ...state, status: 'playing' }, choice));
};

/* ====================
    Returns the player's score: cash plus bank minus debt. Anything still in the inventory counts for nothing.
==================== */
export const score = (state: GameState): number => state.cash + state.bank - state.debt;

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
    Moves to a new location: advances the day, compounds debt and bank interest, rolls a new market, then checks for police and, unless stopped, rolls the day's event. Ends the game on the last day.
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
        event: null,
        rng_state: market.rng_state,
    };

    const arrived = roll_police(log_event(next, `Travelled to ${location_name(to)}`));

    return arrived.status === 'playing' ? roll_event(arrived) : arrived;
};

/* ====================
    Moves an amount out of the bank into cash if the bank holds that much.
==================== */
export const withdraw = (state: GameState, amount: number): GameState => {
    if (state.status !== 'playing' || !is_valid_quantity(amount) || amount > state.bank) return state;

    return log_event({ ...state, cash: state.cash + amount, bank: state.bank - amount }, `Withdrew ${format_money(amount)}`);
};
