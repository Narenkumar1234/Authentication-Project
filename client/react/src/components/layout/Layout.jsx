import { Outlet, NavLink, useLocation } from 'react-router-dom';
import AuthInspector from './AuthInspector';
import { Key, FileJson, RefreshCw, Globe } from 'lucide-react';

export default function Layout() {
    const location = useLocation();
    const navItems = [
        { path: '/session/intro', root: '/session', label: 'Session Auth', icon: Key },
        { path: '/jwt/intro', root: '/jwt', label: 'JWT Auth', icon: FileJson },
        { path: '/refresh/intro', root: '/refresh', label: 'Access + Refresh', icon: RefreshCw },
        { path: '/oauth/intro', root: '/oauth', label: 'OAuth 2.0', icon: Globe },
    ];

    return (
        <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden font-sans">
            {/* Sidebar Navigation */}
            <div className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col">
                <div className="p-6 border-b border-gray-800">
                    <h1 className="text-xl font-bold text-indigo-400 tracking-tight">Auth Explorer</h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.root);
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={
                                    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                                        isActive 
                                        ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                                    }`
                                }
                            >
                                <item.icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <div className="flex-1 p-8 lg:p-12 flex items-center justify-start lg:justify-center">
                    <div className="max-w-5xl mx-auto w-full">
                        <Outlet />
                    </div>
                </div>
            </div>

            {/* Terminal/Inspector Area */}
            <div className="w-96 hidden lg:block border-l border-gray-800 bg-gray-950 shadow-2xl relative z-10">
                <AuthInspector />
            </div>
        </div>
    );
}
