import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, Monitor, Key, RotateCw, Globe, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AuthHub() {
  const courses = [
    {
      id: 'session',
      title: 'Session-Based Authentication',
      icon: Monitor,
      description: 'Traditional stateful authentication. Store session records in a database and verify incoming requests via auto-submitted HTTP cookies.',
      difficulty: 'Beginner',
      time: '15 mins',
      vulnerabilities: ['CSRF Exploits', 'Session Hijacking', 'Session Fixation'],
      color: 'from-blue-500/20 to-indigo-500/20 border-indigo-500/30 text-indigo-400',
    },
    {
      id: 'jwt',
      title: 'JWT Bearer Authentication',
      icon: Key,
      description: 'Stateless modern authentication. Issue cryptographically signed tokens that the browser stores in LocalStorage and attaches via headers.',
      difficulty: 'Intermediate',
      time: '20 mins',
      vulnerabilities: ['XSS Token Theft', 'Token Tampering', 'Signature Bypass'],
      color: 'from-amber-500/20 to-orange-500/20 border-orange-500/30 text-orange-400',
    },
    {
      id: 'refresh',
      title: 'Access & HttpOnly Refresh Token Flow',
      icon: RotateCw,
      description: 'Production-ready architecture. Keep short-lived access tokens in memory and use secure HttpOnly cookies to silently fetch new tokens.',
      difficulty: 'Advanced',
      time: '30 mins',
      vulnerabilities: ['CSRF on Refresh', 'Token Leakage Isolation', 'Reuse Detection'],
      color: 'from-emerald-500/20 to-teal-500/20 border-teal-500/30 text-emerald-400',
    },
    {
      id: 'oauth2',
      title: 'OAuth 2.0 Authorization Flow',
      icon: Globe,
      description: 'Third-party sign-in architecture. Redirect users to Google/GitHub to grant secure profile authorization codes without revealing credentials.',
      difficulty: 'Advanced',
      time: '25 mins',
      vulnerabilities: ['State CSRF Attacks', 'Redirect URI hijacking', 'Access Token Leakage'],
      color: 'from-purple-500/20 to-pink-500/20 border-pink-500/30 text-pink-400',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      {/* Background radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.06),transparent_50%)] pointer-events-none" />

      {/* Main Container */}
      <div className="flex-1 w-full max-w-5xl mx-auto px-6 py-12 flex flex-col gap-10 relative z-10">
        
        {/* Title Block */}
        <div className="text-center flex flex-col items-center gap-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-800/40 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2"
          >
            <ShieldCheck size={14} />
            <span>Interactive Cyber Security Sandbox</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl font-black tracking-tight text-white font-sans bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-indigo-300"
          >
            The Real Learning: Authentication
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-slate-400 max-w-2xl text-sm sm:text-base leading-relaxed font-sans"
          >
            Master secure web architectures by executing requests in real-time, inspecting cookies and database states, and running simulations of actual security vulnerabilities.
          </motion.p>
        </div>

        {/* Curriculum Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {courses.map((course, idx) => {
            const Icon = course.icon;
            return (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
              >
                <Link
                  to={`/${course.id}`}
                  className="group flex flex-col h-full bg-slate-900/40 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-6 transition-all duration-300 relative overflow-hidden shadow-lg hover:shadow-indigo-950/10 cursor-pointer"
                >
                  {/* Glowing decorative backdrop on hover */}
                  <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${course.color.split(' ')[0]} rounded-full blur-2xl opacity-0 group-hover:opacity-40 transition-opacity duration-500`} />
                  
                  {/* Card Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 group-hover:border-slate-700 group-hover:text-indigo-400 transition-colors`}>
                      <Icon size={20} />
                    </div>
                    
                    <div className="flex gap-1.5 text-[9px] font-bold uppercase tracking-wider font-mono">
                      <span className="bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-800">{course.time}</span>
                      <span className={`px-2 py-0.5 rounded border ${
                        course.difficulty === 'Beginner' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/30' :
                        course.difficulty === 'Intermediate' ? 'bg-amber-950/40 text-amber-400 border-amber-800/30' :
                        'bg-rose-950/40 text-rose-400 border-rose-800/30'
                      }`}>{course.difficulty}</span>
                    </div>
                  </div>

                  {/* Card Info */}
                  <h3 className="text-base font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors flex items-center gap-1">
                    <span>{course.title}</span>
                    <ChevronRight size={16} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  
                  <p className="text-xs text-slate-400 leading-relaxed mb-5 flex-grow">
                    {course.description}
                  </p>

                  {/* Vulnerability Badges */}
                  <div className="border-t border-slate-900 pt-4 flex flex-col gap-2 mt-auto">
                    <span className="text-[9px] uppercase font-semibold text-slate-500 tracking-wider">Vulnerabilities Simulated:</span>
                    <div className="flex flex-wrap gap-1">
                      {course.vulnerabilities.map((vuln, vIdx) => (
                        <span
                          key={vIdx}
                          className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400 font-medium hover:border-red-900/30 hover:text-red-400 transition-colors flex items-center gap-1"
                        >
                          <ShieldAlert size={10} className="text-red-500" />
                          {vuln}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Footer */}
        <footer className="mt-10 text-center border-t border-slate-900 pt-6 text-[10px] text-slate-600 font-mono">
          <span>Authentication Learning Architecture © 2026. Built with React 19 & Tailwind CSS v4.</span>
        </footer>

      </div>
    </div>
  );
}
