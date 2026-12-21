/**
 * BAYBAY GO · Supabase adapter (production backend layer)
 *
 * The app runs in local mode by default and stores records in the
 * browser. This module is the typed bridge for a production deployment:
 * set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to enable it.
 *
 * Security model:
 * - Row Level Security (see supabase/schema.sql) limits every query by role
 *   and department. This adapter never uses a service-role key in the browser.
 * - Staff workflow changes use SECURITY DEFINER RPCs that append the timeline,
 *   write notifications, and enforce department scope on the server.
 * - Public tracking uses get_public_tracking(), which returns no personal data.
 */
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js'
import type {
  AppNotification, Application, ApplicationStatus, Report, ReportPriority, ReportStatus, TimelineEvent, UploadedFile,
} from '../data/types'

const env = import.meta.env as Record<string, string | undefined>
const supabaseUrl = env.VITE_SUPABASE_URL?.trim() ?? ''
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// Untyped schema generic: the hand-written row mappers below are the type boundary.
// Generate database types with `supabase gen types` if you want stricter queries.
type Client = SupabaseClient<any>
type Row = Record<string, unknown>

let client: Client | null = null

export function getSupabase(): Client | null {
  if (!isSupabaseConfigured) return null
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    }) as unknown as Client
  }
  return client
}

function db(): Client {
  const c = getSupabase()
  if (!c) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  return c
}

function unwrap<T = unknown>(result: { data?: unknown; error: { message: string } | null }, emptyMessage = 'No data was returned.'): T {
  if (result.error) throw new Error(result.error.message)
  if (result.data === null || result.data === undefined) throw new Error(emptyMessage)
  return result.data as T
}

const asRow = (value: unknown): Row => (value && typeof value === 'object' ? (value as Row) : {})
const asText = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback)
const asNumber = (value: unknown, fallback = 0): number => {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : fallback
}

function mapTimeline(value: unknown): TimelineEvent[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const row = asRow(item)
    return { status: asText(row.status), note: asText(row.note), at: asText(row.at), by: typeof row.by === 'string' ? row.by : undefined }
  })
}

function mapFiles(value: unknown): UploadedFile[] {
  if (!Array.isArray(value)) return []
  return value.map((item) => {
    const row = asRow(item)
    return { name: asText(row.name, 'file'), size: asNumber(row.size), type: asText(row.type), dataUrl: typeof row.dataUrl === 'string' ? row.dataUrl : undefined }
  })
}

function mapApplication(row: Row): Application {
  const appointment = row.appointment ? asRow(row.appointment) : null
  return {
    id: asText(row.id), ref: asText(row.ref), serviceId: asText(row.service_id), serviceName: asText(row.service_name),
    departmentId: asText(row.department_id), userId: asText(row.user_id), applicantName: asText(row.applicant_name),
    email: asText(row.email), mobile: asText(row.mobile), address: asText(row.address), barangay: asText(row.barangay),
    purpose: asText(row.purpose), formData: asRow(row.form_data) as Record<string, string>,
    appointment: appointment ? { date: asText(appointment.date), time: asText(appointment.time), office: asText(appointment.office) } : undefined,
    attachments: mapFiles(row.attachments), status: asText(row.status, 'Submitted') as ApplicationStatus,
    submittedAt: asText(row.submitted_at), updatedAt: asText(row.updated_at), timeline: mapTimeline(row.timeline),
  }
}

function mapReport(row: Row): Report {
  return {
    id: asText(row.id), ref: asText(row.ref), category: asText(row.category, 'Road Damage') as Report['category'],
    title: asText(row.title), description: asText(row.description), lat: asNumber(row.lat), lng: asNumber(row.lng),
    address: asText(row.address), barangay: asText(row.barangay), status: asText(row.status, 'Submitted') as ReportStatus,
    priority: asText(row.priority, 'Medium') as ReportPriority, departmentId: asText(row.department_id),
    userId: typeof row.user_id === 'string' ? row.user_id : undefined,
    reporterName: asText(row.reporter_name, 'Resident'),
    reporterContact: typeof row.reporter_contact === 'string' ? row.reporter_contact : undefined,
    createdAt: asText(row.created_at), updatedAt: asText(row.updated_at), attachments: mapFiles(row.attachments),
    timeline: mapTimeline(row.timeline), upvotes: asNumber(row.upvotes),
  }
}

