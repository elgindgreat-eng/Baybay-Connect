import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { AiAssistant } from './AiAssistant'
import { useApp } from '../context/AppContext'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'E-Services' },
  { to: '/explore', label: 'Explore' },
  { to: '/emergency', label: 'Emergency' },
  { to: '/governance', label: 'Governance' },
  { to: '/businesses', label: 'Businesses' },
  { to: '/digital-id', label: 'Digital ID' },
]

export default function Layout() {
  const { currentUser, logout, theme, toggleTheme } = useApp()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-ocean to-aqua text-white font-bold text-sm">BG</div>
            <div className="hidden sm:block">
              <p className="font-display text-sm font-extrabold text-ink leading-tight">BaybayGO</p>
              <p className="text-[0.65rem] text-muted leading-tight">City Government of Baybay</p>
              <p className="text-[0.65rem] text-muted leading-tight">Our City. Our Home. Our Future.</p>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.to} to={item.to} className="px-3 py-2 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-surface-2 transition">{item.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {currentUser ? (
              <>
                <Link to="/profile" className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-surface-2 transition">
                  {currentUser.photo ? (
                    <img src={currentUser.photo} alt={currentUser.name} className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-ocean to-aqua flex items-center justify-center text-white text-xs font-bold">{currentUser.name.charAt(0)}</div>
                  )}
                  <span className="text-sm font-medium text-ink">{currentUser.name.split(' ')[0]}</span>
                </Link>
                <button onClick={logout} className="btn btn-ghost btn-sm">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
              </>
            )}
            <button onClick={toggleTheme} className="btn btn-ghost btn-icon" aria-label="Toggle theme">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden btn btn-ghost btn-icon" aria-label="Menu">
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="md:hidden border-t border-line bg-surface overflow-hidden">
              <nav className="flex flex-col p-4 gap-1">
                {navItems.map((item) => (
                  <Link key={item.to} to={item.to} className="px-3 py-2 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-surface-2 transition">{item.label}</Link>
                ))}
                {currentUser && (
                  <Link to="/profile" className="px-3 py-2 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-surface-2 transition">Profile</Link>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-line bg-surface/50 py-6 text-center text-xs text-muted">
        <p>An official service of the City Government of Baybay. In a real emergency, call 911.</p>
      </footer>
      <AiAssistant />
    </div>
  )
}
