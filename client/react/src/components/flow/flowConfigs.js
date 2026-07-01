export const sessionFlowNodes = [
    { icon: "🖥️", label: "Browser", activeColor: "bg-blue-500/15 border-blue-500/40 text-blue-300" },
    { icon: "📤", label: "POST /login", activeColor: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
    { icon: "⚙️", label: "Server", activeColor: "bg-purple-500/15 border-purple-500/40 text-purple-300" },
    { icon: "🔒", label: "bcrypt.compare()", activeColor: "bg-amber-500/15 border-amber-500/40 text-amber-300" },
    { icon: "🗄️", label: "Session Store", activeColor: "bg-cyan-500/15 border-cyan-500/40 text-cyan-300" },
    { icon: "🍪", label: "Set-Cookie", activeColor: "bg-amber-500/15 border-amber-500/40 text-amber-300" },
    { icon: "✅", label: "Authenticated", activeColor: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
];

export const jwtFlowNodes = [
    { icon: "🖥️", label: "Browser", activeColor: "bg-blue-500/15 border-blue-500/40 text-blue-300" },
    { icon: "📤", label: "POST /loginjwt", activeColor: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
    { icon: "⚙️", label: "Server", activeColor: "bg-purple-500/15 border-purple-500/40 text-purple-300" },
    { icon: "🔑", label: "jwt.sign()", activeColor: "bg-amber-500/15 border-amber-500/40 text-amber-300" },
    { icon: "📦", label: "Token → Client", activeColor: "bg-cyan-500/15 border-cyan-500/40 text-cyan-300" },
    { icon: "💾", label: "sessionStorage", activeColor: "bg-indigo-500/15 border-indigo-500/40 text-indigo-300" },
    { icon: "📋", label: "Authorization: Bearer", activeColor: "bg-violet-500/15 border-violet-500/40 text-violet-300" },
];

export const refreshFlowNodes = [
    { icon: "🖥️", label: "Browser", activeColor: "bg-blue-500/15 border-blue-500/40 text-blue-300" },
    { icon: "📤", label: "POST /loginCookieRefresh", activeColor: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
    { icon: "⚙️", label: "Server", activeColor: "bg-purple-500/15 border-purple-500/40 text-purple-300" },
    { icon: "🔑", label: "Access Token (15m)", activeColor: "bg-amber-500/15 border-amber-500/40 text-amber-300" },
    { icon: "🍪", label: "Refresh Cookie (7d)", activeColor: "bg-red-500/15 border-red-500/40 text-red-300" },
    { icon: "⏰", label: "On Expiry", activeColor: "bg-yellow-500/15 border-yellow-500/40 text-yellow-300" },
    { icon: "🔄", label: "GET /refresh", activeColor: "bg-cyan-500/15 border-cyan-500/40 text-cyan-300" },
    { icon: "✅", label: "New Access Token", activeColor: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
];

export const oauthFlowNodes = [
    { icon: "🖥️", label: "Browser", activeColor: "bg-blue-500/15 border-blue-500/40 text-blue-300" },
    { icon: "🔗", label: "Redirect to Provider", activeColor: "bg-purple-500/15 border-purple-500/40 text-purple-300" },
    { icon: "🌐", label: "GitHub / Google", activeColor: "bg-amber-500/15 border-amber-500/40 text-amber-300" },
    { icon: "✋", label: "User Consents", activeColor: "bg-cyan-500/15 border-cyan-500/40 text-cyan-300" },
    { icon: "📥", label: "Callback + Code", activeColor: "bg-indigo-500/15 border-indigo-500/40 text-indigo-300" },
    { icon: "🔄", label: "Code → Token", activeColor: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
    { icon: "🗄️", label: "Session Created", activeColor: "bg-violet-500/15 border-violet-500/40 text-violet-300" },
    { icon: "✅", label: "Authenticated", activeColor: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" },
];
