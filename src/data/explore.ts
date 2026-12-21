import type { Destination } from './types'

export const destinations: Destination[] = [
  { id: 'dest_1', name: 'Baybay Beach', category: 'Beach', address: 'Baybay City, Leyte', lat: 10.6778, lng: 124.8006, tagline: 'Sandy shores and sunset views', description: 'A beautiful beach destination in Baybay City.', travelTime: '15 min', bestTime: 'Sunset', fee: 'Free', image: '/images/dest-beach.webp' },
  { id: 'dest_2', name: 'Maasin Falls', category: 'Nature', address: 'Baybay City, Leyte', lat: 10.68, lng: 124.805, tagline: 'Crystal clear waters', description: 'A stunning waterfall nestled in the mountains.', travelTime: '45 min', bestTime: 'Morning', fee: '₱20', image: '/images/dest-falls.webp' },
]

export const seedDestinations = destinations
