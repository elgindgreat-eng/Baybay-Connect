/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  barangays, destinations as seedDestinations, evacuationCenters as seedEvacuationCenters, findDepartment, findService, hotlines as seedHotlines, issueCategories, seedAlerts, seedAnnouncements, seedApplications, seedNotifications, seedReports, seedUsers,
  transportAdvisories as seedAdvisories,
} from '../data/seed'
import type {
  AlertSeverity, Announcement, AppNotification, Application, ApplicationStatus, AuditEntry,   BarangayAnnouncement, BarangayBlotter, BarangayDocument, BarangayDocumentType,
  BarangayOfficial, BarangayProfile, Business, BusinessStatus, CitizenConsent, CitizenDocumentAuth, CityOfficial, Destination, DigitalCitizenId, DisasterRecord, DocumentReview, EmergencyAlert, EvacuationCenter, Household, Hotline, IssueCategory,
  NotificationType, Report, ReportPriority, ReportStatus, Resident, Role, SeniorPwdRecord, Theme, ToastItem, TransportAdvisory, UploadedFile, User, UserPrefs,
} from '../data/types'
import { makeRef, uid } from '../lib/utils'
import { encryptProfile } from '../lib/crypto'

const KEYS = {
  users: 'bc_v2_users', session: 'bc_v2_session', theme: 'bc_v2_theme', applications: 'bc_v2_applications',
  reports: 'bc_v2_reports', announcements: 'bc_v2_announcements', alerts: 'bc_v2_alerts', notifications: 'bc_v2_notifications',
  voted: 'bc_v2_voted', advisories: 'bc_v2_advisories', audit: 'bc_v2_audit', destinations: 'bc_v2_destinations',
  barangayProfiles: 'bc_v2_barangay_profiles', residents: 'bc_v2_residents', households: 'bc_v2_households',
  barangayDocuments: 'bc_v2_barangay_documents', barangayBlotters: 'bc_v2_barangay_blotters',
  barangayAnnouncements: 'bc_v2_barangay_announcements', barangayOfficials: 'bc_v2_barangay_officials',
  seniorPwdRecords: 'bc_v2_senior_pwd', disasterRecords: 'bc_v2_disaster_records',
  citizenIds: 'bc_v2_citizen_ids', citizenConsents: 'bc_v2_citizen_consents', citizenDocumentAuths: 'bc_v2_citizen_doc_auths',
  businesses: 'bc_v2_businesses',
  cityOfficials: 'bc_v2_city_officials',
  hotlines: 'bc_v2_hotlines',
  evacuationCenters: 'bc_v2_evacuation_centers',
} as const

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage may be full or blocked. The in-memory keeps working.
  }
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export interface RegisterInput { name: string; email: string; mobile: string; barangay: string; password: string; photo?: string }
export interface ApplicationInput {
  serviceId: string
  formData: Record<string, string>
  purpose: string
  appointment?: { date: string; time: string; office: string }
  attachments: UploadedFile[]
}
export interface ReportInput {
  category: Exclude<IssueCategory, 'Emergency'>
  title: string
  description: string
  lat: number
  lng: number
  address: string
  barangay: string
  priority: ReportPriority
  attachments: UploadedFile[]
}
export interface EmergencyInput {
  emergencyType: string
  name: string
  contact: string
  barangay: string
  address: string
  description: string
  lat?: number
  lng?: number
}