function mapNotification(row: Row): AppNotification {
  const userId = asText(row.user_id)
  return {
    id: asText(row.id), userId, title: asText(row.title), message: asText(row.body),
    type: asText(row.kind, 'system') as AppNotification['type'], createdAt: asText(row.created_at),
    readBy: row.read ? [userId] : [], link: typeof row.link === 'string' ? row.link : undefined,
  }
}

export interface RemoteProfile {
  id: string
  fullName: string
  email: string
  mobile: string
  role: 'visitor' | 'resident' | 'personnel' | 'department_admin' | 'system_admin'
  departmentId?: string
  barangay: string
  address: string
  verifiedEmail: boolean
  verifiedMobile: boolean
  active: boolean
  prefs: Record<string, boolean>
  createdAt: string
}

function mapProfile(row: Row): RemoteProfile {
  return {
    id: asText(row.id), fullName: asText(row.full_name), email: asText(row.email), mobile: asText(row.mobile),
    role: asText(row.role, 'resident') as RemoteProfile['role'],
    departmentId: typeof row.department_id === 'string' ? row.department_id : undefined,
    barangay: asText(row.barangay), address: asText(row.address), verifiedEmail: Boolean(row.verified_email),
    verifiedMobile: Boolean(row.verified_mobile), active: row.active !== false, prefs: asRow(row.prefs) as Record<string, boolean>,
    createdAt: asText(row.created_at),
  }
}

export interface PublicTracking {
  kind: 'service' | 'report'
  ref: string
  title: string
  status: string
  timeline: TimelineEvent[]
  updatedAt: string
}

export type StorageBucket = 'application-documents' | 'report-media'

