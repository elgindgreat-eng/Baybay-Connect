export * from './types'
export * from './core'
export * from './civic'
export * from './emergency'
export * from './explore'
export * from './governance'

export const barangays = [
  'Altavista', 'Ambacan', 'Amguhan', 'Ampihanon', 'Balao', 'Banahao', 'Biasong', 'Bidlinan',
  'Bitanhuan', 'Bubon', 'Buenavista', 'Bunga', 'Butigan', 'Candadam', 'Can-ipa', 'Caridad',
  'Ciabu', 'Cogon', 'Gaas', 'Gabas', 'Gacat', 'Guadalupe', 'Gubang', 'Hibunawan',
  'Higulo-an', 'Hilapnitan', 'Hipusngo', 'Igang', 'Imelda', 'Jaena', 'Kabalasan', 'Kabatuan',
  'Kabungaan', 'Kagumay', 'Kambonggan', 'Kansungka', 'Kantagnos', 'Kilim', 'Lintaon', 'Maganhan',
  'Mahayahay', 'Mailhi', 'Maitum', 'Makinhas', 'Mapgap', 'Marcos', 'Maslug', 'Matam-is',
  'Maybog', 'Maypatag', 'Monterico', 'Monteverde', 'Palhi', 'Pangasugan', 'Pansagan', 'Patag',
  'Plaridel', 'Poblacion Zone 1', 'Poblacion Zone 2', 'Poblacion Zone 3', 'Poblacion Zone 4',
  'Poblacion Zone 5', 'Poblacion Zone 6', 'Poblacion Zone 7', 'Poblacion Zone 8', 'Poblacion Zone 9',
  'Poblacion Zone 10', 'Poblacion Zone 11', 'Poblacion Zone 12', 'Poblacion Zone 13', 'Poblacion Zone 14',
  'Poblacion Zone 15', 'Poblacion Zone 16', 'Poblacion Zone 17', 'Poblacion Zone 18', 'Poblacion Zone 19',
  'Poblacion Zone 20', 'Poblacion Zone 21', 'Poblacion Zone 22', 'Poblacion Zone 23', 'Pomponan',
  'Punta', 'Saban', 'Sapa', 'San Agustin', 'San Isidro', 'San Juan', 'Santa Cruz', 'Sto. Rosario',
  'Villa Mag-aso', 'Villa Solidaridad', 'Zacarito',
]

export const issueCategories = [
  { value: 'Road Damage', icon: 'Construction', departmentId: 'pws', hint: 'Potholes, cracks, uneven or damaged roads' },
  { value: 'Flooding & Drainage', icon: 'Waves', departmentId: 'pws', hint: 'Clogged canals, standing water, drainage overflow' },
  { value: 'Garbage Collection', icon: 'Trash2', departmentId: 'menro', hint: 'Missed pickup, uncollected waste, illegal dumping' },
  { value: 'Streetlights', icon: 'Lightbulb', departmentId: 'pws', hint: 'Broken, dim, or flickering streetlights' },
  { value: 'Water Supply', icon: 'Droplets', departmentId: 'pws', hint: 'Low pressure, interruption, leaking pipes' },
  { value: 'Public Facilities', icon: 'Building2', departmentId: 'pws', hint: 'Damaged waiting sheds, railings, courts, signs' },
  { value: 'Traffic', icon: 'TrafficCone', departmentId: 'cdrrmo', hint: 'Congestion, illegal parking, blocked lanes' },
  { value: 'Public Safety', icon: 'ShieldAlert', departmentId: 'pws', hint: 'Broken guardrails, hazards, unsafe structures' },
  { value: 'Environmental Violation', icon: 'Leaf', departmentId: 'menro', hint: 'Illegal dumping, smoke, tree cutting, water pollution' },
] as const

export const reportStatuses = ['Submitted', 'Received', 'Under Review', 'In Progress', 'Resolved'] as const
export const applicationStatuses = ['Submitted', 'Under Review', 'Approved', 'Ready for Pickup', 'Completed', 'Rejected'] as const