interface AppContextValue {
  theme: Theme
  toggleTheme: () => void
  users: User[]
  currentUser: User | null
  isStaff: boolean
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: User }
  logout: () => void
  register: (input: RegisterInput) => { ok: boolean; error?: string; user?: User }
  verifyAccount: () => void
  resetPassword: (email: string, newPassword: string) => { ok: boolean; error?: string }
  updateProfile: (patch: Partial<Pick<User, 'name' | 'mobile' | 'barangay' | 'address' | 'photo'>>) => void
  updatePrefs: (patch: Partial<UserPrefs>) => void
  toggleSaved: (serviceId: string) => boolean
  applications: Application[]
  reports: Report[]
  votedReports: string[]
  upvoteReport: (id: string) => void
  submitApplication: (input: ApplicationInput) => Application | null
  submitReport: (input: ReportInput) => Report | null
  submitEmergency: (input: EmergencyInput) => Report
  updateApplication: (id: string, patch: { status?: ApplicationStatus; note?: string }) => void
  updateReport: (id: string, patch: { status?: ReportStatus; departmentId?: string; priority?: ReportPriority; note?: string }) => void
  announcements: Announcement[]
  addAnnouncement: (input: Omit<Announcement, 'id' | 'date' | 'demo'>) => void
  togglePinAnnouncement: (id: string) => void
  deleteAnnouncement: (id: string) => void
  alerts: EmergencyAlert[]
  addAlert: (input: { title: string; type: EmergencyAlert['type']; severity: AlertSeverity; message: string; areas: string[] }) => void
  toggleAlert: (id: string) => void
  deleteAlert: (id: string) => void
  notifications: AppNotification[]
  visibleNotifications: AppNotification[]
  unreadCount: number
  markNotificationRead: (id: string) => void
  markAllRead: () => void
  updateUserRole: (userId: string, role: Role, departmentId?: string) => void
  toggleUserActive: (userId: string) => void
  assignApplication: (id: string, userId: string | null) => void
  reviewApplicationDocument: (appId: string, docName: string, decision: DocumentReview['decision'], note?: string) => void
  addApplicationDocument: (appId: string, file: UploadedFile) => void
  assignReport: (id: string, userId: string | null) => void
  addReportDocument: (id: string, file: UploadedFile) => void
  auditLog: AuditEntry[]
  recordDepartmentReport: (departmentId: string | undefined, detail: string) => void
  destinations: Destination[]
  addDestination: (input: Omit<Destination, 'id'>) => Destination | null
  updateDestination: (id: string, patch: Partial<Omit<Destination, 'id'>>) => Destination | null
  deleteDestination: (id: string) => boolean
  barangayProfiles: BarangayProfile[]
  upsertBarangayProfile: (input: Omit<BarangayProfile, 'id' | 'updatedAt'> & { id?: string }) => BarangayProfile | null
  deleteBarangayProfile: (id: string) => boolean
  residents: Resident[]
  addResident: (input: Omit<Resident, 'id' | 'registeredAt'>) => Resident | null
  updateResident: (id: string, patch: Partial<Omit<Resident, 'id'>>) => Resident | null
  deleteResident: (id: string) => boolean
  households: Household[]
  addHousehold: (input: Omit<Household, 'id' | 'createdAt' | 'updatedAt'>) => Household | null
  updateHousehold: (id: string, patch: Partial<Omit<Household, 'id'>>) => Household | null
  deleteHousehold: (id: string) => boolean
  barangayDocuments: BarangayDocument[]
  addBarangayDocument: (input: Omit<BarangayDocument, 'id' | 'ref' | 'createdAt'>) => BarangayDocument | null
  requestBarangayDocument: (type: BarangayDocumentType, purpose?: string, notes?: string) => BarangayDocument | null
  updateBarangayDocument: (id: string, patch: Partial<Omit<BarangayDocument, 'id'>>) => BarangayDocument | null
  deleteBarangayDocument: (id: string) => boolean
  barangayBlotters: BarangayBlotter[]
  addBarangayBlotter: (input: Omit<BarangayBlotter, 'id' | 'ref' | 'createdAt'>) => BarangayBlotter | null
  updateBarangayBlotter: (id: string, patch: Partial<Omit<BarangayBlotter, 'id'>>) => BarangayBlotter | null
  deleteBarangayBlotter: (id: string) => boolean
  barangayAnnouncements: BarangayAnnouncement[]
  addBarangayAnnouncement: (input: Omit<BarangayAnnouncement, 'id' | 'date'>) => BarangayAnnouncement | null
  updateBarangayAnnouncement: (id: string, patch: Partial<Omit<BarangayAnnouncement, 'id'>>) => BarangayAnnouncement | null
  deleteBarangayAnnouncement: (id: string) => boolean
  barangayOfficials: BarangayOfficial[]
  addBarangayOfficial: (input: Omit<BarangayOfficial, 'id'>) => BarangayOfficial | null
  updateBarangayOfficial: (id: string, patch: Partial<Omit<BarangayOfficial, 'id'>>) => BarangayOfficial | null
  deleteBarangayOfficial: (id: string) => boolean
  seniorPwdRecords: SeniorPwdRecord[]
  addSeniorPwdRecord: (input: Omit<SeniorPwdRecord, 'id' | 'registeredAt'>) => SeniorPwdRecord | null
  updateSeniorPwdRecord: (id: string, patch: Partial<Omit<SeniorPwdRecord, 'id'>>) => SeniorPwdRecord | null
  deleteSeniorPwdRecord: (id: string) => boolean
  disasterRecords: DisasterRecord[]
  addDisasterRecord: (input: Omit<DisasterRecord, 'id' | 'createdAt'>) => DisasterRecord | null
  updateDisasterRecord: (id: string, patch: Partial<Omit<DisasterRecord, 'id'>>) => DisasterRecord | null
  deleteDisasterRecord: (id: string) => boolean
  citizenIds: DigitalCitizenId[]
  citizenConsents: CitizenConsent[]
  citizenDocumentAuths: CitizenDocumentAuth[]
  createCitizenId: (input: { userId: string; photoDataUrl?: string; consent: boolean }) => Promise<DigitalCitizenId | null>
  updateCitizenId: (id: string, patch: Partial<Pick<DigitalCitizenId, 'photoDataUrl' | 'status'>>) => DigitalCitizenId | null
  revokeCitizenId: (id: string, reason?: string) => boolean
  grantCitizenConsent: (userId: string, purpose: string) => CitizenConsent
  revokeCitizenConsent: (id: string) => boolean
  hasCitizenConsent: (userId: string, purpose: string) => boolean
  verifyCitizenId: (id: string, verified: boolean, verifiedBy?: string) => DigitalCitizenId | null
  createDocumentAuth: (input: { citizenId: string; documentRef: string; documentType: string }) => CitizenDocumentAuth | null
  verifyDocumentAuth: (authCode: string) => CitizenDocumentAuth | null
  findCitizenIdByToken: (token: string) => DigitalCitizenId | undefined
  findCitizenIdByUser: (userId: string) => DigitalCitizenId | undefined
  canManageCitizenId: (userId?: string) => boolean
  canVerifyCitizenId: () => boolean
  businesses: Business[]
  addBusiness: (input: Omit<Business, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'verifiedBy' | 'verifiedAt'> & { status?: BusinessStatus }) => Business | null
  updateBusiness: (id: string, patch: Partial<Omit<Business, 'id'>>) => Business | null
  deleteBusiness: (id: string) => boolean
  verifyBusiness: (id: string, verified: boolean, verifiedBy?: string) => Business | null
  canManageBusiness: (business?: Business) => boolean
  canVerifyBusiness: () => boolean
  cityOfficials: CityOfficial[]
  addCityOfficial: (input: Omit<CityOfficial, 'id' | 'createdAt' | 'updatedAt'>) => CityOfficial | null
  updateCityOfficial: (id: string, patch: Partial<Omit<CityOfficial, 'id'>>) => CityOfficial | null
  deleteCityOfficial: (id: string) => boolean
  canManageCityOfficial: () => boolean
  hotlines: Hotline[]
  addHotline: (input: Omit<Hotline, 'id'>) => Hotline | null
  updateHotline: (id: string, patch: Partial<Omit<Hotline, 'id'>>) => Hotline | null
  deleteHotline: (id: string) => boolean
  canManageHotline: () => boolean
  evacuationCenters: EvacuationCenter[]
  addEvacuationCenter: (input: Omit<EvacuationCenter, 'id'>) => EvacuationCenter | null
  updateEvacuationCenter: (id: string, patch: Partial<Omit<EvacuationCenter, 'id'>>) => EvacuationCenter | null
  deleteEvacuationCenter: (id: string) => boolean
  canManageEvacuationCenter: () => boolean
  canManageBarangay: (barangay?: string) => boolean
  canViewBlotter: (barangay?: string) => boolean
  advisories: TransportAdvisory[]
  addAdvisory: (input: { title: string; detail: string; routeId?: string; severity: TransportAdvisory['severity'] }) => void
  deleteAdvisory: (id: string) => void
  resetDemo: () => void
  toast: (message: string, tone?: ToastItem['tone']) => void
  toasts: ToastItem[]
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => load<Theme>(KEYS.theme, 'light'))
  const [users, setUsers] = useState<User[]>(() => {
    const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const barangayAdminUsers: User[] = barangays.map((barangay, index) => ({
      id: `u_brgy_${slugify(barangay)}`, name: `${barangay} Barangay Administrator`, email: `brgy.${slugify(barangay)}@baybaycity.gov.ph`, mobile: '', password: 'BarangayAdmin2026',
      role: 'barangay_admin', barangay, verifiedEmail: true, verifiedMobile: true, active: true,
      createdAt: `2026-02-0${(index % 9) + 1}T08:00:00+08:00`, savedServices: [], prefs: { email: true, sms: false, browser: true, serviceUpdates: true, reportUpdates: true, announcements: true },
    }))
    const allSeedUsers = [...seedUsers, ...barangayAdminUsers]
    const stored = load<User[] | null>(KEYS.users, null)
    if (!stored) return clone(allSeedUsers)
    const missing = allSeedUsers.filter((seed) => !stored.some((u) => u.email.toLowerCase() === seed.email.toLowerCase()))
    const seeded = stored.map((u) => {
      const seed = allSeedUsers.find((s) => s.email.toLowerCase() === u.email.toLowerCase())
      if (!seed) return u
      if ((seed.role === 'department_admin' || seed.role === 'personnel') && seed.departmentId === u.departmentId && seed.role === u.role) return { ...u, name: seed.name }
      if (seed.role === 'barangay_admin' && seed.barangay === u.barangay) return { ...u, name: seed.name, password: seed.password }
      return u
    })
    return missing.length ? [...seeded, ...clone(missing)] : seeded
  })
  const [sessionId, setSessionId] = useState<string | null>(() => load<string | null>(KEYS.session, null))
  const [applications, setApplications] = useState<Application[]>(() => load(KEYS.applications, clone(seedApplications)))
  const [reports, setReports] = useState<Report[]>(() => load(KEYS.reports, clone(seedReports)))
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => load(KEYS.announcements, clone(seedAnnouncements)))
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(() => load(KEYS.alerts, clone(seedAlerts)))
  const [notifications, setNotifications] = useState<AppNotification[]>(() => load(KEYS.notifications, clone(seedNotifications)))
  const [votedReports, setVotedReports] = useState<string[]>(() => load(KEYS.voted, []))
  const [advisories, setAdvisories] = useState<TransportAdvisory[]>(() => load(KEYS.advisories, clone(seedAdvisories)))
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(() => load(KEYS.audit, []))
  const [destinations, setDestinations] = useState<Destination[]>(() => load(KEYS.destinations, clone(seedDestinations)))
  const [barangayProfiles, setBarangayProfiles] = useState<BarangayProfile[]>(() => load(KEYS.barangayProfiles, []))
  const [residents, setResidents] = useState<Resident[]>(() => load(KEYS.residents, []))
  const [households, setHouseholds] = useState<Household[]>(() => load(KEYS.households, []))
  const [barangayDocuments, setBarangayDocuments] = useState<BarangayDocument[]>(() => load(KEYS.barangayDocuments, []))
  const [barangayBlotters, setBarangayBlotters] = useState<BarangayBlotter[]>(() => load(KEYS.barangayBlotters, []))
  const [barangayAnnouncements, setBarangayAnnouncements] = useState<BarangayAnnouncement[]>(() => load(KEYS.barangayAnnouncements, []))
  const [barangayOfficials, setBarangayOfficials] = useState<BarangayOfficial[]>(() => load(KEYS.barangayOfficials, []))
  const [seniorPwdRecords, setSeniorPwdRecords] = useState<SeniorPwdRecord[]>(() => load(KEYS.seniorPwdRecords, []))
  const [disasterRecords, setDisasterRecords] = useState<DisasterRecord[]>(() => load(KEYS.disasterRecords, []))
  const [citizenIds, setCitizenIds] = useState<DigitalCitizenId[]>(() => load(KEYS.citizenIds, []))
  const [citizenConsents, setCitizenConsents] = useState<CitizenConsent[]>(() => load(KEYS.citizenConsents, []))
  const [citizenDocumentAuths, setCitizenDocumentAuths] = useState<CitizenDocumentAuth[]>(() => load(KEYS.citizenDocumentAuths, []))
  const [businesses, setBusinesses] = useState<Business[]>(() => load(KEYS.businesses, []))
  const [cityOfficials, setCityOfficials] = useState<CityOfficial[]>(() => load(KEYS.cityOfficials, []))
  const [hotlines, setHotlines] = useState<Hotline[]>(() => load(KEYS.hotlines, clone(seedHotlines)))
  const [evacuationCenters, setEvacuationCenters] = useState<EvacuationCenter[]>(() => load(KEYS.evacuationCenters, clone(seedEvacuationCenters)))
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const currentUser = users.find((user) => user.id === sessionId && user.active) ?? null
  const isStaff = !!currentUser && ['personnel', 'department_admin', 'system_admin', 'barangay_admin', 'barangay_staff'].includes(currentUser.role)
  const actorId = currentUser?.id ?? 'guest'

  useEffect(() => { document.documentElement.dataset.theme = theme; save(KEYS.theme, theme) }, [theme])
  useEffect(() => save(KEYS.users, users), [users])
  useEffect(() => save(KEYS.session, sessionId), [sessionId])
  useEffect(() => save(KEYS.applications, applications), [applications])
  useEffect(() => save(KEYS.reports, reports), [reports])
  useEffect(() => save(KEYS.announcements, announcements), [announcements])
  useEffect(() => save(KEYS.alerts, alerts), [alerts])
  useEffect(() => save(KEYS.notifications, notifications), [notifications])
  useEffect(() => save(KEYS.voted, votedReports), [votedReports])
  useEffect(() => save(KEYS.advisories, advisories), [advisories])
  useEffect(() => save(KEYS.audit, auditLog), [auditLog])
  useEffect(() => save(KEYS.destinations, destinations), [destinations])
  useEffect(() => save(KEYS.barangayProfiles, barangayProfiles), [barangayProfiles])
  useEffect(() => save(KEYS.residents, residents), [residents])
  useEffect(() => save(KEYS.households, households), [households])
  useEffect(() => save(KEYS.barangayDocuments, barangayDocuments), [barangayDocuments])
  useEffect(() => save(KEYS.barangayBlotters, barangayBlotters), [barangayBlotters])
  useEffect(() => save(KEYS.barangayAnnouncements, barangayAnnouncements), [barangayAnnouncements])
  useEffect(() => save(KEYS.barangayOfficials, barangayOfficials), [barangayOfficials])
  useEffect(() => save(KEYS.seniorPwdRecords, seniorPwdRecords), [seniorPwdRecords])
  useEffect(() => save(KEYS.disasterRecords, disasterRecords), [disasterRecords])
  useEffect(() => save(KEYS.citizenIds, citizenIds), [citizenIds])
  useEffect(() => save(KEYS.citizenConsents, citizenConsents), [citizenConsents])
  useEffect(() => save(KEYS.citizenDocumentAuths, citizenDocumentAuths), [citizenDocumentAuths])
  useEffect(() => save(KEYS.businesses, businesses), [businesses])
  useEffect(() => save(KEYS.cityOfficials, cityOfficials), [cityOfficials])
  useEffect(() => save(KEYS.hotlines, hotlines), [hotlines])
  useEffect(() => save(KEYS.evacuationCenters, evacuationCenters), [evacuationCenters])

  function toast(message: string, tone: ToastItem['tone'] = 'success') {
    const id = uid('toast')
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }])
    window.setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== id)), 4200)
  }

  function pushBrowserNotification(title: string, body: string, link?: string) {
    if (typeof Notification === 'undefined' || !currentUser?.prefs.browser || Notification.permission !== 'granted') return
    try {
      const note = new Notification(title, { body, icon: '/icon-192.png', data: { url: link ?? '/notifications' } })
      note.onclick = () => { window.focus(); window.location.assign(link ?? '/notifications') }
    } catch {
      // Some browsers block page-level notifications. In-app notifications still work.
    }
  }

  function notify(input: { userId: string | 'all'; title: string; message: string; type: NotificationType; link?: string }) {
    const item: AppNotification = { ...input, id: uid('notif'), createdAt: new Date().toISOString(), readBy: [] }
    setNotifications((prev) => [item, ...prev])
    if (input.userId === 'all' || input.userId === currentUser?.id) pushBrowserNotification(input.title, input.message, input.link)
  }

  function recordAudit(input: { departmentId?: string; action: string; targetType: AuditEntry['targetType']; targetRef: string; detail: string }) {
    if (!currentUser) return
    const entry: AuditEntry = {
      ...input, id: uid('audit'), at: new Date().toISOString(),
      actorId: currentUser.id, actorName: currentUser.name, actorRole: currentUser.role,
    }
    setAuditLog((prev) => [entry, ...prev].slice(0, 500))
  }

  function canManageRecord(departmentId: string) {
    return !!currentUser && isStaff && (currentUser.role === 'system_admin' || currentUser.departmentId === departmentId)
  }

  function canManageBarangay(barangay?: string) {
    if (!currentUser) return false
    if (currentUser.role === 'system_admin') return true
    if (currentUser.role === 'barangay_admin' || currentUser.role === 'barangay_staff') {
      return !!barangay && currentUser.barangay === barangay
    }
    return false
  }

  function canViewBlotter(barangay?: string) {
    if (!currentUser) return false
    if (currentUser.role === 'system_admin') return true
    if (currentUser.role === 'barangay_admin') {
      return !!barangay && currentUser.barangay === barangay
    }
    return false
  }

  function canManageCitizenId(userId?: string) {
    if (!currentUser) return false
    if (currentUser.role === 'system_admin') return true
    return !!userId && currentUser.id === userId
  }

  function canVerifyCitizenId() {
    return !!currentUser && (currentUser.role === 'system_admin' || currentUser.role === 'department_admin' || currentUser.role === 'personnel')
  }

  function canManageBusiness(business?: Business) {
    if (!currentUser) return false
    if (currentUser.role === 'system_admin' || currentUser.role === 'department_admin' || currentUser.role === 'personnel') return true
    return !!business && business.ownerId === currentUser.id
  }

  function canVerifyBusiness() {
    return !!currentUser && (currentUser.role === 'system_admin' || currentUser.role === 'department_admin' || currentUser.role === 'personnel')
  }

  function canManageCityOfficial() {
    return !!currentUser && currentUser.role === 'system_admin'
  }

  function canManageHotline() {
    if (!currentUser) return false
    if (currentUser.role === 'system_admin') return true
    return currentUser.role === 'department_admin' && currentUser.departmentId === 'cdrrmo'
  }

  function canManageEvacuationCenter() {
    if (!currentUser) return false
    if (currentUser.role === 'system_admin') return true
    return currentUser.role === 'department_admin' && currentUser.departmentId === 'cdrrmo'
  }

  function login(email: string, password: string) {
    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!user || user.password !== password) return { ok: false, error: 'Email or password is not correct.' }
    if (!user.active) return { ok: false, error: 'This account is suspended. Contact the system administrator.' }
    setSessionId(user.id)
    return { ok: true, user }
  }

  function logout() {
    setSessionId(null)
    save(KEYS.session, null)
  }

  function register(input: RegisterInput) {
    const email = input.email.trim().toLowerCase()
    if (users.some((u) => u.email.toLowerCase() === email)) return { ok: false, error: 'An account with this email already exists.' }
    const newUser: User = {
      id: uid('u'), name: input.name.trim(), email, mobile: input.mobile.trim(), password: input.password,
      role: 'resident', barangay: input.barangay, photo: input.photo, verifiedEmail: false, verifiedMobile: false, active: true,
      createdAt: new Date().toISOString(), savedServices: [],
      prefs: { email: true, sms: false, browser: true, serviceUpdates: true, reportUpdates: true, announcements: true },
    }
    setUsers((prev) => [...prev, newUser])
    setSessionId(newUser.id)
    const welcome: AppNotification = {
      id: uid('notif'), userId: newUser.id, title: 'Maayong pag-abot sa Baybay GO!', message: 'Your account is ready. Verify your email and mobile number to unlock all reminders.', type: 'system', createdAt: new Date().toISOString(), readBy: [], link: `/verify?email=${encodeURIComponent(email)}`,
    }
    setNotifications((prev) => [welcome, ...prev])
    return { ok: true, user: newUser }
  }

  function verifyAccount() {
    if (!currentUser) return
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, verifiedEmail: true, verifiedMobile: true } : u)))
    toast('Email and mobile number verified.', 'success')
  }

  function resetPassword(email: string, newPassword: string) {
    const target = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!target) return { ok: false, error: 'No account uses this email address.' }
    setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, password: newPassword } : u)))
    return { ok: true }
  }

  function updateProfile(patch: Partial<Pick<User, 'name' | 'mobile' | 'barangay' | 'address' | 'photo'>>) {
    if (!currentUser) return
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)))
    toast('Profile updated.')
  }

  function updatePrefs(patch: Partial<UserPrefs>) {
    if (!currentUser) return
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, prefs: { ...u.prefs, ...patch } } : u)))
  }

  function toggleSaved(serviceId: string) {
    if (!currentUser) return false
    const already = currentUser.savedServices.includes(serviceId)
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id
      ? { ...u, savedServices: already ? u.savedServices.filter((id) => id !== serviceId) : [...u.savedServices, serviceId] }
      : u)))
    toast(already ? 'Removed from saved services.' : 'Service saved to your profile.', 'info')
    return !already
  }

  function submitApplication(input: ApplicationInput) {
    if (!currentUser) return null
    const service = findService(input.serviceId)
    if (!service) return null
    const now = new Date().toISOString()
    const app: Application = {
      id: uid('app'), ref: makeRef('APP'), serviceId: service.id, serviceName: service.name, departmentId: service.departmentId,
      userId: currentUser.id, applicantName: currentUser.name, email: currentUser.email, mobile: currentUser.mobile,
      address: currentUser.address ?? currentUser.barangay, barangay: currentUser.barangay, purpose: input.purpose,
      formData: input.formData, appointment: input.appointment, attachments: input.attachments, status: 'Submitted',
      submittedAt: now, updatedAt: now,
      timeline: [{ status: 'Submitted', note: `Request received through Baybay GO. ${input.appointment ? `Appointment requested for ${input.appointment.date} at ${input.appointment.time}.` : 'The office will contact you if more information is needed.'}`, at: now, by: currentUser.name }],
    }
    setApplications((prev) => [app, ...prev])
    notify({ userId: currentUser.id, title: `${service.name} request submitted`, message: `Reference ${app.ref} was received. You can follow each status change from Track.`, type: 'application', link: `/track?ref=${app.ref}` })
    return app
  }

  function submitReport(input: ReportInput) {
    if (!currentUser) return null
    const meta = issueCategories.find((c) => c.value === input.category)
    const now = new Date().toISOString()
    const report: Report = {
      id: uid('rpt'), ref: makeRef('RPT'), category: input.category, title: input.title, description: input.description,
      lat: input.lat, lng: input.lng, address: input.address, barangay: input.barangay, status: 'Submitted', priority: input.priority,
      departmentId: meta?.departmentId ?? 'mayor', userId: currentUser.id, reporterName: currentUser.name,
      reporterContact: currentUser.mobile, createdAt: now, updatedAt: now, attachments: input.attachments, upvotes: 1,
      timeline: [{ status: 'Submitted', note: 'Report received with location details. The city desk will acknowledge it shortly.', at: now, by: currentUser.name }],
    }
    setReports((prev) => [report, ...prev])
    notify({ userId: currentUser.id, title: 'Report submitted', message: `Reference ${report.ref} was received. We will notify you when its status changes.`, type: 'report', link: `/track?ref=${report.ref}` })
    return report
  }

  function submitEmergency(input: EmergencyInput) {
    const now = new Date().toISOString()
    const report: Report = {
      id: uid('rpt'), ref: makeRef('EMG'), category: 'Emergency', title: `${input.emergencyType} — emergency report`,
      description: input.description, lat: input.lat ?? 10.6778, lng: input.lng ?? 124.8006, address: input.address,
      barangay: input.barangay, status: 'Submitted', priority: 'Critical', departmentId: 'cdrrmo',
      userId: currentUser?.id, reporterName: input.name, reporterContact: input.contact, createdAt: now, updatedAt: now,
      attachments: [], upvotes: 0,
      timeline: [{ status: 'Submitted', note: 'Emergency report logged for the CDRRMO duty desk. This does not dispatch responders. Call 911 for real emergencies.', at: now, by: input.name }],
    }
    setReports((prev) => [report, ...prev])
    users.filter((u) => ['system_admin', 'department_admin', 'personnel'].includes(u.role)).forEach((staff) => {
      setNotifications((prev) => [{
        id: uid('notif'), userId: staff.id, title: `Emergency report ${report.ref}`, message: `${input.emergencyType} reported in ${input.barangay}. Priority: Critical.`, type: 'emergency', createdAt: now, readBy: [], link: '/admin?tab=reports',
      }, ...prev])
    })
    if (currentUser) {
      notify({ userId: currentUser.id, title: 'Emergency report logged', message: `Reference ${report.ref}. This does not dispatch responders — call 911 for a real emergency.`, type: 'emergency', link: `/track?ref=${report.ref}` })
    }
    return report
  }

  function updateApplication(id: string, patch: { status?: ApplicationStatus; note?: string }) {
    if (!currentUser || !isStaff) return
    const target = applications.find((a) => a.id === id)
    if (!target) return
    if (currentUser.role !== 'system_admin') {
      const service = findService(target.serviceId)
      if (!service || service.departmentId !== currentUser.departmentId) return
    }
    const status = patch.status ?? target.status
    const now = new Date().toISOString()
    const changed = status !== target.status || !!patch.note
    if (!changed) return
    const note = patch.note?.trim() || `Status updated to ${status} by ${currentUser.name}.`
    const updated: Application = {
      ...target, status, updatedAt: now,
      timeline: [...target.timeline, { status, note, at: now, by: `${currentUser.name} (${currentUser.role.replace('_', ' ')})` }],
    }
    setApplications((prev) => prev.map((a) => (a.id === id ? updated : a)))
    notify({ userId: target.userId, title: `${target.serviceName}: ${status}`, message: `${target.ref} — ${note}`, type: 'application', link: `/track?ref=${target.ref}` })
    recordAudit({ departmentId: target.departmentId, action: 'Application status updated', targetType: 'Application', targetRef: target.ref, detail: `${target.status} → ${status}. ${note}` })
    toast(`${target.ref} updated to ${status}.`)
  }

  function updateReport(id: string, patch: { status?: ReportStatus; departmentId?: string; priority?: ReportPriority; note?: string }) {
    if (!currentUser || !isStaff) return
    const target = reports.find((r) => r.id === id)
    if (!target) return
    if (currentUser.role !== 'system_admin' && target.departmentId !== currentUser.departmentId) return
    const status = patch.status ?? target.status
    const departmentId = currentUser.role === 'system_admin' ? (patch.departmentId ?? target.departmentId) : target.departmentId
    const priority = patch.priority ?? target.priority
    const now = new Date().toISOString()
    const statusChanged = status !== target.status
    const deptChanged = departmentId !== target.departmentId
    const prioChanged = priority !== target.priority
    if (!statusChanged && !deptChanged && !prioChanged && !patch.note?.trim()) return
    let note = patch.note?.trim() ?? ''
    if (!note) {
      if (deptChanged) note = `Reassigned for action by the receiving department. Status: ${status}.`
      else if (statusChanged) note = `Status updated to ${status} by ${currentUser.name}.`
      else if (prioChanged) note = `Priority changed to ${priority}.`
    }
    const updated: Report = {
      ...target, status, departmentId, priority, updatedAt: now,
      timeline: [...target.timeline, { status, note, at: now, by: `${currentUser.name} (${currentUser.role.replace('_', ' ')})` }],
    }
    setReports((prev) => prev.map((r) => (r.id === id ? updated : r)))
    if (target.userId) {
      notify({ userId: target.userId, title: `Report ${target.ref}: ${status}`, message: note, type: 'report', link: `/track?ref=${target.ref}` })
    }
    recordAudit({
      departmentId: target.departmentId,
      action: patch.note?.trim() ? 'Report response sent' : 'Report updated',
      targetType: 'Report', targetRef: target.ref,
      detail: `${target.status} → ${status}${deptChanged ? ` · reassigned to ${findDepartment(departmentId)?.short ?? departmentId}` : ''}${prioChanged ? ` · priority ${priority}` : ''}. ${note}`,
    })
    toast(`${target.ref} updated.`)
  }

  function assignApplication(id: string, userId: string | null) {
    if (!currentUser || !['department_admin', 'system_admin'].includes(currentUser.role)) return
    const target = applications.find((a) => a.id === id)
    if (!target || !canManageRecord(target.departmentId)) return
    const assignee = userId ? users.find((u) => u.id === userId && ['personnel', 'department_admin'].includes(u.role) && u.departmentId === target.departmentId) : null
    if (userId && !assignee) { toast('Choose a staff member from this department.', 'error'); return }
    const now = new Date().toISOString()
    const note = assignee ? `Assigned to ${assignee.name} for processing.` : 'Assignment cleared. The request is back in the department queue.'
    const updated: Application = {
      ...target, assignedTo: assignee?.id, updatedAt: now,
      timeline: [...target.timeline, { status: target.status, note, at: now, by: `${currentUser.name} (${currentUser.role.replace('_', ' ')})` }],
    }
    setApplications((prev) => prev.map((a) => (a.id === id ? updated : a)))
    if (assignee) notify({ userId: assignee.id, title: `New assignment: ${target.ref}`, message: `${target.serviceName} — ${target.applicantName} (${target.barangay}).`, type: 'application', link: '/admin?tab=applications' })
    recordAudit({ departmentId: target.departmentId, action: 'Personnel assigned', targetType: 'Application', targetRef: target.ref, detail: note })
    toast(note)
  }

  function reviewApplicationDocument(appId: string, docName: string, decision: DocumentReview['decision'], note?: string) {
    if (!currentUser || !isStaff) return
    const target = applications.find((a) => a.id === appId)
    if (!target || !canManageRecord(target.departmentId)) return
    const now = new Date().toISOString()
    const review: DocumentReview = { name: docName, decision, note: note?.trim() || undefined, at: now, by: currentUser.name }
    const reviews = [...(target.documentReviews ?? []).filter((r) => r.name !== docName), review]
    const detail = `Document "${docName}" marked ${decision.toLowerCase()}${note?.trim() ? `: ${note.trim()}` : ''}.`
    const updated: Application = {
      ...target, documentReviews: reviews, updatedAt: now,
      timeline: [...target.timeline, { status: target.status, note: detail, at: now, by: `${currentUser.name} (${currentUser.role.replace('_', ' ')})` }],
    }
    setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)))
    notify({ userId: target.userId, title: `Document ${decision.toLowerCase()} — ${target.ref}`, message: detail, type: 'application', link: `/track?ref=${target.ref}` })
    recordAudit({ departmentId: target.departmentId, action: 'Document reviewed', targetType: 'Document', targetRef: `${target.ref} · ${docName}`, detail })
    toast(detail)
  }

  function addApplicationDocument(appId: string, file: UploadedFile) {
    if (!currentUser || !isStaff) return
    const target = applications.find((a) => a.id === appId)
    if (!target || !canManageRecord(target.departmentId)) return
    const now = new Date().toISOString()
    const detail = `Supporting document uploaded: ${file.name}.`
    setApplications((prev) => prev.map((a) => (a.id === appId
      ? { ...a, supportingDocs: [...(a.supportingDocs ?? []), file], updatedAt: now, timeline: [...a.timeline, { status: a.status, note: detail, at: now, by: `${currentUser.name} (${currentUser.role.replace('_', ' ')})` }] }
      : a)))
    notify({ userId: target.userId, title: `New document on ${target.ref}`, message: detail, type: 'application', link: `/track?ref=${target.ref}` })
    recordAudit({ departmentId: target.departmentId, action: 'Supporting document uploaded', targetType: 'Document', targetRef: `${target.ref} · ${file.name}`, detail })
    toast(detail)
  }

  function assignReport(id: string, userId: string | null) {
    if (!currentUser || !['department_admin', 'system_admin'].includes(currentUser.role)) return
    const target = reports.find((r) => r.id === id)
    if (!target || !canManageRecord(target.departmentId)) return
    const assignee = userId ? users.find((u) => u.id === userId && ['personnel', 'department_admin'].includes(u.role) && u.departmentId === target.departmentId) : null
    if (userId && !assignee) { toast('Choose a staff member from this department.', 'error'); return }
    const now = new Date().toISOString()
    const note = assignee ? `Assigned to ${assignee.name} for action.` : 'Assignment cleared. The report is back in the department queue.'
    const updated: Report = {
      ...target, assignedTo: assignee?.id, updatedAt: now,
      timeline: [...target.timeline, { status: target.status, note, at: now, by: `${currentUser.name} (${currentUser.role.replace('_', ' ')})` }],
    }
    setReports((prev) => prev.map((r) => (r.id === id ? updated : r)))
    if (assignee) notify({ userId: assignee.id, title: `New assignment: ${target.ref}`, message: `${target.title} — ${target.barangay}.`, type: 'report', link: '/admin?tab=reports' })
    recordAudit({ departmentId: target.departmentId, action: 'Personnel assigned', targetType: 'Report', targetRef: target.ref, detail: note })
    toast(note)
  }

  function addReportDocument(id: string, file: UploadedFile) {
    if (!currentUser || !isStaff) return
    const target = reports.find((r) => r.id === id)
    if (!target || !canManageRecord(target.departmentId)) return
    const now = new Date().toISOString()
    const detail = `Supporting document uploaded: ${file.name}.`
    setReports((prev) => prev.map((r) => (r.id === id
      ? { ...r, supportingDocs: [...(r.supportingDocs ?? []), file], updatedAt: now, timeline: [...r.timeline, { status: r.status, note: detail, at: now, by: `${currentUser.name} (${currentUser.role.replace('_', ' ')})` }] }
      : r)))
    if (target.userId) notify({ userId: target.userId, title: `New document on ${target.ref}`, message: detail, type: 'report', link: `/track?ref=${target.ref}` })
    recordAudit({ departmentId: target.departmentId, action: 'Supporting document uploaded', targetType: 'Document', targetRef: `${target.ref} · ${file.name}`, detail })
    toast(detail)
  }

  function recordDepartmentReport(departmentId: string | undefined, detail: string) {
    if (!currentUser || !isStaff) return
    if (departmentId && !canManageRecord(departmentId)) return
    recordAudit({ departmentId, action: 'Department report generated', targetType: 'Department report', targetRef: departmentId ? (findDepartment(departmentId)?.short ?? departmentId) : 'Citywide', detail })
  }

  function addDestination(input: Omit<Destination, 'id'>) {
    if (!currentUser || !isStaff) return null
    if (currentUser.role !== 'system_admin' && currentUser.departmentId !== 'tourism') return null
    const item: Destination = { ...input, id: uid('dest') }
    setDestinations((prev) => [item, ...prev])
    recordAudit({
      departmentId: 'tourism', action: 'Tourist destination added', targetType: 'Destination', targetRef: item.name,
      detail: `${item.name} added to Discover Baybay with location (${item.lat.toFixed(4)}, ${item.lng.toFixed(4)}) and photo.`,
    })
    toast(`${item.name} added to Discover Baybay.`)
    return item
  }

  function updateDestination(id: string, patch: Partial<Omit<Destination, 'id'>>) {
    if (!canManageRecord('tourism')) return null
    const target = destinations.find((d) => d.id === id)
    if (!target) return null
    const updated: Destination = { ...target, ...patch, id: target.id }
    const fields: [Exclude<keyof Destination, 'id'>, string][] = [
      ['name', 'name'], ['category', 'category'], ['address', 'address'], ['lat', 'location'], ['lng', 'location'],
      ['tagline', 'short description'], ['description', 'description'], ['travelTime', 'travel time'],
      ['bestTime', 'best time'], ['fee', 'fee'], ['image', 'photo'],
    ]
    const changed = Array.from(new Set(fields.filter(([key]) => patch[key] !== undefined && patch[key] !== target[key]).map(([, label]) => label)))
    if (!changed.length) return target
    setDestinations((prev) => prev.map((d) => (d.id === id ? updated : d)))
    recordAudit({
      departmentId: 'tourism', action: 'Tourist destination updated', targetType: 'Destination', targetRef: updated.name,
      detail: `${target.name} updated: ${changed.join(', ')}.`,
    })
    toast(`${updated.name} updated.`)
    return updated
  }

  function deleteDestination(id: string) {
    if (!canManageRecord('tourism')) return false
    const target = destinations.find((d) => d.id === id)
    if (!target) return false
    setDestinations((prev) => prev.filter((d) => d.id !== id))
    recordAudit({
      departmentId: 'tourism', action: 'Tourist destination deleted', targetType: 'Destination', targetRef: target.name,
      detail: `${target.name} removed from Discover Baybay.`,
    })
    toast(`${target.name} deleted.`, 'info')
    return true
  }

  function upvoteReport(id: string) {
    if (votedReports.includes(id)) {
      toast('You already marked this report as affecting you.', 'info')
      return
    }
    setVotedReports((prev) => [...prev, id])
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, upvotes: r.upvotes + 1 } : r)))
    toast('Thanks. Your support was added to the report.', 'info')
  }

  function addAnnouncement(input: Omit<Announcement, 'id' | 'date' | 'demo'>) {
    const item: Announcement = { ...input, id: uid('ann'), date: new Date().toISOString(), demo: false }
    setAnnouncements((prev) => [item, ...prev])
    notify({ userId: 'all', title: input.title, message: input.excerpt, type: 'announcement', link: '/governance' })
    recordAudit({ action: 'Announcement published', targetType: 'Announcement', targetRef: input.title, detail: `${input.category} announcement published.` })
    toast('Announcement published.')
  }

  function togglePinAnnouncement(id: string) {
    const target = announcements.find((a) => a.id === id)
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)))
    if (target) recordAudit({ action: 'Announcement updated', targetType: 'Announcement', targetRef: target.title, detail: target.pinned ? 'Announcement unpinned.' : 'Announcement pinned to top.' })
  }

  function deleteAnnouncement(id: string) {
    const target = announcements.find((a) => a.id === id)
    setAnnouncements((prev) => prev.filter((a) => a.id !== id))
    if (target) recordAudit({ action: 'Announcement deleted', targetType: 'Announcement', targetRef: target.title, detail: 'Announcement removed.' })
    toast('Announcement removed.', 'info')
  }

  function addAlert(input: { title: string; type: EmergencyAlert['type']; severity: AlertSeverity; message: string; areas: string[] }) {
    const item: EmergencyAlert = { ...input, id: uid('alert'), issuedAt: new Date().toISOString(), active: true, source: 'admin alert — not an official bulletin' }
    setAlerts((prev) => [item, ...prev])
    notify({ userId: 'all', title: `${input.severity}: ${input.title}`, message: input.message, type: 'emergency', link: '/emergency' })
    recordAudit({ action: 'Alert published', targetType: 'Alert', targetRef: input.title, detail: `${input.severity} ${input.type} alert published for ${input.areas.length} area${input.areas.length === 1 ? '' : 's'}.` })
    toast('Emergency alert published to all users.')
  }

  function toggleAlert(id: string) {
    const target = alerts.find((a) => a.id === id)
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a)))
    if (target) recordAudit({ action: 'Alert updated', targetType: 'Alert', targetRef: target.title, detail: target.active ? 'Alert deactivated.' : 'Alert activated.' })
  }

  function deleteAlert(id: string) {
    const target = alerts.find((a) => a.id === id)
    setAlerts((prev) => prev.filter((a) => a.id !== id))
    if (target) recordAudit({ action: 'Alert deleted', targetType: 'Alert', targetRef: target.title, detail: 'Alert removed.' })
    toast('Alert removed.', 'info')
  }

  function addAdvisory(input: { title: string; detail: string; routeId?: string; severity: TransportAdvisory['severity'] }) {
    const item: TransportAdvisory = { ...input, id: uid('adv'), date: new Date().toISOString() }
    setAdvisories((prev) => [item, ...prev])
    notify({ userId: 'all', title: `Transport advisory: ${input.title}`, message: input.detail, type: 'transport', link: '/transport' })
    recordAudit({ action: 'Advisory published', targetType: 'Advisory', targetRef: input.title, detail: `${input.severity} transport advisory published.` })
    toast('Transport advisory published.')
  }

  function deleteAdvisory(id: string) {
    const target = advisories.find((a) => a.id === id)
    setAdvisories((prev) => prev.filter((a) => a.id !== id))
    if (target) recordAudit({ action: 'Advisory deleted', targetType: 'Advisory', targetRef: target.title, detail: 'Transport advisory removed.' })
    toast('Transport advisory removed.', 'info')
  }

  function markNotificationRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id && !n.readBy.includes(actorId) ? { ...n, readBy: [...n.readBy, actorId] } : n)))
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ((n.userId === 'all' || n.userId === actorId) && !n.readBy.includes(actorId) ? { ...n, readBy: [...n.readBy, actorId] } : n)))
  }

  function updateUserRole(userId: string, role: Role, departmentId?: string) {
    if (currentUser?.role !== 'system_admin' || currentUser.id === userId) return
    const target = users.find((u) => u.id === userId)
    setUsers((prev) => prev.map((u) => {
      if (u.id !== userId) return u
      const isStaffRole = ['personnel', 'department_admin', 'system_admin'].includes(role)
      return { ...u, role, departmentId: isStaffRole ? (departmentId ?? u.departmentId ?? 'pws') : undefined }
    }))
    if (target) recordAudit({
      departmentId: departmentId ?? target.departmentId, action: 'User role updated', targetType: 'User', targetRef: target.email,
      detail: `Role changed from ${target.role}${target.departmentId ? ` (${target.departmentId})` : ''} to ${role}${departmentId ? ` (${departmentId})` : ''}.`,
    })
    toast('User role updated.')
  }

  function toggleUserActive(userId: string) {
    if (currentUser?.role !== 'system_admin' || currentUser.id === userId) return
    const target = users.find((u) => u.id === userId)
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)))
    if (target) recordAudit({ departmentId: target.departmentId, action: 'User access updated', targetType: 'User', targetRef: target.email, detail: target.active ? 'Account suspended.' : 'Account reactivated.' })
    toast('User access updated.')
  }

  function resetDemo() {
    Object.values(KEYS).forEach((key) => localStorage.removeItem(key))
    Object.keys(localStorage).filter((key) => key.startsWith('bc_v1_')).forEach((key) => localStorage.removeItem(key))
    window.location.assign('/')
  }

  const visibleNotifications = useMemo(() => {
    return notifications
      .filter((n) => n.userId === 'all' || (!!currentUser && n.userId === currentUser.id))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [notifications, currentUser])

  const unreadCount = visibleNotifications.filter((n) => !n.readBy.includes(actorId)).length

  // Barangay Information Management System CRUD

  function upsertBarangayProfile(input: Omit<BarangayProfile, 'id' | 'updatedAt'> & { id?: string }) {
    if (!canManageBarangay(input.barangay)) return null
    const now = new Date().toISOString()
    const existing = input.id ? barangayProfiles.find((p) => p.id === input.id) : barangayProfiles.find((p) => p.barangay === input.barangay)
    if (existing) {
      const updated: BarangayProfile = { ...existing, ...input, id: existing.id, updatedAt: now, updatedBy: currentUser?.name }
      setBarangayProfiles((prev) => prev.map((p) => (p.id === existing.id ? updated : p)))
      recordAudit({ departmentId: undefined, action: 'Barangay profile updated', targetType: 'Barangay record', targetRef: input.barangay, detail: `Barangay profile updated.` })
      toast('Barangay profile saved.')
      return updated
    }
    const item: BarangayProfile = { ...input, id: uid('brgyprof'), updatedAt: now, updatedBy: currentUser?.name }
    setBarangayProfiles((prev) => [item, ...prev])
    recordAudit({ action: 'Barangay profile created', targetType: 'Barangay record', targetRef: input.barangay, detail: `Barangay profile created.` })
    toast('Barangay profile saved.')
    return item
  }
  function deleteBarangayProfile(id: string) {
    const target = barangayProfiles.find((p) => p.id === id)
    if (!target || !canManageBarangay(target.barangay)) return false
    setBarangayProfiles((prev) => prev.filter((p) => p.id !== id))
    recordAudit({ action: 'Barangay profile deleted', targetType: 'Barangay record', targetRef: target.barangay, detail: 'Barangay profile removed.' })
    toast('Barangay profile removed.', 'info')
    return true
  }

  function addResident(input: Omit<Resident, 'id' | 'registeredAt'>) {
    if (!canManageBarangay(input.barangay)) return null
    const item: Resident = { ...input, id: uid('res'), registeredAt: new Date().toISOString(), registeredBy: currentUser?.name, active: input.active ?? true }
    setResidents((prev) => [item, ...prev])
    recordAudit({ action: 'Resident registered', targetType: 'Barangay record', targetRef: `${item.firstName} ${item.lastName}`, detail: `Resident registered in ${item.barangay}.` })
    toast('Resident registered.')
    return item
  }
  function updateResident(id: string, patch: Partial<Omit<Resident, 'id'>>) {
    const target = residents.find((r) => r.id === id)
    if (!target || !canManageBarangay(target.barangay)) return null
    if (patch.barangay && !canManageBarangay(patch.barangay)) return null
    const updated: Resident = { ...target, ...patch, id: target.id }
    setResidents((prev) => prev.map((r) => (r.id === id ? updated : r)))
    recordAudit({ action: 'Resident updated', targetType: 'Barangay record', targetRef: `${updated.firstName} ${updated.lastName}`, detail: 'Resident record updated.' })
    toast('Resident updated.')
    return updated
  }
  function deleteResident(id: string) {
    const target = residents.find((r) => r.id === id)
    if (!target || !canManageBarangay(target.barangay)) return false
    setResidents((prev) => prev.filter((r) => r.id !== id))
    recordAudit({ action: 'Resident deleted', targetType: 'Barangay record', targetRef: `${target.firstName} ${target.lastName}`, detail: 'Resident record removed.' })
    toast('Resident removed.', 'info')
    return true
  }

  function addHousehold(input: Omit<Household, 'id' | 'createdAt' | 'updatedAt'>) {
    if (!canManageBarangay(input.barangay)) return null
    const now = new Date().toISOString()
    const item: Household = { ...input, id: uid('hh'), members: input.members ?? [], createdAt: now, updatedAt: now }
    setHouseholds((prev) => [item, ...prev])
    recordAudit({ action: 'Household recorded', targetType: 'Barangay record', targetRef: item.householdNo ?? item.id, detail: `Household recorded in ${item.barangay}.` })
    toast('Household saved.')
    return item
  }
  function updateHousehold(id: string, patch: Partial<Omit<Household, 'id'>>) {
    const target = households.find((h) => h.id === id)
    if (!target || !canManageBarangay(target.barangay)) return null
    const updated: Household = { ...target, ...patch, id: target.id, updatedAt: new Date().toISOString() }
    setHouseholds((prev) => prev.map((h) => (h.id === id ? updated : h)))
    recordAudit({ action: 'Household updated', targetType: 'Barangay record', targetRef: updated.householdNo ?? updated.id, detail: 'Household record updated.' })
    toast('Household updated.')
    return updated
  }
  function deleteHousehold(id: string) {
    const target = households.find((h) => h.id === id)
    if (!target || !canManageBarangay(target.barangay)) return false
    setHouseholds((prev) => prev.filter((h) => h.id !== id))
    recordAudit({ action: 'Household deleted', targetType: 'Barangay record', targetRef: target.householdNo ?? target.id, detail: 'Household record removed.' })
    toast('Household removed.', 'info')
    return true
  }

  function addBarangayDocument(input: Omit<BarangayDocument, 'id' | 'ref' | 'createdAt'>) {
    if (!canManageBarangay(input.barangay)) return null
    const item: BarangayDocument = { ...input, id: uid('brgydoc'), ref: `BD-${Date.now().toString(36).toUpperCase()}`, createdAt: new Date().toISOString(), status: input.status ?? 'Pending' }
    setBarangayDocuments((prev) => [item, ...prev])
    recordAudit({ action: 'Barangay document requested', targetType: 'Barangay record', targetRef: item.ref, detail: `${item.type} requested for ${item.residentName}.` })
    toast('Document request saved.')
    return item
  }

  function requestBarangayDocument(type: BarangayDocumentType, purpose?: string, notes?: string) {
    if (!currentUser || !currentUser.barangay) {
      toast('Sign in to request a barangay document.', 'info')
      return null
    }
    const item: BarangayDocument = {
      id: uid('brgydoc'), ref: `BD-${Date.now().toString(36).toUpperCase()}`,
      barangay: currentUser.barangay, type, residentName: currentUser.name, purpose, notes,
      status: 'Pending', createdAt: new Date().toISOString(), createdBy: currentUser.id,
    }
    setBarangayDocuments((prev) => [item, ...prev])
    notify({ userId: currentUser.id, title: `${item.type} request submitted`, message: `Reference ${item.ref} was received by your barangay. You can follow each status change from Track.`, type: 'application', link: `/track?ref=${item.ref}` })
    recordAudit({ action: 'Barangay document requested', targetType: 'Barangay record', targetRef: item.ref, detail: `${item.type} requested by ${currentUser.name}.` })
    toast('Barangay document request submitted.')
    return item
  }
  function updateBarangayDocument(id: string, patch: Partial<Omit<BarangayDocument, 'id'>>) {
    const target = barangayDocuments.find((d) => d.id === id)
    if (!target || !canManageBarangay(target.barangay)) return null
    const updated: BarangayDocument = { ...target, ...patch, id: target.id }
    setBarangayDocuments((prev) => prev.map((d) => (d.id === id ? updated : d)))
    recordAudit({ action: 'Barangay document updated', targetType: 'Barangay record', targetRef: updated.ref, detail: `${updated.type} status: ${updated.status}.` })
    if (target.createdBy && target.createdBy !== currentUser?.id) {
      notify({ userId: target.createdBy, title: `${updated.type}: ${updated.status}`, message: `${updated.ref} — ${updated.status}.`, type: 'application', link: `/track?ref=${updated.ref}` })
    }
    toast('Document updated.')
    return updated
  }
  function deleteBarangayDocument(id: string) {
    const target = barangayDocuments.find((d) => d.id === id)
    if (!target || !canManageBarangay(target.barangay)) return false
    setBarangayDocuments((prev) => prev.filter((d) => d.id !== id))
    recordAudit({ action: 'Barangay document deleted', targetType: 'Barangay record', targetRef: target.ref, detail: 'Document request removed.' })
    toast('Document removed.', 'info')
    return true
  }

  function addBarangayBlotter(input: Omit<BarangayBlotter, 'id' | 'ref' | 'createdAt'>) {
    if (!canViewBlotter(input.barangay)) return null
    const item: BarangayBlotter = { ...input, id: uid('blotter'), ref: `BLT-${Date.now().toString(36).toUpperCase()}`, createdAt: new Date().toISOString(), restricted: true }
    setBarangayBlotters((prev) => [item, ...prev])
    recordAudit({ action: 'Blotter entry recorded', targetType: 'Barangay record', targetRef: item.ref, detail: `Blotter entry recorded in ${item.barangay}.` })
    toast('Blotter entry saved.')
    return item
  }
  function updateBarangayBlotter(id: string, patch: Partial<Omit<BarangayBlotter, 'id'>>) {
    const target = barangayBlotters.find((b) => b.id === id)
    if (!target || !canViewBlotter(target.barangay)) return null
    const updated: BarangayBlotter = { ...target, ...patch, id: target.id }
    setBarangayBlotters((prev) => prev.map((b) => (b.id === id ? updated : b)))
    recordAudit({ action: 'Blotter entry updated', targetType: 'Barangay record', targetRef: updated.ref, detail: 'Blotter entry updated.' })
    toast('Blotter entry updated.')
    return updated
  }
  function deleteBarangayBlotter(id: string) {
    const target = barangayBlotters.find((b) => b.id === id)
    if (!target || !canViewBlotter(target.barangay)) return false
    setBarangayBlotters((prev) => prev.filter((b) => b.id !== id))
    recordAudit({ action: 'Blotter entry deleted', targetType: 'Barangay record', targetRef: target.ref, detail: 'Blotter entry removed.' })
    toast('Blotter entry removed.', 'info')
    return true
  }

  function addBarangayAnnouncement(input: Omit<BarangayAnnouncement, 'id' | 'date'>) {
    if (!canManageBarangay(input.barangay)) return null
    const item: BarangayAnnouncement = { ...input, id: uid('brgyann'), date: new Date().toISOString(), pinned: input.pinned ?? false }
    setBarangayAnnouncements((prev) => [item, ...prev])
    recordAudit({ action: 'Barangay announcement published', targetType: 'Barangay record', targetRef: item.title, detail: `Announcement published in ${item.barangay}.` })
    toast('Announcement published.')
    return item
  }
  function updateBarangayAnnouncement(id: string, patch: Partial<Omit<BarangayAnnouncement, 'id'>>) {
    const target = barangayAnnouncements.find((a) => a.id === id)
    if (!target || !canManageBarangay(target.barangay)) return null
    const updated: BarangayAnnouncement = { ...target, ...patch, id: target.id }
    setBarangayAnnouncements((prev) => prev.map((a) => (a.id === id ? updated : a)))
    recordAudit({ action: 'Barangay announcement updated', targetType: 'Barangay record', targetRef: updated.title, detail: 'Announcement updated.' })
    toast('Announcement updated.')
    return updated
  }
  function deleteBarangayAnnouncement(id: string) {
    const target = barangayAnnouncements.find((a) => a.id === id)
    if (!target || !canManageBarangay(target.barangay)) return false
    setBarangayAnnouncements((prev) => prev.filter((a) => a.id !== id))
    recordAudit({ action: 'Barangay announcement deleted', targetType: 'Barangay record', targetRef: target.title, detail: 'Announcement removed.' })
    toast('Announcement removed.', 'info')
    return true
  }

  function addBarangayOfficial(input: Omit<BarangayOfficial, 'id'>) {
    if (!canManageBarangay(input.barangay)) return null
    const item: BarangayOfficial = { ...input, id: uid('brgyoff'), active: input.active ?? true }
    setBarangayOfficials((prev) => [item, ...prev])
    recordAudit({ action: 'Barangay official added', targetType: 'Barangay record', targetRef: item.name, detail: `${item.position} added in ${item.barangay}.` })
    toast('Official added.')
    return item
  }
  function updateBarangayOfficial(id: string, patch: Partial<Omit<BarangayOfficial, 'id'>>) {
    const target = barangayOfficials.find((o) => o.id === id)
    if (!target || !canManageBarangay(target.barangay)) return null
    const updated: BarangayOfficial = { ...target, ...patch, id: target.id }
    setBarangayOfficials((prev) => prev.map((o) => (o.id === id ? updated : o)))
    recordAudit({ action: 'Barangay official updated', targetType: 'Barangay record', targetRef: updated.name, detail: 'Official record updated.' })
    toast('Official updated.')
    return updated
  }
  function deleteBarangayOfficial(id: string) {
    const target = barangayOfficials.find((o) => o.id === id)
    if (!target || !canManageBarangay(target.barangay)) return false
    setBarangayOfficials((prev) => prev.filter((o) => o.id !== id))
    recordAudit({ action: 'Barangay official deleted', targetType: 'Barangay record', targetRef: target.name, detail: 'Official removed.' })
    toast('Official removed.', 'info')
    return true
  }

  function addSeniorPwdRecord(input: Omit<SeniorPwdRecord, 'id' | 'registeredAt'>) {
    if (!canManageBarangay(input.barangay)) return null
    const item: SeniorPwdRecord = { ...input, id: uid('seniorpwd'), registeredAt: new Date().toISOString(), restricted: true }
    setSeniorPwdRecords((prev) => [item, ...prev])
    recordAudit({ action: 'Senior/PWD record added', targetType: 'Barangay record', targetRef: item.name, detail: `${item.type} record added in ${item.barangay}.` })
    toast('Record saved.')
    return item
  }
  function updateSeniorPwdRecord(id: string, patch: Partial<Omit<SeniorPwdRecord, 'id'>>) {
    const target = seniorPwdRecords.find((r) => r.id === id)
    if (!target || !canManageBarangay(target.barangay)) return null
    const updated: SeniorPwdRecord = { ...target, ...patch, id: target.id }
    setSeniorPwdRecords((prev) => prev.map((r) => (r.id === id ? updated : r)))
    recordAudit({ action: 'Senior/PWD record updated', targetType: 'Barangay record', targetRef: updated.name, detail: 'Record updated.' })
    toast('Record updated.')
    return updated
  }
  function deleteSeniorPwdRecord(id: string) {
    const target = seniorPwdRecords.find((r) => r.id === id)
    if (!target || !canManageBarangay(target.barangay)) return false
    setSeniorPwdRecords((prev) => prev.filter((r) => r.id !== id))
    recordAudit({ action: 'Senior/PWD record deleted', targetType: 'Barangay record', targetRef: target.name, detail: 'Record removed.' })
    toast('Record removed.', 'info')
    return true
  }

  function addDisasterRecord(input: Omit<DisasterRecord, 'id' | 'createdAt'>) {
    if (!canManageBarangay(input.barangay)) return null
    const item: DisasterRecord = { ...input, id: uid('disaster'), createdAt: new Date().toISOString(), status: input.status ?? 'Ongoing' }
    setDisasterRecords((prev) => [item, ...prev])
    recordAudit({ action: 'Disaster record added', targetType: 'Barangay record', targetRef: item.type, detail: `Disaster record added in ${item.barangay}.` })
    toast('Disaster record saved.')
    return item
  }
  function updateDisasterRecord(id: string, patch: Partial<Omit<DisasterRecord, 'id'>>) {
    const target = disasterRecords.find((r) => r.id === id)
    if (!target || !canManageBarangay(target.barangay)) return null
    const updated: DisasterRecord = { ...target, ...patch, id: target.id }
    setDisasterRecords((prev) => prev.map((r) => (r.id === id ? updated : r)))
    recordAudit({ action: 'Disaster record updated', targetType: 'Barangay record', targetRef: updated.type, detail: 'Record updated.' })
    toast('Record updated.')
    return updated
  }
  function deleteDisasterRecord(id: string) {
    const target = disasterRecords.find((r) => r.id === id)
    if (!target || !canManageBarangay(target.barangay)) return false
    setDisasterRecords((prev) => prev.filter((r) => r.id !== id))
    recordAudit({ action: 'Disaster record deleted', targetType: 'Barangay record', targetRef: target.type, detail: 'Record removed.' })
    toast('Record removed.', 'info')
    return true
  }


  function findCitizenIdByToken(token: string) {
    return citizenIds.find((id) => id.verificationToken === token)
  }

  function findCitizenIdByUser(userId: string) {
    return citizenIds.find((id) => id.userId === userId)
  }

  function hasCitizenConsent(userId: string, purpose: string) {
    return citizenConsents.some((c) => c.userId === userId && c.purpose === purpose && c.granted && !c.revokedAt)
  }

  function grantCitizenConsent(userId: string, purpose: string) {
    const item: CitizenConsent = { id: uid('consent'), userId, purpose, granted: true, grantedAt: new Date().toISOString(), version: '1.0' }
    setCitizenConsents((prev) => [item, ...prev])
    recordAudit({ action: 'Citizen consent granted', targetType: 'Citizen ID', targetRef: userId, detail: purpose })
    return item
  }

  function revokeCitizenConsent(id: string) {
    const target = citizenConsents.find((c) => c.id === id)
    if (!target) return false
    setCitizenConsents((prev) => prev.map((c) => (c.id === id ? { ...c, granted: false, revokedAt: new Date().toISOString() } : c)))
    recordAudit({ action: 'Citizen consent revoked', targetType: 'Citizen ID', targetRef: target.userId, detail: target.purpose })
    toast('Consent revoked.', 'info')
    return true
  }

  async function createCitizenId(input: { userId: string; photoDataUrl?: string; consent: boolean }) {
    const user = users.find((u) => u.id === input.userId)
    if (!user || !input.consent) return null
    if (!hasCitizenConsent(input.userId, 'digital-citizen-id')) {
      grantCitizenConsent(input.userId, 'digital-citizen-id')
    }
    const consent = citizenConsents.find((c) => c.userId === input.userId && c.purpose === 'digital-citizen-id' && c.granted && !c.revokedAt) ?? grantCitizenConsent(input.userId, 'digital-citizen-id')
    const existing = findCitizenIdByUser(input.userId)
    if (existing) return existing
    const citizenNumber = `BBY-${new Date().getFullYear()}-${Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)}`
    const token = crypto.randomUUID()
    const profile = { name: user.name, email: user.email, mobile: user.mobile, barangay: user.barangay, address: user.address ?? '' }
    const encryptedProfile = await encryptProfile(input.userId, profile)
    const item: DigitalCitizenId = {
      id: uid('citizenid'),
      userId: input.userId,
      citizenNumber,
      status: user.role === 'resident' && user.verifiedEmail ? 'Active' : 'Pending',
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      photoDataUrl: input.photoDataUrl,
      verifiedResident: user.role === 'resident' && user.verifiedEmail,
      verificationToken: token,
      publicVerificationCode: token.slice(0, 8).toUpperCase(),
      encryptedProfile,
      consentId: consent.id,
    }
    setCitizenIds((prev) => [item, ...prev])
    recordAudit({ action: 'Digital Citizen ID created', targetType: 'Citizen ID', targetRef: item.citizenNumber, detail: 'Citizen ID issued.' })
    toast('Digital Citizen ID created.')
    return item
  }

  function updateCitizenId(id: string, patch: Partial<Pick<DigitalCitizenId, 'photoDataUrl' | 'status'>>) {
    const target = citizenIds.find((c) => c.id === id)
    if (!target || !canManageCitizenId(target.userId)) return null
    const updated = { ...target, ...patch }
    setCitizenIds((prev) => prev.map((c) => (c.id === id ? updated : c)))
    recordAudit({ action: 'Digital Citizen ID updated', targetType: 'Citizen ID', targetRef: updated.citizenNumber, detail: 'Citizen ID updated.' })
    toast('Digital Citizen ID updated.')
    return updated
  }

  function revokeCitizenId(id: string, reason?: string) {
    const target = citizenIds.find((c) => c.id === id)
    if (!target || !canManageCitizenId(target.userId)) return false
    setCitizenIds((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'Revoked', revokedReason: reason } : c)))
    recordAudit({ action: 'Digital Citizen ID revoked', targetType: 'Citizen ID', targetRef: target.citizenNumber, detail: reason ?? 'Revoked by holder.' })
    toast('Digital Citizen ID revoked.', 'info')
    return true
  }

  function verifyCitizenId(id: string, verified: boolean, verifiedBy?: string) {
    if (!canVerifyCitizenId()) return null
    const target = citizenIds.find((c) => c.id === id)
    if (!target) return null
    const updated: DigitalCitizenId = {
      ...target,
      verifiedResident: verified,
      status: verified ? 'Active' : 'Pending',
      verifiedBy: verified ? (verifiedBy ?? currentUser?.id) : undefined,
      verifiedAt: verified ? new Date().toISOString() : undefined,
      lastVerifiedAt: new Date().toISOString(),
    }
    setCitizenIds((prev) => prev.map((c) => (c.id === id ? updated : c)))
    recordAudit({ action: verified ? 'Digital Citizen ID verified' : 'Digital Citizen ID verification removed', targetType: 'Citizen ID', targetRef: updated.citizenNumber, detail: verified ? 'Resident status verified.' : 'Verification removed.' })
    toast(verified ? 'Resident status verified.' : 'Verification removed.', verified ? 'success' : 'info')
    return updated
  }

  function createDocumentAuth(input: { citizenId: string; documentRef: string; documentType: string }) {
    const citizen = citizenIds.find((c) => c.id === input.citizenId)
    if (!citizen || !canManageCitizenId(citizen.userId)) return null
    const item: CitizenDocumentAuth = {
      id: uid('docauth'),
      citizenId: input.citizenId,
      userId: citizen.userId,
      documentRef: input.documentRef,
      documentType: input.documentType,
      issuedAt: new Date().toISOString(),
      authCode: crypto.randomUUID(),
      status: 'Issued',
    }
    setCitizenDocumentAuths((prev) => [item, ...prev])
    recordAudit({ action: 'Document authentication issued', targetType: 'Citizen ID', targetRef: item.authCode, detail: `${input.documentType} for ${citizen.citizenNumber}.` })
    toast('Document authentication code created.')
    return item
  }

  function verifyDocumentAuth(authCode: string) {
    const target = citizenDocumentAuths.find((a) => a.authCode === authCode)
    if (!target) return null
    const updated = { ...target, status: 'Verified' as const, verifiedAt: new Date().toISOString(), verifiedBy: currentUser?.id }
    setCitizenDocumentAuths((prev) => prev.map((a) => (a.id === target.id ? updated : a)))
    recordAudit({ action: 'Document authentication verified', targetType: 'Citizen ID', targetRef: authCode, detail: 'Document authentication verified.' })
    return updated
  }

  function addBusiness(input: Omit<Business, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'verifiedBy' | 'verifiedAt'> & { status?: BusinessStatus }) {
    if (!currentUser) return null
    const ownerId = input.ownerId ?? currentUser.id
    if (!canManageBusiness({ ...input, id: '', createdAt: '', updatedAt: '', status: input.status ?? 'Pending', ownerId } as Business)) return null
    const item: Business = {
      ...input,
      id: uid('biz'),
      status: input.status ?? 'Pending',
      ownerId,
      ownerName: input.ownerName ?? currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setBusinesses((prev) => [item, ...prev])
    recordAudit({ action: 'Business registered', targetType: 'Business', targetRef: item.name, detail: `${item.category} in ${item.barangay}.` })
    toast('Business registered.')
    return item
  }

  function updateBusiness(id: string, patch: Partial<Omit<Business, 'id'>>) {
    const target = businesses.find((b) => b.id === id)
    if (!target || !canManageBusiness(target)) return null
    const updated: Business = { ...target, ...patch, id: target.id, updatedAt: new Date().toISOString() }
    setBusinesses((prev) => prev.map((b) => (b.id === id ? updated : b)))
    recordAudit({ action: 'Business updated', targetType: 'Business', targetRef: updated.name, detail: 'Business profile updated.' })
    toast('Business updated.')
    return updated
  }

  function deleteBusiness(id: string) {
    const target = businesses.find((b) => b.id === id)
    if (!target || !canManageBusiness(target)) return false
    setBusinesses((prev) => prev.filter((b) => b.id !== id))
    recordAudit({ action: 'Business deleted', targetType: 'Business', targetRef: target.name, detail: 'Business removed.' })
    toast('Business removed.', 'info')
    return true
  }

  function verifyBusiness(id: string, verified: boolean, verifiedBy?: string) {
    if (!canVerifyBusiness()) return null
    const target = businesses.find((b) => b.id === id)
    if (!target) return null
    const updated: Business = {
      ...target,
      status: verified ? 'Verified' : 'Rejected',
      verifiedBy: verified ? (verifiedBy ?? currentUser?.id) : undefined,
      verifiedAt: verified ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    }
    setBusinesses((prev) => prev.map((b) => (b.id === id ? updated : b)))
    recordAudit({ action: verified ? 'Business verified' : 'Business verification rejected', targetType: 'Business', targetRef: updated.name, detail: verified ? 'Business verified.' : 'Business rejected.' })
    toast(verified ? 'Business verified.' : 'Business rejected.', verified ? 'success' : 'info')
    return updated
  }

  function addCityOfficial(input: Omit<CityOfficial, 'id' | 'createdAt' | 'updatedAt'>) {
    if (!canManageCityOfficial()) return null
    const item: CityOfficial = { ...input, id: uid('cityoff'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), displayOrder: input.displayOrder ?? 0, active: input.active ?? true }
    setCityOfficials((prev) => [item, ...prev])
    recordAudit({ action: 'City official added', targetType: 'City official', targetRef: item.name, detail: `${item.position} added.` })
    toast('City official added.')
    return item
  }

  function updateCityOfficial(id: string, patch: Partial<Omit<CityOfficial, 'id'>>) {
    if (!canManageCityOfficial()) return null
    const target = cityOfficials.find((o) => o.id === id)
    if (!target) return null
    const updated: CityOfficial = { ...target, ...patch, id: target.id, updatedAt: new Date().toISOString() }
    setCityOfficials((prev) => prev.map((o) => (o.id === id ? updated : o)))
    recordAudit({ action: 'City official updated', targetType: 'City official', targetRef: updated.name, detail: 'City official updated.' })
    toast('City official updated.')
    return updated
  }

  function deleteCityOfficial(id: string) {
    if (!canManageCityOfficial()) return false
    const target = cityOfficials.find((o) => o.id === id)
    if (!target) return false
    setCityOfficials((prev) => prev.filter((o) => o.id !== id))
    recordAudit({ action: 'City official deleted', targetType: 'City official', targetRef: target.name, detail: 'City official removed.' })
    toast('City official removed.', 'info')
    return true
  }

  function addHotline(input: Omit<Hotline, 'id'>) {
    if (!canManageHotline()) return null
    const item: Hotline = { ...input, id: uid('hotline') }
    setHotlines((prev) => [item, ...prev])
    recordAudit({ departmentId: 'cdrrmo', action: 'Emergency hotline added', targetType: 'Hotline', targetRef: item.name, detail: `${item.name} (${item.display}) added to the emergency directory.` })
    toast('Emergency hotline added.')
    return item
  }

  function updateHotline(id: string, patch: Partial<Omit<Hotline, 'id'>>) {
    if (!canManageHotline()) return null
    const target = hotlines.find((h) => h.id === id)
    if (!target) return null
    const updated: Hotline = { ...target, ...patch, id: target.id }
    setHotlines((prev) => prev.map((h) => (h.id === id ? updated : h)))
    recordAudit({ departmentId: 'cdrrmo', action: 'Emergency hotline updated', targetType: 'Hotline', targetRef: updated.name, detail: `${target.name} updated.` })
    toast('Emergency hotline updated.')
    return updated
  }

  function deleteHotline(id: string) {
    if (!canManageHotline()) return false
    const target = hotlines.find((h) => h.id === id)
    if (!target) return false
    setHotlines((prev) => prev.filter((h) => h.id !== id))
    recordAudit({ departmentId: 'cdrrmo', action: 'Emergency hotline deleted', targetType: 'Hotline', targetRef: target.name, detail: `${target.name} removed from the emergency directory.` })
    toast('Emergency hotline removed.', 'info')
    return true
  }

  function addEvacuationCenter(input: Omit<EvacuationCenter, 'id'>) {
    if (!canManageEvacuationCenter()) return null
    const item: EvacuationCenter = { ...input, id: uid('evac') }
    setEvacuationCenters((prev) => [item, ...prev])
    recordAudit({ departmentId: 'cdrrmo', action: 'Evacuation center added', targetType: 'Evacuation center', targetRef: item.name, detail: `${item.name} added to evacuation centers.` })
    toast('Evacuation center added.')
    return item
  }

  function updateEvacuationCenter(id: string, patch: Partial<Omit<EvacuationCenter, 'id'>>) {
    if (!canManageEvacuationCenter()) return null
    const target = evacuationCenters.find((c) => c.id === id)
    if (!target) return null
    const updated: EvacuationCenter = { ...target, ...patch, id: target.id }
    setEvacuationCenters((prev) => prev.map((c) => (c.id === id ? updated : c)))
    recordAudit({ departmentId: 'cdrrmo', action: 'Evacuation center updated', targetType: 'Evacuation center', targetRef: updated.name, detail: `${target.name} updated.` })
    toast('Evacuation center updated.')
    return updated
  }

  function deleteEvacuationCenter(id: string) {
    if (!canManageEvacuationCenter()) return false
    const target = evacuationCenters.find((c) => c.id === id)
    if (!target) return false
    setEvacuationCenters((prev) => prev.filter((c) => c.id !== id))
    recordAudit({ departmentId: 'cdrrmo', action: 'Evacuation center deleted', targetType: 'Evacuation center', targetRef: target.name, detail: `${target.name} removed from evacuation centers.` })
    toast('Evacuation center removed.', 'info')
    return true
  }

  const value: AppContextValue = {
    theme, toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
    users, currentUser, isStaff, login, logout, register, verifyAccount, resetPassword, updateProfile, updatePrefs, toggleSaved,
    applications, reports, votedReports, upvoteReport, submitApplication, submitReport, submitEmergency, updateApplication, updateReport,
    announcements, addAnnouncement, togglePinAnnouncement, deleteAnnouncement,
    alerts, addAlert, toggleAlert, deleteAlert,
    notifications, visibleNotifications, unreadCount, markNotificationRead, markAllRead, updateUserRole, toggleUserActive,
    assignApplication, reviewApplicationDocument, addApplicationDocument, assignReport, addReportDocument, auditLog, recordDepartmentReport,
    destinations, addDestination, updateDestination, deleteDestination,
    barangayProfiles, upsertBarangayProfile, deleteBarangayProfile,
    residents, addResident, updateResident, deleteResident,
    households, addHousehold, updateHousehold, deleteHousehold,
    barangayDocuments, addBarangayDocument, requestBarangayDocument, updateBarangayDocument, deleteBarangayDocument,
    barangayBlotters, addBarangayBlotter, updateBarangayBlotter, deleteBarangayBlotter,
    barangayAnnouncements, addBarangayAnnouncement, updateBarangayAnnouncement, deleteBarangayAnnouncement,
    barangayOfficials, addBarangayOfficial, updateBarangayOfficial, deleteBarangayOfficial,
    seniorPwdRecords, addSeniorPwdRecord, updateSeniorPwdRecord, deleteSeniorPwdRecord,
    disasterRecords, addDisasterRecord, updateDisasterRecord, deleteDisasterRecord,
    citizenIds, citizenConsents, citizenDocumentAuths,
    createCitizenId, updateCitizenId, revokeCitizenId,
    grantCitizenConsent, revokeCitizenConsent, hasCitizenConsent,
    verifyCitizenId, createDocumentAuth, verifyDocumentAuth,
    findCitizenIdByToken, findCitizenIdByUser,
    canManageCitizenId, canVerifyCitizenId,
    businesses, addBusiness, updateBusiness, deleteBusiness, verifyBusiness,
    canManageBusiness, canVerifyBusiness,
    cityOfficials, addCityOfficial, updateCityOfficial, deleteCityOfficial,
    canManageCityOfficial,
    hotlines, addHotline, updateHotline, deleteHotline,
    canManageHotline,
    evacuationCenters, addEvacuationCenter, updateEvacuationCenter, deleteEvacuationCenter,
    canManageEvacuationCenter,
    canManageBarangay, canViewBlotter,
    advisories, addAdvisory, deleteAdvisory, resetDemo, toast, toasts,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
