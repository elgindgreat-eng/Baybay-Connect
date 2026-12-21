import type { Department, Role, Service, User } from './types'

export const departments: Department[] = [
  { id: 'pws', name: 'Public Works & Highways', short: 'PWS', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'menro', name: 'Environment & Natural Resources', short: 'MENRO', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'cdrrmo', name: 'Disaster Risk Reduction & Management', short: 'CDRRMO', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'cswdo', name: 'Social Welfare & Development', short: 'CSWDO', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'bplo', name: 'Business Permits & Licensing', short: 'BPLO', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'assessor', name: "City Assessor's Office", short: 'Assessor', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'civil', name: "Civil Registrar's Office", short: 'Civil Registrar', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'health', name: 'City Health Office', short: 'Health', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'tourism', name: 'City Tourism Office', short: 'Tourism', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
  { id: 'mayor', name: "Mayor's Office", short: 'Mayor', head: 'Not assigned', personnel: 0, open: 0, resolved: 0, avgDays: 0, satisfaction: 0 },
]

export const SYSTEM_ADMIN_EMAIL = 'admin@baybaycity.gov.ph'

export const demoAccounts = [
  { label: 'System Admin', name: 'System Administrator', email: SYSTEM_ADMIN_EMAIL, role: 'system_admin', note: 'Full city dashboard' },
]

const allPrefs = { email: true, sms: false, browser: true, serviceUpdates: true, reportUpdates: true, announcements: true }

// Each department has its own secure administrator account and field personnel account.
export const departmentAccounts = departments.map((dept) => ({
  departmentId: dept.id,
  name: `${dept.short} Admin`,
  email: `${dept.id}@baybaycity.gov.ph`,
  password: `Baybay-${dept.id.toUpperCase()}-2026`,
}))

export const personnelAccounts = departments.map((dept) => ({
  departmentId: dept.id,
  name: `${dept.short} Personnel`,
  email: `${dept.id}.personnel@baybaycity.gov.ph`,
  password: `Staff-${dept.id.toUpperCase()}-2026`,
}))

export const seedUsers: User[] = [
  {
    id: 'u_system_admin', name: 'System Administrator', email: SYSTEM_ADMIN_EMAIL, mobile: '', password: 'Baybayadmin2026',
    role: 'system_admin', departmentId: 'mayor', barangay: 'Poblacion Zone 1', address: 'City Hall, Poblacion, Baybay City', verifiedEmail: true, verifiedMobile: true,
    active: true, createdAt: '2026-01-05T08:00:00+08:00', savedServices: [], prefs: { ...allPrefs },
  },
  ...departmentAccounts.map((account, index): User => ({
    id: `u_dept_${account.departmentId}`, name: account.name, email: account.email, mobile: '', password: account.password,
    role: 'department_admin', departmentId: account.departmentId, barangay: 'Poblacion Zone 1', address: 'City Hall, Poblacion, Baybay City',
    verifiedEmail: true, verifiedMobile: true, active: true, createdAt: `2026-01-06T08:0${index}:00+08:00`, savedServices: [], prefs: { ...allPrefs },
  })),
  ...personnelAccounts.map((account, index): User => ({
    id: `u_personnel_${account.departmentId}`, name: account.name, email: account.email, mobile: '', password: account.password,
    role: 'personnel', departmentId: account.departmentId, barangay: 'Poblacion Zone 1', address: 'City Hall, Poblacion, Baybay City',
    verifiedEmail: true, verifiedMobile: true, active: true, createdAt: `2026-01-07T08:0${index}:00+08:00`, savedServices: [], prefs: { ...allPrefs },
  })),
]

const applicantFields = [
  { name: 'purpose', label: 'Purpose of request', type: 'textarea' as const, required: true, placeholder: 'Tell the office why you need this document or service.' },
]

export const services: Service[] = [
  { id: 'business-permit', slug: 'business-permit', name: 'Business Permit & Licensing', category: 'Business', icon: 'Briefcase', summary: 'New permits, renewals, and licensing guidance for businesses in Baybay City.', description: 'Start a new business permit or renew an existing one. Submit your details online, upload a clear photo of your current permit or DTI/SEC registration, and book an appointment for verification. This shows the full request flow; actual fees and requirements are confirmed by the BPLO.', departmentId: 'bplo', fee: 'Based on capital', processingTime: '3–7 working days', office: 'Business Permits & Licensing Office, City Hall', hours: 'Mon–Fri, 8:00 AM–5:00 PM', online: true, appointmentRequired: false, popular: true, requirements: ['DTI, SEC, or CDA registration', 'Barangay clearance', 'Contract of lease or land title', 'Valid government ID', 'Previous permit (for renewal)', 'Proof of tax payment'], steps: ['Submit the online request and upload supporting documents.', 'BPLO reviews your application and sends any missing requirements.', 'Pay assessed fees at the City Treasurer’s Office.', 'Claim your permit or download the notice of approval.'], fields: [ { name: 'businessName', label: 'Registered business name', type: 'text', required: true, placeholder: 'e.g., Seaside Coffee House' }, { name: 'registrationNo', label: 'DTI / SEC / CDA registration no.', type: 'text', required: true, placeholder: 'e.g., BN-2026-001234' }, { name: 'requestType', label: 'Request type', type: 'select', required: true, options: ['New business permit', 'Renewal', 'Amendment', 'Closure'] }, { name: 'businessAddress', label: 'Business address', type: 'text', required: true, placeholder: 'Street, barangay, Baybay City' }, ...applicantFields ] },
]

export function findService(idOrSlug: string) { return services.find((service) => service.id === idOrSlug || service.slug === idOrSlug) }
export function findDepartment(id?: string) { return departments.find((dept) => dept.id === id) }
export const departmentFunctions: Record<string, string> = { pws: 'Roads, drainage, streetlights, water, and public facilities', menro: 'Garbage collection and environmental protection', cdrrmo: 'Disaster response, traffic, and emergency management', cswdo: 'Senior citizen, PWD, and social welfare services', bplo: 'Business permits and licensing', assessor: 'Real property tax and assessment', civil: 'Civil registry records', health: 'City health services', tourism: 'Tourist destinations and visitor information', mayor: 'Barangay clearance, scholarships, employment, and appointments' }
export function departmentFunction(id?: string) { return id ? departmentFunctions[id] ?? '' : '' }
export function roleLabelFor(role: Role, departmentId?: string) {
  if (role === 'personnel' || role === 'department_admin') {
    const dept = findDepartment(departmentId)
    if (dept) return `${dept.short} ${role === 'personnel' ? 'Personnel' : 'Admin'}`
  }
  if (role === 'barangay_admin') return 'Barangay Administrator'
  if (role === 'barangay_staff') return 'Barangay Staff'
  const labels: Record<Role, string> = {
    visitor: 'Visitor', resident: 'Resident', personnel: 'Government personnel',
    department_admin: 'Department admin', system_admin: 'System administrator',
    barangay_admin: 'Barangay Administrator', barangay_staff: 'Barangay Staff',
  }
  return labels[role]
}
