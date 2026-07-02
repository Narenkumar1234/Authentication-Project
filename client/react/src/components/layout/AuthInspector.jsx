import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal as TerminalIcon, 
  Activity, 
  Database, 
  Globe, 
  Cpu, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff, 
  ChevronRight, 
  Trash2,
  Server,
  FileJson,
  Layers
} from 'lucide-react';
import { useLogger } from '../../context/LoggerContext';

const NODE_POSITIONS = {
  'Client': { x: 70, y: 70, label: 'Client (React)', icon: Cpu },
  'OAuth Provider': { x: 290, y: 70, label: 'OAuth Identity', icon: Globe },
  'Server': { x: 180, y: 210, label: 'Server (Node)', icon: Server },
  'Database': { x: 180, y: 350, label: 'Database (PG)', icon: Database }
};

export default function AuthInspector() {
  const { logs, clearLogs } = useLogger();
  const [activeTab, setActiveTab] = useState('flow'); // 'flow' | 'network' | 'storage' | 'logs'
  const [selectedTx, setSelectedTx] = useState(null);
  const [showSecrets, setShowSecrets] = useState(false);
  const [storageState, setStorageState] = useState({
    sessionStorage: {},
    localStorage: {},
    cookies: []
  });
  const [packets, setPackets] = useState([]);
  const logsBottomRef = useRef(null);

  // Auto-scroll logs
  useEffect(() => {
    if (activeTab === 'logs' && logsBottomRef.current) {
      logsBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, activeTab]);

  // Read Storage & Cookies
  const updateStorageState = () => {
    // Session Storage
    const sStore = {};
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      sStore[key] = sessionStorage.getItem(key);
    }

    // Local Storage
    const lStore = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      lStore[key] = localStorage.getItem(key);
    }

    // Standard JS Readable Cookies
    const cookieList = document.cookie ? document.cookie.split('; ').map(c => {
      const [name, val] = c.split('=');
      return { name, value: decodeURIComponent(val), httpOnly: false };
    }) : [];

    // Parse HttpOnly cookies from set-cookie headers or login events in logs
    const httpOnlyCookies = [];
    logs.forEach(log => {
      if (log.text.includes('connect.sid')) {
        if (!httpOnlyCookies.some(c => c.name === 'connect.sid')) {
          httpOnlyCookies.push({ name: 'connect.sid', value: 'connect.sid.s%3A7a9f...', httpOnly: true });
        }
      }
      if (log.text.includes('jwt_refresh')) {
        if (!httpOnlyCookies.some(c => c.name === 'jwt_refresh')) {
          httpOnlyCookies.push({ name: 'jwt_refresh', value: 'jwt_refresh.eyJhbG...', httpOnly: true });
        }
      }
    });

    setStorageState({
      sessionStorage: sStore,
      localStorage: lStore,
      cookies: [...cookieList, ...httpOnlyCookies]
    });
  };

  useEffect(() => {
    updateStorageState();
    const interval = setInterval(updateStorageState, 1000);
    return () => clearInterval(interval);
  }, [logs]);

  // Handle Packet/Packet flow triggers on new logs
  useEffect(() => {
    if (logs.length === 0) return;
    const latestLog = logs[logs.length - 1];
    
    // Determine source and destination nodes
    const fromPos = NODE_POSITIONS[latestLog.from];
    const toPos = NODE_POSITIONS[latestLog.to];

    if (fromPos && toPos && latestLog.from !== latestLog.to) {
      const packetId = Math.random().toString(36).substring(2, 9);
      const newPacket = {
        id: packetId,
        from: fromPos,
        to: toPos,
        color: latestLog.status === 'error' ? '#ef4444' : 
               latestLog.status === 'success' ? '#10b981' : 
               latestLog.status === 'network' ? '#f59e0b' : '#6366f1'
      };
      setPackets(prev => [...prev, newPacket]);
      
      // Remove packet after animation completes (800ms)
      setTimeout(() => {
        setPackets(prev => prev.filter(p => p.id !== packetId));
      }, 800);
    }
  }, [logs]);

  // Process and group HTTP Transactions
  const httpTransactions = useMemo(() => {
    const list = [];
    const requestMap = {};

    logs.forEach(log => {
      if (log.type === 'HTTP') {
        const { direction, method, url, status, headers, body } = log.metadata || {};
        const urlPath = url ? url.replace('http://localhost:3000', '') : '';
        const name = urlPath.split('?')[0] || '/';

        if (direction === 'request') {
          const tx = {
            id: log.id,
            method,
            url,
            name,
            timestamp: log.timestamp,
            status: 'pending',
            requestHeaders: headers || {},
            requestBody: body,
            responseHeaders: null,
            responseBody: null,
            duration: null
          };
          list.push(tx);
          requestMap[`${method}:${url}`] = list.length - 1;
        } else if (direction === 'response') {
          const txIdx = requestMap[`${method}:${url}`];
          if (txIdx !== undefined && list[txIdx]) {
            list[txIdx].status = status || 200;
            list[txIdx].responseHeaders = headers || {};
            list[txIdx].responseBody = body;
            list[txIdx].duration = log.text.match(/\((\d+)ms\)/)?.[1] || null;
          }
        }
      } else if (log.type === 'ERROR' && log.metadata?.direction === 'response') {
        const { method, url, status, headers, body } = log.metadata;
        const txIdx = requestMap[`${method}:${url}`];
        if (txIdx !== undefined && list[txIdx]) {
          list[txIdx].status = status || 500;
          list[txIdx].responseHeaders = headers || {};
          list[txIdx].responseBody = body;
          list[txIdx].duration = log.text.match(/\((\d+)ms\)/)?.[1] || null;
        }
      }
    });

    return list.reverse(); // Newest first in network list
  }, [logs]);

  // Extract latest active database query
  const latestDbQuery = useMemo(() => {
    for (let i = logs.length - 1; i >= 0; i--) {
      if (logs[i].to === 'Database' || logs[i].text.includes('SELECT') || logs[i].text.includes('INSERT')) {
        return logs[i];
      }
    }
    return null;
  }, [logs]);

  return (
    <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 shadow-2xl overflow-hidden font-sans">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800 z-20">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
          <span className="font-mono text-sm font-semibold tracking-wider text-gray-200">AUTH_INSPECTOR</span>
        </div>
        <button 
          onClick={clearLogs}
          className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-all"
          title="Clear Logs"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 bg-gray-900/60 text-xs font-medium z-20">
        <button 
          onClick={() => setActiveTab('flow')}
          className={`flex-1 py-3 text-center transition-colors border-b-2 ${
            activeTab === 'flow' ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5' : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          🚀 Live Flow
        </button>
        <button 
          onClick={() => setActiveTab('network')}
          className={`flex-1 py-3 text-center transition-colors border-b-2 ${
            activeTab === 'network' ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5' : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          🌐 Network
        </button>
        <button 
          onClick={() => setActiveTab('storage')}
          className={`flex-1 py-3 text-center transition-colors border-b-2 ${
            activeTab === 'storage' ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5' : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          💾 Storage & DB
        </button>
        <button 
          onClick={() => setActiveTab('logs')}
          className={`flex-1 py-3 text-center transition-colors border-b-2 ${
            activeTab === 'logs' ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5' : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          📋 Logs
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto relative min-h-0 bg-gray-950/20">
        {/* Tab 1: Live Flow Map */}
        {activeTab === 'flow' && (
          <div className="p-4 flex flex-col items-center h-full justify-between">
            <div className="w-full text-center mb-1">
              <span className="text-xs text-gray-400 italic">Submit credentials to watch tokens & requests flow live.</span>
            </div>
            
            {/* SVG Visual Flow Graph */}
            <div className="relative w-full h-[400px] flex justify-center items-center">
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minHeight: '400px' }}>
                <defs>
                  <linearGradient id="grad-client-server" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="grad-oauth-server" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="grad-server-db" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                {/* SVG Connections/Paths */}
                {/* Client <-> Server */}
                <path 
                  d={`M ${NODE_POSITIONS['Client'].x} ${NODE_POSITIONS['Client'].y} L ${NODE_POSITIONS['Server'].x} ${NODE_POSITIONS['Server'].y}`} 
                  stroke="url(#grad-client-server)" strokeWidth="2.5" fill="none" strokeDasharray="5,5" 
                />
                {/* Client <-> OAuth */}
                <path 
                  d={`M ${NODE_POSITIONS['Client'].x} ${NODE_POSITIONS['Client'].y} L ${NODE_POSITIONS['OAuth Provider'].x} ${NODE_POSITIONS['OAuth Provider'].y}`} 
                  stroke="rgba(156, 163, 175, 0.3)" strokeWidth="2" fill="none" strokeDasharray="3,3" 
                />
                {/* Server <-> OAuth */}
                <path 
                  d={`M ${NODE_POSITIONS['OAuth Provider'].x} ${NODE_POSITIONS['OAuth Provider'].y} L ${NODE_POSITIONS['Server'].x} ${NODE_POSITIONS['Server'].y}`} 
                  stroke="url(#grad-oauth-server)" strokeWidth="2" fill="none" strokeDasharray="5,5" 
                />
                {/* Server <-> DB */}
                <path 
                  d={`M ${NODE_POSITIONS['Server'].x} ${NODE_POSITIONS['Server'].y} L ${NODE_POSITIONS['Database'].x} ${NODE_POSITIONS['Database'].y}`} 
                  stroke="url(#grad-server-db)" strokeWidth="2.5" fill="none" strokeDasharray="5,5" 
                />
              </svg>

              {/* Animated Request Packets */}
              <AnimatePresence>
                {packets.map((packet) => (
                  <motion.circle
                    key={packet.id}
                    r="6"
                    fill={packet.color}
                    className="shadow-lg filter drop-shadow-[0_0_8px_rgba(99,102,241,0.8)]"
                    initial={{ cx: packet.from.x, cy: packet.from.y, opacity: 1 }}
                    animate={{ cx: packet.to.x, cy: packet.to.y, opacity: [1, 1, 0.4] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: "easeInOut" }}
                  />
                ))}
              </AnimatePresence>

              {/* Nodes */}
              {Object.entries(NODE_POSITIONS).map(([nodeName, pos]) => {
                const NodeIcon = pos.icon;
                const isNodeActive = logs.length > 0 && (
                  logs[logs.length - 1].from === nodeName || 
                  logs[logs.length - 1].to === nodeName
                );
                
                return (
                  <motion.div
                    key={nodeName}
                    className="absolute flex flex-col items-center cursor-pointer"
                    style={{ left: pos.x - 28, top: pos.y - 28 }}
                    whileHover={{ scale: 1.1 }}
                  >
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center border transition-all shadow-xl ${
                      isNodeActive 
                        ? 'bg-indigo-950/90 border-indigo-400 ring-4 ring-indigo-500/20 text-indigo-300 shadow-[0_0_20px_rgba(99,102,241,0.4)]' 
                        : 'bg-gray-900/90 border-gray-800 text-gray-400 hover:border-gray-600 hover:text-gray-200'
                    }`}>
                      <NodeIcon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-semibold text-gray-400 mt-2 bg-gray-950/80 px-2 py-0.5 rounded-full border border-gray-800/50 whitespace-nowrap">
                      {nodeName}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {/* Quick State Summary Card */}
            <div className="w-full mt-4 bg-gray-900/60 border border-gray-800/80 rounded-xl p-4 text-xs">
              <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2">
                <span className="font-bold text-gray-300">Live Status Inspector</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20">Online</span>
              </div>
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-gray-500">Access Token:</span>
                  <span className="text-gray-300 truncate max-w-[180px]">
                    {storageState.sessionStorage.accessToken ? 'sessionStorage [Loaded]' : 
                     storageState.sessionStorage.token ? 'sessionStorage [Loaded]' : 'None'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Active Cookies:</span>
                  <span className="text-gray-300">
                    {storageState.cookies.map(c => c.name).join(', ') || 'None'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Last SQL Query:</span>
                  <span className="text-indigo-400 truncate max-w-[180px]">
                    {latestDbQuery ? latestDbQuery.text : 'Idle'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Network / HTTP Inspector */}
        {activeTab === 'network' && (
          <div className="flex flex-col h-full bg-gray-950 font-mono text-[11px] min-h-0">
            {/* Split Screen if transaction is selected */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-900 min-h-0">
              {httpTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                  <Globe className="w-8 h-8 mb-2 opacity-30" />
                  <span>No network activity logged.</span>
                </div>
              ) : (
                httpTransactions.map(tx => {
                  const isErr = tx.status >= 400 || tx.status === 'error';
                  const isSuccess = tx.status >= 200 && tx.status < 300;
                  const isPending = tx.status === 'pending';
                  
                  return (
                    <div 
                      key={tx.id}
                      onClick={() => setSelectedTx(selectedTx?.id === tx.id ? null : tx)}
                      className={`flex items-center justify-between p-3 cursor-pointer transition-colors ${
                        selectedTx?.id === tx.id ? 'bg-indigo-500/10' : 'hover:bg-gray-900/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          tx.method === 'POST' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                          'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                        }`}>
                          {tx.method}
                        </span>
                        <span className="text-gray-300 truncate font-semibold">{tx.name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-right">
                        {tx.duration && <span className="text-gray-500 text-[10px]">{tx.duration}ms</span>}
                        <span className={`font-bold ${
                          isErr ? 'text-red-400' : isSuccess ? 'text-green-400' : 'text-amber-400 animate-pulse'
                        }`}>
                          {isPending ? 'Pending' : tx.status}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Inspect Drawer */}
            <AnimatePresence>
              {selectedTx && (
                <motion.div 
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                  className="absolute inset-x-0 bottom-0 h-[65%] bg-gray-900 border-t border-gray-800 flex flex-col z-30"
                >
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between px-4 py-2.5 bg-gray-950 border-b border-gray-800">
                    <span className="font-bold text-gray-200 truncate pr-4">{selectedTx.method} {selectedTx.name}</span>
                    <button 
                      onClick={() => setSelectedTx(null)}
                      className="text-gray-400 hover:text-white px-2 py-0.5 rounded bg-gray-800/50 hover:bg-gray-800 text-xs transition-colors"
                    >
                      Close
                    </button>
                  </div>

                  {/* Drawer Tabs Content */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* General */}
                    <div>
                      <h4 className="text-[10px] text-indigo-400 font-bold border-b border-gray-800 pb-1 mb-2 uppercase">General</h4>
                      <table className="w-full text-left space-y-1">
                        <tbody>
                          <tr>
                            <td className="w-24 text-gray-500">Request URL:</td>
                            <td className="text-gray-300 break-all">{selectedTx.url}</td>
                          </tr>
                          <tr>
                            <td className="text-gray-500">Method:</td>
                            <td className="text-gray-300">{selectedTx.method}</td>
                          </tr>
                          <tr>
                            <td className="text-gray-500">Status Code:</td>
                            <td className={`font-bold ${
                              selectedTx.status >= 400 ? 'text-red-400' : 'text-green-400'
                            }`}>{selectedTx.status}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Request Headers */}
                    <div>
                      <h4 className="text-[10px] text-indigo-400 font-bold border-b border-gray-800 pb-1 mb-2 uppercase">Request Headers</h4>
                      {Object.keys(selectedTx.requestHeaders).length > 0 ? (
                        <div className="bg-gray-950 p-2.5 rounded border border-gray-800 space-y-1 max-h-36 overflow-y-auto">
                          {Object.entries(selectedTx.requestHeaders).map(([k, v]) => (
                            <div key={k} className="flex justify-between break-all">
                              <span className="text-gray-500 font-semibold">{k}:</span>
                              <span className="text-gray-300 pl-4 text-right truncate max-w-[200px]" title={v}>{v}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-600 italic">No custom request headers.</span>
                      )}
                    </div>

                    {/* Payload */}
                    {selectedTx.requestBody && (
                      <div>
                        <h4 className="text-[10px] text-indigo-400 font-bold border-b border-gray-800 pb-1 mb-2 uppercase">Payload</h4>
                        <pre className="bg-gray-950 p-2.5 rounded border border-gray-800 text-gray-300 overflow-x-auto max-h-36">
                          {JSON.stringify(selectedTx.requestBody, null, 2)}
                        </pre>
                      </div>
                    )}

                    {/* Response Body */}
                    <div>
                      <h4 className="text-[10px] text-indigo-400 font-bold border-b border-gray-800 pb-1 mb-2 uppercase">Response</h4>
                      {selectedTx.responseBody ? (
                        <pre className="bg-gray-950 p-2.5 rounded border border-gray-800 text-emerald-400 overflow-x-auto max-h-48">
                          {JSON.stringify(selectedTx.responseBody, null, 2)}
                        </pre>
                      ) : (
                        <span className="text-gray-600 italic">
                          {selectedTx.status === 'pending' ? 'Waiting for server response...' : 'No response body returned.'}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Tab 3: Storage & Database State */}
        {activeTab === 'storage' && (
          <div className="p-4 font-mono text-[11px] space-y-6">
            {/* Storage Area */}
            <div>
              <div className="flex items-center justify-between border-b border-gray-800 pb-1.5 mb-3">
                <span className="font-bold text-gray-200">Client Storage Systems</span>
                <button 
                  onClick={() => setShowSecrets(!showSecrets)}
                  className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-white px-2 py-0.5 rounded bg-gray-900 border border-gray-850 hover:bg-gray-800 transition-colors"
                >
                  {showSecrets ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  {showSecrets ? 'Hide Values' : 'Reveal'}
                </button>
              </div>

              {/* sessionStorage */}
              <div className="space-y-2">
                <h4 className="text-[10px] text-sky-400 font-bold flex items-center gap-1.5">
                  <FileJson className="w-3.5 h-3.5" />
                  sessionStorage
                </h4>
                {Object.keys(storageState.sessionStorage).length > 0 ? (
                  <div className="bg-gray-900 border border-gray-800 rounded-lg divide-y divide-gray-850">
                    {Object.entries(storageState.sessionStorage).map(([k, v]) => (
                      <div key={k} className="p-2 flex justify-between items-center gap-2">
                        <span className="text-gray-400 font-semibold">{k}</span>
                        <span className="text-gray-300 font-normal truncate max-w-[180px] break-all bg-gray-950/60 px-1.5 py-0.5 rounded text-[10px]" title={v}>
                          {showSecrets ? v : `${v.substring(0, 12)}...`}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-650 bg-gray-900/30 border border-dashed border-gray-850 p-2.5 rounded-lg text-center italic">
                    sessionStorage is empty
                  </div>
                )}
              </div>

              {/* Cookies */}
              <div className="space-y-2 mt-4">
                <h4 className="text-[10px] text-amber-400 font-bold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Browser Cookie Jar
                </h4>
                {storageState.cookies.length > 0 ? (
                  <div className="bg-gray-900 border border-gray-800 rounded-lg divide-y divide-gray-850">
                    {storageState.cookies.map(cookie => (
                      <div key={cookie.name} className="p-2.5 flex justify-between items-center gap-2">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-gray-300 font-semibold flex items-center gap-1.5">
                            {cookie.name}
                            {cookie.httpOnly ? (
                              <Lock className="w-3 h-3 text-emerald-400" title="Secure HttpOnly Cookie" />
                            ) : (
                              <Unlock className="w-3 h-3 text-gray-500" title="Accessible to Client Javascript" />
                            )}
                          </span>
                          {cookie.httpOnly && (
                            <span className="text-[9px] text-emerald-500 font-sans tracking-wide">HttpOnly (Protected from XSS)</span>
                          )}
                        </div>
                        <span className="text-gray-400 truncate max-w-[140px] bg-gray-950/60 px-1.5 py-0.5 rounded text-[10px]" title={cookie.value}>
                          {showSecrets ? cookie.value : `${cookie.value.substring(0, 10)}...`}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-650 bg-gray-900/30 border border-dashed border-gray-850 p-2.5 rounded-lg text-center italic">
                    No active cookies.
                  </div>
                )}
              </div>
            </div>

            {/* Database Inspector */}
            <div>
              <div className="flex items-center gap-1.5 border-b border-gray-800 pb-1.5 mb-3">
                <Database className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-gray-200">PostgreSQL Logs</span>
              </div>
              {latestDbQuery ? (
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 space-y-3 shadow-lg">
                  <div>
                    <span className="text-gray-500 text-[10px] block mb-1">SQL QUERY EXECUTED</span>
                    <code className="text-emerald-300 font-bold block bg-gray-950 p-2 rounded border border-gray-850 text-[10px] break-all leading-normal whitespace-pre-wrap">
                      {latestDbQuery.text}
                    </code>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-gray-500">Transaction Status:</span>
                    <span className="text-green-400 font-bold">Executed (200 OK)</span>
                  </div>
                </div>
              ) : (
                <div className="text-gray-650 bg-gray-900/30 border border-dashed border-gray-850 p-3 rounded-lg text-center italic">
                  Database is currently idle.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Raw Logs Console */}
        {activeTab === 'logs' && (
          <div className="flex flex-col h-full bg-gray-950/40 p-4 font-mono text-[11px] min-h-0 space-y-2.5 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                <TerminalIcon className="w-8 h-8 mb-2 opacity-30" />
                <span>Console is empty.</span>
              </div>
            ) : (
              logs.map((log) => {
                const isErr = log.type === 'ERROR';
                const isSuccess = log.type === 'SUCCESS';
                const isHttp = log.type === 'HTTP';
                
                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-2.5 bg-gray-900/30 border border-gray-900/50 p-2 rounded-lg"
                  >
                    <span className="text-gray-600 text-[9px] mt-0.5 whitespace-nowrap">
                      {log.timestamp.toLocaleTimeString([], { hour12: false })}
                    </span>
                    <span className={`font-semibold shrink-0 uppercase text-[9px] px-1 py-0.25 rounded ${
                      isErr ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                      isSuccess ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                      isHttp ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
                      'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}>
                      {log.type}
                    </span>
                    <span className={`leading-relaxed break-all font-medium ${
                      isErr ? 'text-red-400' : isSuccess ? 'text-green-400' : 'text-gray-300'
                    }`}>
                      {log.text}
                    </span>
                  </motion.div>
                );
              })
            )}
            <div ref={logsBottomRef} />
          </div>
        )}
      </div>
    </div>
  );
}
