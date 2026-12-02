import type { Item, Location } from './types';

export const ITEMS: Item[] = [
    { id: 'cocaine', name: 'Cocaine', minPrice: 15000, maxPrice: 30000 },
    { id: 'heroin', name: 'Heroin', minPrice: 5500, maxPrice: 13000 },
    { id: 'lsd', name: 'LSD', minPrice: 1000, maxPrice: 4500 },
    { id: 'weed', name: 'Weed', minPrice: 300, maxPrice: 900 },
    { id: 'mdma', name: 'MDMA', minPrice: 70, maxPrice: 250 },
    { id: 'shrooms', name: 'Shrooms', minPrice: 10, maxPrice: 60 },
];

export const LOCATIONS: Location[] = [
    { id: 'old_toronto', name: 'Old Toronto' },
    { id: 'etobicoke', name: 'Etobicoke' },
    { id: 'scarborough', name: 'Scarborough' },
    { id: 'north_york', name: 'North York' },
    { id: 'york', name: 'York' },
    { id: 'east_york', name: 'East York' },
];

export const START = {
    days: 30,
    cash: 2000,
    debt: 5500,
    capacity: 100,
    daily_interest: 0.1,
    bank_interest: 0.02,
} as const;
