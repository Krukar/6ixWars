import type { GameEvent } from './types';

const PLACEHOLDER_IMAGE = '/images/events/placeholder.png';

export const EVENTS: GameEvent[] = [
    {
        id: 'karaoke_night',
        tier: 'low',
        title: 'Karaoke night',
        description: 'Your favourite dive bar is having karaoke night. Everyone wants weed.',
        image: PLACEHOLDER_IMAGE,
        locations: ['scarborough'],
        effects: [{ type: 'price', item: 'weed', multiplier: 2 }],
    },
    {
        id: 'found_cash',
        tier: 'low',
        title: 'Found cash',
        description: 'Someone left a wad of cash on the streetcar.',
        image: PLACEHOLDER_IMAGE,
        effects: [{ type: 'cash', amount: 250 }],
    },
    {
        id: 'hole_in_pocket',
        tier: 'low',
        title: 'Hole in your pocket',
        description: 'Some of your weed fell out on the way here.',
        image: PLACEHOLDER_IMAGE,
        effects: [{ type: 'inventory', item: 'weed', amount: -5 }],
    },
    {
        id: 'leafs_raptors_win',
        tier: 'medium',
        title: 'Leafs and Raptors win',
        description: 'Both teams won tonight and downtown is partying.',
        image: PLACEHOLDER_IMAGE,
        locations: ['old_toronto'],
        effects: [{ type: 'price', item: 'cocaine', multiplier: 2 }],
    },
    {
        id: 'loan_shark_mood',
        tier: 'medium',
        title: 'Good mood',
        description: "The loan shark's horse came in. He knocks some off what you owe.",
        image: PLACEHOLDER_IMAGE,
        effects: [{ type: 'debt', amount: -1000 }],
    },
    {
        id: 'tiff',
        tier: 'high',
        title: 'TIFF',
        description: 'The film festival is in town and King Street is packed.',
        image: PLACEHOLDER_IMAGE,
        locations: ['old_toronto'],
        effects: [{ type: 'price', item: 'cocaine', multiplier: 3 }],
    },
    {
        id: 'fan_expo',
        tier: 'high',
        title: 'Fan Expo',
        description: 'Fan Expo is on and you scored a giant tote bag.',
        image: PLACEHOLDER_IMAGE,
        locations: ['old_toronto'],
        effects: [
            { type: 'capacity', amount: 20 },
            { type: 'price', item: 'mdma', multiplier: 3 },
        ],
    },
    {
        id: 'anime_north',
        tier: 'high',
        title: 'Anime North',
        description: 'Anime North is on and everyone wants to stay up all weekend.',
        image: PLACEHOLDER_IMAGE,
        locations: ['etobicoke'],
        effects: [{ type: 'price', item: 'lsd', multiplier: 3 }],
    },
];
