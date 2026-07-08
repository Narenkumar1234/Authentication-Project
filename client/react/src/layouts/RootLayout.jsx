import { Outlet, Link, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Home, ChevronRight } from 'lucide-react';

const navLinks = [
  { path: '/learn/session', label: 'Session', color: 'text-session' },
  { path: '/learn/jwt', label: 'JWT', color: 'text-jwt' },
  { path: '/learn/refresh', label: 'Refresh', color: 'text-refresh' },
  { path: '/learn/oauth', label: 'OAuth2', color: 'text-oauth' },
];

export default function RootLayout() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-surface-1 bg-grid flex flex-col">
      {/* ── Navigation Bar ── */}
      <nav className="sticky top-0 z-50 glass-strong">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2.5 group"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
                <Shield className="w-4.5 h-4.5 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-base font-bold tracking-tight text-text-primary">
                Auth<span className="text-blue-400">Viz</span>
              </span>
            </Link>

            {/* Nav Links */}
            <div className="hidden sm:flex items-center gap-1">
              <NavItem to="/" active={isHome}>
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </NavItem>

              <div className="w-px h-5 bg-border mx-2" />

              {navLinks.map((link) => (
                <NavItem
                  key={link.path}
                  to={link.path}
                  active={location.pathname === link.path}
                  accentColor={link.color}
                >
                  <span>{link.label}</span>
                </NavItem>
              ))}
            </div>

            {/* Mobile menu (hamburger) — simplified for now */}
            <div className="sm:hidden flex items-center">
              <MobileBreadcrumb location={location} />
            </div>
          </div>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-border py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <p className="text-xs text-text-muted">
            AuthViz — A learning project by{' '}
            <a
              href="https://github.com/Narenkumar1234"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              Narenkumar
            </a>
          </p>
          <p className="text-xs text-text-muted font-mono">
            v1.0.0
          </p>
        </div>
      </footer>
    </div>
  );
}

/* ── Nav Link Component ── */
function NavItem({ to, active, accentColor, children }) {
  return (
    <Link
      to={to}
      className={`
        relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150
        ${active
          ? `${accentColor || 'text-blue-400'} bg-surface-2`
          : 'text-text-secondary hover:text-text-primary hover:bg-surface-2/50'
        }
      `}
    >
      {children}
      {active && (
        <motion.div
          layoutId="nav-indicator"
          className="absolute -bottom-[9px] left-3 right-3 h-0.5 bg-blue-400 rounded-full"
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}
    </Link>
  );
}

/* ── Mobile Breadcrumb ── */
function MobileBreadcrumb({ location }) {
  const segments = location.pathname.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  return (
    <div className="flex items-center gap-1 text-xs text-text-muted">
      <Link to="/" className="hover:text-text-secondary">Home</Link>
      {segments.map((seg, i) => (
        <span key={i} className="flex items-center gap-1">
          <ChevronRight className="w-3 h-3" />
          <span className="capitalize text-text-secondary">{seg}</span>
        </span>
      ))}
    </div>
  );
}
