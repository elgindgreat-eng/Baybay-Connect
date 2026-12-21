export type Theme = 'light' | 'dark'
export type Role = 'visitor' | 'resident' | 'personnel' | 'department_admin' | 'system_admin' | 'barangay_admin' | 'barangay_staff'
export type ReportStatus = 'Submitted' | 'Received' | 'Under Review' | 'In Progress' | 'Resolved'
export type ReportPriority = 'Low' | 'Medium' | 'High' | 'Critical'
export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Approved' | 'Ready for Pickup' | 'Completed' | 'Rejected'
export type AlertSeverity = 'info' | 'watch' | 'warning' | 'critical'
export type ToastTone = 'success' | 'error' | 'info'
export type NotificationType = 'system' | 'application' | 'report' | 'announcement' | 'emergency' | 'transport' | 'profile'

export interface Department {
  id: string
  name: string
  short: string
  head: string
  personnel: number
  open: number
  resolved: number
  avgDays: number
  satisfaction: number
}

export interface UserPrefs {
  email: boolean
  sms: boolean
  browser: boolean
  serviceUpdates: boolean
  reportUpdates: boolean
  announcements: boolean
}

export interface User {
  id: string
  name: string
  email: string
  mobile: string
  password: string
  role: Role
  departmentId?: string
  barangay: string
  address?: string
  photo?: string
  verifiedEmail: boolean
  verifiedMobile: boolean
  active: boolean
  createdAt: string
  savedServices: string[]
  prefs: UserPrefs
}

export interface UploadedFile {
  name: string
  size: number
  type: string
  dataUrl?: string
  storagePath?: string
}

export interface DocumentReview { name: string; decision: 'Approved' | 'Rejected' | 'Needs revision'; note?: string; at: string; by: string }

export interface Application {
  id: string
  ref: string
  serviceId: string
  serviceName: string
  departmentId: string
  userId: string
  applicantName: string
  email: string
  mobile: string
  address: string
  barangay: string
  purpose: string
  formData: Record<string, string>
  appointment?: { date: string; time: string; office: string }
  attachments: UploadedFile[]
  supportingDocs?: UploadedFile[]
  documentReviews?: DocumentReview[]
  status: ApplicationStatus
  assignedTo?: string
  submittedAt: string
  updatedAt: string
  timeline: TimelineEvent[]
}

export interface TimelineEvent { status: string; note: string; at: string; by?: string }

export interface Report {
  id: string
  ref: string
  category: Exclude<IssueCategory, 'Emergency'> | 'Emergency'
  title: string
  description: string
  lat: number
  lng: number
  address: string
  barangay: string
  status: ReportStatus
  priority: ReportPriority
  departmentId: string
  userId?: string
  reporterName: string
  reporterContact?: string
  createdAt: string
  updatedAt: string
  attachments: UploadedFile[]
  supportingDocs?: UploadedFile[]
  assignedTo?: string
  upvotes: number
  timeline: TimelineEvent[]
}

export interface Announcement {
  id: string
  title: string
  category: string
  excerpt: string
  body: string
  pinned: boolean
  date: string
  author?: string
  demo?: boolean
}

export interface EmergencyAlert {
  id: string
  title: string
  type: string
  severity: AlertSeverity
  message: string
  areas: string[]
  issuedAt: string
  active: boolean
  source?: string
}

export interface TransportAdvisory {
  id: string
  title: string
  detail: string
  routeId?: string
  severity: 'info' | 'warning' | 'critical'
  date: string
}

export interface AppNotification {
  id: string
  userId: string | 'all'
  title: string
  message: string
  type: NotificationType
  createdAt: string
  readBy: string[]
  link?: string
}

export interface ToastItem { id: string; tone: ToastTone; message: string }

export interface AuditEntry {
  id: string
  at: string
  actorId: string
  actorName: string
  actorRole: Role
  departmentId?: string
  action: string
  targetType: string
  targetRef: string
  detail: string
}

export interface Service {
  id: string
  slug: string
  name: string
  category: string
  icon: string
  summary: string
  description: string
  departmentId: string
  fee: string
  processingTime: string
  office: string
  hours: string
  online: boolean
  appointmentRequired: boolean
  popular: boolean
  requirements: string[]
  steps: string[]
  fields: ServiceField[]
}

export interface ServiceField {
  name: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'date'
  required: boolean
  placeholder?: string
  options?: string[]
}

export type IssueCategory = 'Road Damage' | 'Flooding & Drainage' | 'Garbage Collection' | 'Streetlights' | 'Water Supply' | 'Public Facilities' | 'Traffic' | 'Public Safety' | 'Environmental Violation' | 'Emergency'

