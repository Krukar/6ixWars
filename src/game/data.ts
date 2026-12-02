import type { Item, Location } from './types';

export const ITEMS: Item[] = [
    { id: 'cocaine', name: 'Cocaine', min_price: 15000, max_price: 30000 },
    { id: 'heroin', name: 'Heroin', min_price: 5500, max_price: 13000 },
    { id: 'lsd', name: 'LSD', min_price: 1000, max_price: 4500 },
    { id: 'weed', name: 'Weed', min_price: 300, max_price: 900 },
    { id: 'mdma', name: 'MDMA', min_price: 70, max_price: 250 },
    { id: 'shrooms', name: 'Shrooms', min_price: 10, max_price: 60 },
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
    bank_interest: 0.02,
    capacity: 100,
    cash: 2000,
    daily_interest: 0.1,
    days: 30,
    debt: 5500,
    location: 'old_toronto',
} as const;
