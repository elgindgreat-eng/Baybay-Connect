import type { EmergencyAlert, EvacuationCenter, Faq, Hotline, PreparednessGuide } from './types'

// alerts were removed. Alerts start empty and are published by the system admin.
export const seedAlerts: EmergencyAlert[] = []

// evacuation centers were removed. Centers start empty and are added by the LGU.
export const evacuationCenters: EvacuationCenter[] = []

export const hotlines: Hotline[] = [
  { id: 'h-1', name: 'National Emergency Hotline', number: '911', display: '911', category: 'National', description: 'Police, fire, and medical emergency response. Free and available nationwide.', verified: true },
  { id: 'h-2', name: 'Philippine Red Cross', number: '143', display: '143', category: 'Medical', description: 'Emergency medical services, ambulance, and blood requests.', verified: true },
  { id: 'h-3', name: "Citizens' Complaint Hotline", number: '8888', display: '8888', category: 'Government', description: 'National hotline for complaints and concerns about government services.', verified: true },

]

export const preparednessGuides: PreparednessGuide[] = [
  {
    id: 'guide-1', title: 'Build a family Go Bag', icon: 'Backpack', summary: 'Prepare a bag you can carry in five minutes.',
    steps: ['Pack at least three days of water and ready-to-eat food.', 'Add a flashlight, extra batteries, power bank, and whistle.', 'Keep copies of IDs, birth certificates, and emergency contacts in a waterproof pouch.', 'Include maintenance medicines, a first aid kit, and hygiene items.', 'Add a small amount of cash, a blanket, and clothes for each family member.', 'Check the bag every three months and replace expired items.'],
  },
  {
    id: 'guide-2', title: 'Before a typhoon or heavy rain', icon: 'CloudRain', summary: 'Reduce risk before the weather gets worse.',
    steps: ['Monitor official PAGASA and CDRRMO advisories. alerts on this app are not official bulletins.', 'Clear gutters and canals near your home of leaves and trash.', 'Trim loose branches and secure roofs, signboards, and light materials.', 'Charge phones and power banks. Prepare a battery radio.', 'Know your nearest evacuation center and the safest route to reach it.', 'Move documents and valuables to higher ground.'],
  },
  {
    id: 'guide-3', title: 'During flooding', icon: 'Waves', summary: 'Never cross floodwater. Move to higher ground early.',
    steps: ['Evacuate early when local officials advise it. Do not wait for water to enter your home.', 'Never walk, swim, or drive through floodwater. Six inches of moving water can knock you down.', 'Avoid contact with floodwater to reduce the risk of leptospirosis and other illness.', 'Turn off electricity only if it is safe to reach the main switch without stepping in water.', 'Bring your Go Bag and help children, older adults, and persons with disabilities.'],
  },
  {
    id: 'guide-4', title: 'After a disaster', icon: 'Home', summary: 'Stay safe while cleaning up and checking on others.',
    steps: ['Return home only when authorities say it is safe.', 'Check for gas leaks, damaged wiring, and weak walls before entering.', 'Use a flashlight, not candles or open flames, until you are sure there is no gas leak.', 'Wear boots and gloves when cleaning mud and debris.', 'Boil drinking water if the supply may be contaminated.', 'Report fallen trees, damaged roads, and safety hazards through Report to Baybay.'],
  },
  {
    id: 'guide-5', title: 'Coastal and water safety', icon: 'LifeBuoy', summary: 'Enjoy the sea and rivers responsibly.',
    steps: ['Check the weather and water conditions before swimming or boating.', 'Wear a life vest on small boats and when doing water activities.', 'Supervise children at all times near the shore.', 'Never swim after drinking alcohol or right after a heavy meal.', 'In a water emergency, call 911 or the Coast Guard. Do not put yourself at risk to rescue others.'],
  },
]

export const faqs: Faq[] = [
  { category: 'Getting started', q: 'What is Baybay GO?', a: 'Baybay GO is a mobile-first web platform that brings city services, community reporting, transport, tourism, and emergency information into one place. This build is a demonstration. It is not yet an official City Government of Baybay service.' },
  { category: 'Getting started', q: 'Do I need an account to use the app?', a: 'No. Visitors can read announcements, explore tourism spots, check transport routes, and view emergency information without signing in. An account is needed to submit requests, track personal history, save services, and receive personal updates.' },
  { category: 'Accounts', q: 'How do I get an account?', a: 'Create a resident account from the Sign In page. A system administrator manages staff roles and account access.' },
  { category: 'Accounts', q: 'Is my personal data private?', a: 'In this demo, data stays in your browser storage. In a production deployment, the included Supabase schema uses row-level security so residents see only their own records and authorized staff see only the records their role allows. The design follows the data minimization and access principles of the Philippine Data Privacy Act of 2012.' },
  { category: 'E-Services', q: 'How long does a service request take?', a: 'Each service page shows an estimated processing time. These are values. Actual timelines depend on the office and on complete document submission. You can follow every status change from the Track page.' },
  { category: 'E-Services', q: 'Can I book an appointment?', a: 'Yes. Some services require an appointment, and others offer it as an option. Choose a weekday and a time slot while submitting your request. The appointment appears on your tracking page and in your profile.' },
  { category: 'Reports', q: 'How do I report a local issue?', a: 'Sign in, open Report to Baybay, and select New Report. Choose a category, add a title and description, pin your location, attach a photo or video, and submit. You will get a reference number such as RPT-2026-1042.' },
  { category: 'Reports', q: 'What do the report statuses mean?', a: 'Submitted means we received your form. Received means the city desk acknowledged it. Under Review means a department is checking it. In Progress means work is underway. Resolved means the department has closed the issue with a note.' },
  { category: 'Emergency', q: 'Can I use this app for a real emergency?', a: 'No. This does not dispatch responders. In a real emergency, call 911. City-specific hotline numbers are marked as entries and are not dialable.' },
  { category: 'Transport and tourism', q: 'Are fares and schedules real?', a: 'No. Fares, routes, travel times, destinations, and businesses are realistic data for development. Confirm actual fares and schedules with terminal operators and local tourism offices.' },
  { category: 'Access and privacy', q: 'How do I request a copy or correction of my data?', a: 'In a production deployment, contact the City Data Protection Officer. In this demo, you can edit your profile, export your own records from your profile, or reset the data with the Reset button in the footer.' },
]
