export type EventEffect =
    | { type: 'capacity'; amount: number }
    | { type: 'cash'; amount: number }
    | { type: 'debt'; amount: number }
    | { type: 'inventory'; item: ItemId; amount: number }
    | { type: 'price'; item: ItemId; multiplier: number };
export type EventTier = 'low' | 'medium' | 'high';

export type ItemId = 'cocaine' | 'heroin' | 'lsd' | 'weed' | 'mdma' | 'shrooms';

export type LocationId = 'old_toronto' | 'etobicoke' | 'scarborough' | 'north_york' | 'york' | 'east_york';

export type PoliceChoice = 'bribe' | 'run' | 'surrender';

export interface GameEvent {
    id: string;
    tier: EventTier;
    title: string;
    description: string;
    image: string;
    locations?: LocationId[];
    effects: EventEffect[];
}

export interface HighScore {
    score: number;
    seed: string;
    date: string;
    log: string[];
}

export interface Item {
    id: ItemId;
    name: string;
    min_price: number;
    max_price: number;
}

export interface Location {
    id: LocationId;
    name: string;
}

export interface GameState {
    seed: string;
    status: 'playing' | 'police' | 'game_over';
    day: number;
    location: LocationId;
    cash: number;
    debt: number;
    bank: number;
    capacity: number;
    inventory: Record<ItemId, number>;
    prices: Partial<Record<ItemId, number>>;
    event: string | null;
    rng_state: number;
    log: string[];
}
