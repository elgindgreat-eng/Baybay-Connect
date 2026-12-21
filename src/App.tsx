import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Compass, House, LayoutGrid } from 'lucide-react'
import { lazy, useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { BrandMark, useDocTitle } from './components/ui'
import { AppProvider } from './context/AppContext'

const HomePage = lazy(() => import('./pages/HomePage'))
const ServicesPage = lazy(() => import('./pages/ServicesPage'))
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage'))
const ServiceApplyPage = lazy(() => import('./pages/ServiceApplyPage'))
const TrackPage = lazy(() => import('./pages/TrackPage'))
const ReportPage = lazy(() => import('./pages/ReportPage'))
const NewReportPage = lazy(() => import('./pages/NewReportPage'))
const TransportPage = lazy(() => import('./pages/TransportPage'))
const ExplorePage = lazy(() => import('./pages/ExplorePage'))
const DestinationPage = lazy(() => import('./pages/DestinationPage'))
const EmergencyPage = lazy(() => import('./pages/EmergencyPage'))
const GovernancePage = lazy(() => import('./pages/GovernancePage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const BarangayAdminPage = lazy(() => import('./pages/BarangayAdminPage'))
const DigitalIdPage = lazy(() => import('./pages/DigitalIdPage'))
const BusinessDirectoryPage = lazy(() => import('./pages/BusinessDirectoryPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const LoginPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage })))
const ForgotPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.ForgotPage })))
const VerifyPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.VerifyPage })))
const NotificationsPage = lazy(() => import('./pages/AccountPages').then((m) => ({ default: m.NotificationsPage })))
const SavedPage = lazy(() => import('./pages/AccountPages').then((m) => ({ default: m.SavedPage })))
const HelpPage = lazy(() => import('./pages/AccountPages').then((m) => ({ default: m.HelpPage })))

function SplashScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1900)
    return () => window.clearTimeout(timer)
  }, [onDone])

  return (
    <motion.div
      className="mesh-hero fixed inset-0 z-[200] flex cursor-pointer flex-col items-center justify-center overflow-hidden px-6 text-center text-white"
      onClick={onDone}
      role="status" aria-label="Loading Baybay GO"
      initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.5, ease: 'easeInOut' }}
    >
      <div className="bg-grid absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-aqua/30 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-20 bottom-1/4 h-80 w-80 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:h-[620px] sm:w-[620px]" aria-hidden="true" />
      <div className="spin-slow absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-cyan-200/25 sm:h-[500px] sm:w-[500px]" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua/10 blur-2xl sm:h-[380px] sm:w-[380px]" aria-hidden="true" />

      <motion.div initial={{ opacity: 0, scale: 0.85, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1] }} className="relative">
        <div className="relative mx-auto w-fit">
          <span className="absolute -inset-4 rounded-[34%] border border-white/20" aria-hidden="true" />
          <span className="absolute -inset-8 rounded-full border border-dashed border-cyan-200/20 spin-slow" aria-hidden="true" />
          <BrandMark size={132} className="drop-shadow-[0_24px_40px_rgba(2,20,50,.55)]" />
          <span className="absolute -right-2 -top-1 h-4 w-4 rounded-full bg-gold shadow-[0_0_18px_rgba(245,183,49,.9)]" aria-hidden="true" />
        </div>
        <p className="mt-7 font-display text-[0.7rem] font-extrabold uppercase tracking-[0.55em] text-cyan-100/75">Welcome to</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">Baybay <span className="text-gradient-gold">GO</span></h1>
        <p className="mt-4 text-sm font-bold tracking-wide text-cyan-50/95">City Government of Baybay</p>
        <p className="mt-1.5 text-[0.8rem] font-semibold tracking-wide text-cyan-100/75">Our City. Our Home. Our Future.</p>
        <div className="mx-auto mt-9 h-1 w-52 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
          <motion.span className="block h-full rounded-full bg-gradient-to-r from-aqua via-cyan-300 to-gold" initial={{ width: '8%' }} animate={{ width: '100%' }} transition={{ duration: 1.7, ease: 'easeInOut' }} />
        </div>
        <p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-cyan-100/55">Loading your city…</p>
      </motion.div>
      <p className="absolute bottom-8 text-[0.66rem] text-cyan-100/50">Demonstration build · Tap anywhere to skip</p>
    </motion.div>
  )
}

function NotFoundPage() {
  useDocTitle('Page not found')
  return (
    <div className="card mx-auto max-w-xl p-8 text-center md:p-10">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-ocean to-aqua text-white shadow-[var(--shadow)]"><Compass size={28} /></span>
      <p className="mt-5 font-display text-5xl font-extrabold text-gradient">404</p>
      <h1 className="mt-2 font-display text-2xl font-extrabold text-ink">This page is not on the map</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">The link may be old or incomplete. Try returning to your dashboard or browse city services.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Link to="/" className="btn btn-primary"><House size={15} /> Go home</Link>
        <Link to="/services" className="btn btn-soft"><LayoutGrid size={15} /> E-Services</Link>
        <Link to="/help" className="btn btn-ghost">Help Center <ArrowRight size={14} /></Link>
      </div>
    </div>
  )
}

function AppRoutes() {
  const [showSplash, setShowSplash] = useState(() => {
    try { return !sessionStorage.getItem('bc_splash_seen') } catch { return true }
  })

  function finishSplash() {
    try { sessionStorage.setItem('bc_splash_seen', '1') } catch { /* Session storage may be blocked. */ }
    setShowSplash(false)
  }

  return (
    <>
      <AnimatePresence>{showSplash && <SplashScreen onDone={finishSplash} />}</AnimatePresence>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="services/:slug" element={<ServiceDetailPage />} />
          <Route path="services/:slug/apply" element={<ServiceApplyPage />} />
          <Route path="track" element={<TrackPage />} />
          <Route path="report" element={<ReportPage />} />
          <Route path="report/new" element={<NewReportPage />} />
          <Route path="transport" element={<TransportPage />} />
          <Route path="explore" element={<ExplorePage />} />
          <Route path="explore/:id" element={<DestinationPage />} />
          <Route path="emergency" element={<EmergencyPage />} />
          <Route path="governance" element={<GovernancePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="saved" element={<SavedPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="help" element={<HelpPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot" element={<ForgotPage />} />
          <Route path="verify" element={<VerifyPage />} />
          <Route path="admin" element={<AdminPage />} />
        <Route path="barangay-admin" element={<BarangayAdminPage />} />
        <Route path="digital-id" element={<DigitalIdPage />} />
        <Route path="verify-id" element={<DigitalIdPage />} />
        <Route path="businesses" element={<BusinessDirectoryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  )
}
