export type ItemId = 'cocaine' | 'heroin' | 'lsd' | 'weed' | 'mdma' | 'shrooms';
export type LocationId = 'old_toronto' | 'etobicoke' | 'scarborough' | 'north_york' | 'york' | 'east_york';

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
    status: 'playing' | 'game_over';
    day: number;
    location: LocationId;
    cash: number;
    debt: number;
    bank: number;
    capacity: number;
    inventory: Record<ItemId, number>;
    prices: Partial<Record<ItemId, number>>;
    rng_state: number;
    log: string[];
}