export const baybayApi = {
  /* ----------------------------- Authentication ---------------------------- */
  async signIn(email: string, password: string): Promise<Session> {
    const { data, error } = await db().auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
    if (!data?.session) throw new Error('Sign in failed. Confirm your email first.')
    return data.session
  },

  async signUp(input: { email: string; password: string; fullName: string; mobile: string; barangay: string; address: string }) {
    const { data, error } = await db().auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: { full_name: input.fullName, mobile: input.mobile, barangay: input.barangay, address: input.address },
        emailRedirectTo: `${window.location.origin}/verify`,
      },
    })
    if (error) throw new Error(error.message)
    return { userId: data.user?.id ?? null, needsEmailConfirmation: !data.session }
  },

  async signOut() {
    const { error } = await db().auth.signOut()
    if (error) throw new Error(error.message)
  },

  async getSession(): Promise<Session | null> {
    const { data, error } = await db().auth.getSession()
    if (error) throw new Error(error.message)
    return data.session
  },

  async sendPasswordReset(email: string) {
    const { error } = await db().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/forgot` })
    if (error) throw new Error(error.message)
  },

  async verifyEmailOtp(email: string, token: string) {
    const { data, error } = await db().auth.verifyOtp({ email, token, type: 'email' })
    if (error) throw new Error(error.message)
    if (!data.session) throw new Error('Verification failed. Request a new code and try again.')
    return data.session
  },

  async updatePassword(password: string) {
    const { error } = await db().auth.updateUser({ password })
    if (error) throw new Error(error.message)
  },

  onAuthStateChange(callback: (session: Session | null) => void) {
    const { data } = db().auth.onAuthStateChange((_event, session) => callback(session))
    return () => data.subscription.unsubscribe()
  },

  /* -------------------------------- Profiles ------------------------------- */
  async fetchProfile(userId: string): Promise<RemoteProfile | null> {
    const { data, error } = await db().from('profiles').select('*').eq('id', userId).maybeSingle()
    if (error) throw new Error(error.message)
    return data ? mapProfile(asRow(data)) : null
  },

  async updateProfile(userId: string, patch: { fullName?: string; mobile?: string; barangay?: string; address?: string; prefs?: Record<string, boolean> }): Promise<RemoteProfile> {
    const fields: Row = {}
    if (patch.fullName !== undefined) fields.full_name = patch.fullName
    if (patch.mobile !== undefined) fields.mobile = patch.mobile
    if (patch.barangay !== undefined) fields.barangay = patch.barangay
    if (patch.address !== undefined) fields.address = patch.address
    if (patch.prefs !== undefined) fields.prefs = patch.prefs
    const data = unwrap(await db().from('profiles').update(fields).eq('id', userId).select('*').single(), 'Profile update failed.')
    return mapProfile(asRow(data))
  },

  async adminUpdateUser(input: { userId: string; role: RemoteProfile['role']; departmentId?: string | null; active: boolean }) {
    const { error } = await db().rpc('admin_update_user', {
      p_user_id: input.userId, p_role: input.role, p_department_id: input.departmentId ?? null, p_active: input.active,
    })
    if (error) throw new Error(error.message)
  },

  /* ------------------------------- Public data ----------------------------- */
  async listActiveAlerts() {
    const data = unwrap(await db().from('emergency_alerts').select('*').eq('active', true).order('issued_at', { ascending: false }), 'No alerts.')
    return (data as unknown as Row[]).map((r) => ({
      id: asText(r.id), title: asText(r.title), type: r.type, severity: r.severity, message: asText(r.message),
      areas: Array.isArray(r.areas) ? r.areas.map(String) : [], issuedAt: asText(r.issued_at), active: true, source: asText(r.source),
    }))
  },

  async listHotlines() {
    const data = unwrap(await db().from('hotlines').select('*').eq('active', true).order('sort_order'), 'No hotlines.')
    return data as unknown as Row[]
  },

  async listAnnouncements() {
    const data = unwrap(await db().from('announcements').select('*').eq('published', true).order('pinned', { ascending: false }).order('published_at', { ascending: false }), 'No announcements.')
    return data as unknown as Row[]
  },

  async listTransportAdvisories() {
    const data = unwrap(await db().from('transport_advisories').select('*').eq('active', true).order('created_at', { ascending: false }), 'No advisories.')
    return data as unknown as Row[]
  },

  /* ------------------------------ Applications ----------------------------- */
  async createApplication(input: {
    userId: string; serviceId: string; purpose: string; formData: Record<string, string>
    appointment?: { date: string; time: string; office: string }; attachments: UploadedFile[]
  }): Promise<Application> {
    const row = {
      user_id: input.userId, service_id: input.serviceId, purpose: input.purpose, form_data: input.formData,
      appointment: input.appointment ?? null, attachments: input.attachments,
    }
    // The prepare_application trigger fills ref, service snapshot, profile snapshot, status, and first timeline entry.
    const data = unwrap(await db().from('applications').insert(row).select('*').single(), 'The application could not be saved.')
    return mapApplication(asRow(data))
  },

  async listMyApplications(userId: string): Promise<Application[]> {
    const data = unwrap(await db().from('applications').select('*').eq('user_id', userId).order('submitted_at', { ascending: false }), 'No applications.')
    return (data as unknown as Row[]).map(mapApplication)
  },

  async updateApplicationStatus(applicationId: string, status: ApplicationStatus, note: string): Promise<Application> {
    const data = unwrap(await db().rpc('update_application_status', { p_application_id: applicationId, p_status: status, p_note: note }), 'Application update failed.')
    return mapApplication(asRow(data))
  },

  async trackPublic(ref: string): Promise<PublicTracking | null> {
    const { data, error } = await db().rpc('get_public_tracking', { p_ref: ref })
    if (error) throw new Error(error.message)
    const rows = (Array.isArray(data) ? data : data ? [data] : []) as Row[]
    if (!rows.length) return null
    const row = rows[0]
    return {
      kind: asText(row.kind) === 'report' ? 'report' : 'service', ref: asText(row.ref), title: asText(row.title),
      status: asText(row.status), timeline: mapTimeline(row.timeline), updatedAt: asText(row.updated_at),
    }
  },

  /* --------------------------------- Reports ------------------------------- */
  async createReport(input: {
    userId: string; category: Report['category']; title: string; description: string; lat: number; lng: number
    address: string; barangay: string; priority: ReportPriority; attachments: UploadedFile[]
  }): Promise<Report> {
    const row = {
      user_id: input.userId, category: input.category, title: input.title, description: input.description,
      lat: input.lat, lng: input.lng, address: input.address, barangay: input.barangay, priority: input.priority,
      attachments: input.attachments,
    }
    // The prepare_report trigger fills ref, routing department, reporter snapshot, status, and first timeline entry.
    const data = unwrap(await db().from('reports').insert(row).select('*').single(), 'The report could not be saved.')
    return mapReport(asRow(data))
  },

  async listMyReports(userId: string): Promise<Report[]> {
    const data = unwrap(await db().from('reports').select('*').eq('user_id', userId).order('created_at', { ascending: false }), 'No reports.')
    return (data as unknown as Row[]).map(mapReport)
  },

  /** Public city map and report list. Reads a view that excludes personal data. */
  async listPublicReports(): Promise<Report[]> {
    const data = unwrap(await db().from('public_report_tracking').select('*').order('created_at', { ascending: false }).limit(250), 'No public reports.')
    return (data as unknown as Row[]).map(mapReport)
  },

  async updateReportStatus(reportId: string, patch: { status?: ReportStatus; priority?: ReportPriority; departmentId?: string; note?: string }): Promise<Report> {
    const data = unwrap(await db().rpc('update_report_status', {
      p_report_id: reportId, p_status: patch.status ?? null, p_priority: patch.priority ?? null,
      p_department_id: patch.departmentId ?? null, p_note: patch.note ?? null,
    }), 'Report update failed.')
    return mapReport(asRow(data))
  },

  async upvoteReport(reportId: string): Promise<number> {
    return unwrap<number>(await db().rpc('upvote_report', { p_report_id: reportId }), 'Support could not be recorded.')
  },

  /* ------------------------------ Notifications ---------------------------- */
  async listNotifications(userId: string): Promise<AppNotification[]> {
    const data = unwrap(await db().from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100), 'No notifications.')
    return (data as unknown as Row[]).map(mapNotification)
  },

  async markNotificationRead(notificationId: string, read = true) {
    const { error } = await db().from('notifications').update({ read }).eq('id', notificationId)
    if (error) throw new Error(error.message)
  },

  async markAllNotificationsRead(userId: string) {
    const { error } = await db().from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false)
    if (error) throw new Error(error.message)
  },

  subscribeToNotifications(userId: string, onChange: (notification: AppNotification) => void) {
    const channel = db()
      .channel(`notifications:${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, (payload) => {
        onChange(mapNotification(asRow(payload.new)))
      })
      .subscribe()
    return () => { void db().removeChannel(channel) }
  },

  /* ------------------------------ Saved services --------------------------- */
  async listSavedServices(userId: string): Promise<string[]> {
    const data = unwrap(await db().from('saved_services').select('service_id').eq('user_id', userId), 'No saved services.')
    return (data as unknown as Row[]).map((row) => asText(row.service_id))
  },

  async addSavedService(userId: string, serviceId: string) {
    const { error } = await db().from('saved_services').upsert({ user_id: userId, service_id: serviceId })
    if (error) throw new Error(error.message)
  },

  async removeSavedService(userId: string, serviceId: string) {
    const { error } = await db().from('saved_services').delete().eq('user_id', userId).eq('service_id', serviceId)
    if (error) throw new Error(error.message)
  },

  /* --------------------------- Staff content tools ------------------------- */
  async createAnnouncement(input: { title: string; category: string; excerpt: string; body: string; pinned: boolean; authorId: string }) {
    const { error } = await db().from('announcements').insert({
      title: input.title, category: input.category, excerpt: input.excerpt, body: input.body,
      pinned: input.pinned, author_id: input.authorId, demo: false,
    })
    if (error) throw new Error(error.message)
  },

  async createEmergencyAlert(input: { title: string; type: string; severity: string; message: string; areas: string[]; authorId: string }) {
    const { error } = await db().from('emergency_alerts').insert({
      title: input.title, type: input.type, severity: input.severity, message: input.message,
      areas: input.areas, created_by: input.authorId,
    })
    if (error) throw new Error(error.message)
  },

  async createTransportAdvisory(input: { title: string; detail: string; routeId?: string; severity: string; authorId: string }) {
    const { error } = await db().from('transport_advisories').insert({
      title: input.title, detail: input.detail, route_id: input.routeId ?? null, severity: input.severity, created_by: input.authorId,
    })
    if (error) throw new Error(error.message)
  },

  /* ------------------------------- Storage --------------------------------- */
  async uploadPrivateFile(bucket: StorageBucket, userId: string, file: File): Promise<UploadedFile & { storagePath: string }> {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80) || 'upload'
    const storagePath = `${userId}/${crypto.randomUUID()}-${safeName}`
    const { error } = await db().storage.from(bucket).upload(storagePath, file, { contentType: file.type || 'application/octet-stream', upsert: false })
    if (error) throw new Error(error.message)
    return { name: file.name, size: file.size, type: file.type, storagePath }
  },

  async createSignedFileUrl(bucket: StorageBucket, storagePath: string, expiresInSeconds = 3600): Promise<string> {
    const data = unwrap<{ signedUrl: string }>(await db().storage.from(bucket).createSignedUrl(storagePath, expiresInSeconds), 'Could not create a file link.')
    return data.signedUrl
  },

  async removePrivateFile(bucket: StorageBucket, storagePath: string) {
    const { error } = await db().storage.from(bucket).remove([storagePath])
    if (error) throw new Error(error.message)
  },
}