export interface Destination {
  id: string
  name: string
  category: string
  address: string
  lat: number
  lng: number
  tagline: string
  description: string
  travelTime: string
  bestTime: string
  fee: string
  image: string
}

export interface BarangayProfile {
  id: string
  barangay: string
  population: number
  households: number
  area: string
  captain: string
  contact: string
  email: string
  officeAddress: string
  officeHours: string
  description: string
  updatedAt: string
  updatedBy?: string
}

export interface Resident {
  id: string
  barangay: string
  firstName: string
  lastName: string
  middleName?: string
  birthDate: string
  gender: 'Male' | 'Female' | 'Other'
  civilStatus: string
  nationality: string
  occupation: string
  contact: string
  email?: string
  address: string
  householdId?: string
  voter: boolean
  senior: boolean
  pwd: boolean
  active: boolean
  registeredAt: string
  registeredBy?: string
}

export interface Household {
  id: string
  barangay: string
  householdNo: string
  headName: string
  address: string
  members: { name: string; relation: string; age: number }[]
  incomeBracket: string
  createdAt: string
  updatedAt: string
}

export interface BarangayDocument {
  id: string
  ref: string
  barangay: string
  type: BarangayDocumentType
  residentName: string
  purpose?: string
  notes?: string
  status: 'Pending' | 'Approved' | 'Issued' | 'Released' | 'Rejected'
  createdAt: string
  createdBy?: string
  approvedBy?: string
  issuedAt?: string
}

export type BarangayDocumentType = 'Barangay Clearance' | 'Certificate of Residency' | 'Certificate of Indigency' | 'Business Permit Recommendation' | 'Barangay ID Endorsement' | 'Good Moral Certificate'

export interface BarangayBlotter {
  id: string
  ref: string
  barangay: string
  title: string
  description: string
  complainant: string
  respondent: string
  incidentDate: string
  incidentLocation: string
  status: 'Open' | 'Mediation' | 'Settled' | 'Escalated' | 'Closed'
  restricted: boolean
  createdAt: string
  recordedBy?: string
}

export interface BarangayAnnouncement {
  id: string
  barangay: string
  title: string
  body: string
  category: string
  pinned: boolean
  date: string
  author?: string
}

export interface BarangayOfficial {
  id: string
  barangay: string
  name: string
  position: string
  contact?: string
  email?: string
  photo?: string
  active: boolean
}

export interface SeniorPwdRecord {
  id: string
  barangay: string
  name: string
  type: 'Senior Citizen' | 'PWD'
  birthDate: string
  contact: string
  address: string
  guardian?: string
  notes?: string
  restricted: boolean
  registeredAt: string
}

export interface DisasterRecord {
  id: string
  barangay: string
  type: string
  description: string
  date: string
  status: 'Ongoing' | 'Resolved' | 'Monitoring'
  affectedHouseholds: number
  casualties: number
  createdAt: string
}

export interface DigitalCitizenId {
  id: string
  userId: string
  citizenNumber: string
  status: 'Active' | 'Pending' | 'Revoked' | 'Expired'
  issuedAt: string
  expiresAt: string
  photoDataUrl?: string
  verifiedResident: boolean
  verificationToken: string
  publicVerificationCode: string
  encryptedProfile: string
  consentId: string
  revokedReason?: string
  verifiedBy?: string
  verifiedAt?: string
  lastVerifiedAt?: string
}

export interface CitizenConsent {
  id: string
  userId: string
  purpose: string
  granted: boolean
  grantedAt: string
  revokedAt?: string
  version: string
}

export interface CitizenDocumentAuth {
  id: string
  citizenId: string
  userId: string
  documentRef: string
  documentType: string
  issuedAt: string
  authCode: string
  status: 'Issued' | 'Verified' | 'Expired'
  verifiedAt?: string
  verifiedBy?: string
}

export interface Business {
  id: string
  name: string
  category: string
  description: string
  address: string
  barangay: string
  contact: string
  email?: string
  website?: string
  hours: string
  lat: number
  lng: number
  photo?: string
  ownerId: string
  ownerName: string
  status: BusinessStatus
  verifiedBy?: string
  verifiedAt?: string
  createdAt: string
  updatedAt: string
}

export type BusinessStatus = 'Pending' | 'Verified' | 'Rejected'

export interface CityOfficial {
  id: string
  name: string
  position: string
  photo?: string
  displayOrder: number
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface Hotline {
  id: string
  name: string
  display: string
  tel: string
  category: 'emergency' | 'medical' | 'fire' | 'police' | 'disaster' | 'utility'
  note?: string
  active: boolean
  sortOrder: number
}

export interface EvacuationCenter {
  id: string
  name: string
  barangay: string
  address: string
  capacity: number
  contact?: string
  lat: number
  lng: number
  active: boolean
  notes?: string
}
