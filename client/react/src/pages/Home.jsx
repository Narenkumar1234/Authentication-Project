import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { Cookie, Key, RefreshCw, ShieldCheck, ArrowRight, Lock, Fingerprint } from 'lucide-react';

const authMethods = [
  {
    id: 'session',
    title: 'Session Auth',
    subtitle: 'Cookie-Based Sessions',
    description: 'Server stores session data, sends a cookie to the browser. The classic approach used by most web apps.',
    icon: Cookie,
    path: '/learn/session',
    accent: {
      text: 'text-session',
      bg: 'bg-session',
      border: 'border-session/30',
      glow: 'glow-session',
      gradient: 'from-emerald-500/20 to-emerald-600/5',
      iconBg: 'bg-emerald-500/10',
    },
    tags: ['Stateful', 'Server-Side', 'Set-Cookie'],
  },
  {
    id: 'jwt',
    title: 'JWT Bearer',
    subtitle: 'JSON Web Tokens',
    description: 'Stateless tokens signed with a secret. Client stores and sends the token with each request.',
    icon: Key,
    path: '/learn/jwt',
    accent: {
      text: 'text-jwt',
      bg: 'bg-jwt',
      border: 'border-jwt/30',
      glow: 'glow-jwt',
      gradient: 'from-cyan-500/20 to-cyan-600/5',
      iconBg: 'bg-cyan-500/10',
    },
    tags: ['Stateless', 'Authorization Header', 'Base64'],
  },
  {
    id: 'refresh',
    title: 'Refresh Tokens',
    subtitle: 'Access + Refresh Architecture',
    description: 'Short-lived access tokens + long-lived refresh tokens. The industry-standard secure pattern.',
    icon: RefreshCw,
    path: '/learn/refresh',
    accent: {
      text: 'text-refresh',
      bg: 'bg-refresh',
      border: 'border-refresh/30',
      glow: 'glow-refresh',
      gradient: 'from-amber-500/20 to-amber-600/5',
      iconBg: 'bg-amber-500/10',
    },
    tags: ['Dual Token', 'HttpOnly Cookie', 'Auto-Refresh'],
  },
  {
    id: 'oauth',
    title: 'OAuth 2.0',
    subtitle: 'GitHub & Google SSO',
    description: 'Delegate authentication to a trusted provider. Users sign in with their existing accounts.',
    icon: ShieldCheck,
    path: '/learn/oauth',
    accent: {
      text: 'text-oauth',
      bg: 'bg-oauth',
      border: 'border-oauth/30',
      glow: 'glow-oauth',
      gradient: 'from-rose-500/20 to-rose-600/5',
      iconBg: 'bg-rose-500/10',
    },
    tags: ['Third-Party', 'Redirect Flow', 'Passport.js'],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* ── Hero Section ── */}
      <motion.div
        className="text-center mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-2 border border-border text-xs font-medium text-text-secondary mb-6">
          <Lock className="w-3 h-3 text-blue-400" />
          Interactive Learning Platform
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-text-primary mb-5 leading-tight">
          Learn Authentication
          <br />
          <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            Visually
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed mb-8">
          Understand Session, JWT, Refresh Tokens, and OAuth2 through{' '}
          <span className="text-text-primary font-medium">step-by-step animated diagrams</span>,{' '}
          <span className="text-text-primary font-medium">simulated developer tools</span>, and{' '}
          <span className="text-text-primary font-medium">real API interactions</span>.
        </p>

        {/* Stats */}
        <div className="flex items-center justify-center gap-8 text-sm">
          <Stat icon={<Fingerprint className="w-4 h-4 text-blue-400" />} label="Auth Methods" value="4" />
          <div className="w-px h-6 bg-border" />
          <Stat icon={<ArrowRight className="w-4 h-4 text-emerald-400" />} label="Interactive Steps" value="31" />
          <div className="w-px h-6 bg-border hidden sm:block" />
          <div className="hidden sm:block">
            <Stat icon={<Key className="w-4 h-4 text-amber-400" />} label="Real API Calls" value="Yes" />
          </div>
        </div>
      </motion.div>

      {/* ── Auth Method Cards ── */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {authMethods.map((method) => (
          <AuthCard key={method.id} method={method} />
        ))}
      </motion.div>

      {/* ── Bottom CTA ── */}
      <motion.div
        className="mt-16 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      >
        <p className="text-sm text-text-muted">
          Built with a real Express + PostgreSQL backend →{' '}
          <a
            href="https://github.com/Narenkumar1234/Authentication-Project"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary hover:text-text-primary transition-colors underline underline-offset-2"
          >
            View Source
          </a>
        </p>
      </motion.div>
    </div>
  );
}

/* ── Auth Method Card ── */
function AuthCard({ method }) {
  const Icon = method.icon;

  return (
    <motion.div variants={cardVariants}>
      <Link
        to={method.path}
        className={`
          group block relative overflow-hidden
          bg-surface-2 border ${method.accent.border} rounded-2xl p-6
          hover:${method.accent.glow}
          transition-all duration-300 ease-out
        `}
      >
        {/* Gradient overlay */}
        <div className={`absolute inset-0 bg-gradient-to-br ${method.accent.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className={`w-11 h-11 rounded-xl ${method.accent.iconBg} flex items-center justify-center`}>
              <Icon className={`w-5.5 h-5.5 ${method.accent.text}`} strokeWidth={1.75} />
            </div>
            <ArrowRight className="w-4.5 h-4.5 text-text-muted group-hover:text-text-secondary group-hover:translate-x-1 transition-all duration-200" />
          </div>

          {/* Title */}
          <h2 className={`text-lg font-bold ${method.accent.text} mb-0.5`}>
            {method.title}
          </h2>
          <p className="text-xs font-mono text-text-muted mb-3">
            {method.subtitle}
          </p>

          {/* Description */}
          <p className="text-sm text-text-secondary leading-relaxed mb-4">
            {method.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {method.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-surface-3/50 text-[0.6875rem] font-mono text-text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/* ── Stat Badge ── */
function Stat({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div className="flex flex-col items-start">
        <span className="text-text-primary font-semibold">{value}</span>
        <span className="text-[0.6875rem] text-text-muted">{label}</span>
      </div>
    </div>
  );
}
