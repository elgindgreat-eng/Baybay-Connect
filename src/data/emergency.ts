import type { AlertSeverity, EmergencyAlert, EvacuationCenter, Hotline, TransportAdvisory } from './types'

export const seedAlerts: EmergencyAlert[] = []

export const seedHotlines: Hotline[] = [
  { id: 'hl_911', name: 'National Emergency', display: '911', tel: '911', category: 'emergency', note: 'National emergency hotline', active: true, sortOrder: 1 },
  { id: 'hl_cdrrmo', name: 'CDRRMO Baybay', display: '053-563-9000', tel: '0535639000', category: 'disaster', note: 'City Disaster Risk Reduction & Management Office', active: true, sortOrder: 2 },
  { id: 'hl_pnp', name: 'PNP Baybay', display: '053-563-8110', tel: '0535638110', category: 'police', note: 'Baybay City Police Station', active: true, sortOrder: 3 },
  { id: 'hl_bfp', name: 'BFP Baybay', display: '053-563-8113', tel: '0535638113', category: 'fire', note: 'Bureau of Fire Protection', active: true, sortOrder: 4 },
  { id: 'hl_redcross', name: 'Red Cross', display: '143', tel: '143', category: 'medical', note: 'Philippine Red Cross', active: true, sortOrder: 5 },
]

export const seedEvacuationCenters: EvacuationCenter[] = [
  { id: 'evac_1', name: 'Baybay City Sports Complex', barangay: 'Poblacion Zone 1', address: 'Poblacion Zone 1, Baybay City', capacity: 2000, contact: '053-563-9000', lat: 10.6778, lng: 124.8006, active: true, notes: 'Primary evacuation center' },
  { id: 'evac_2', name: 'Baybay National High School', barangay: 'Poblacion Zone 2', address: 'Poblacion Zone 2, Baybay City', capacity: 1500, contact: '053-563-9000', lat: 10.6785, lng: 124.8015, active: true, notes: 'Secondary evacuation center' },
]

export const seedAdvisories: TransportAdvisory[] = []
