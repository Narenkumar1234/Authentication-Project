import React, { useState } from 'react';
import { Network, HardDrive, Database, Eye, Terminal } from 'lucide-react';

export default function InteractiveDevTools({
  networkRequests = [],
  cookies = [],
  localStorageData = {},
  databaseUsers = [],
  databaseSessions = [],
  activeJwt = '',
}) {
  const [activeTab, setActiveTab] = useState('network');
  const [selectedRequest, setSelectedRequest] = useState(null);

  // Decode JWT if provided
  const decodeJwt = (token) => {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const header = JSON.parse(atob(parts[0]));
      const payload = JSON.parse(atob(parts[1]));
      const signature = parts[2];
      return { header, payload, signature };
    } catch (e) {
      return null;
    }
  };

  const jwtInfo = decodeJwt(activeJwt);

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[320px]">
      {/* DevTools Header Tabs */}
      <div className="flex bg-slate-900/60 border-b border-slate-800 px-4 py-2 justify-between items-center select-none">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mr-4">
          <Terminal size={14} className="text-indigo-400" />
          <span>Developer Tools</span>
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {[
            { id: 'network', label: 'Network', icon: Network },
            { id: 'storage', label: 'Storage', icon: HardDrive },
            { id: 'database', label: 'Database', icon: Database },
            { id: 'jwt', label: 'JWT Decoder', icon: Eye },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-inner border border-slate-700/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon size={12} className={isActive ? 'text-indigo-400' : 'text-slate-500'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DevTools Content Window */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs text-slate-300 bg-slate-950/80">
        
        {/* Tab 1: Network Request list */}
        {activeTab === 'network' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
            {/* Request List */}
            <div className="border border-slate-800 rounded-lg overflow-y-auto max-h-[240px] bg-slate-900/20">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-slate-400">
                    <th className="p-2">Name</th>
                    <th className="p-2">Method</th>
                    <th className="p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {networkRequests.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="p-4 text-center text-slate-500 italic">No requests recorded. Trigger login actions to see network calls.</td>
                    </tr>
                  ) : (
                    networkRequests.map((req) => (
                      <tr
                        key={req.id}
                        onClick={() => setSelectedRequest(req)}
                        className={`border-b border-slate-900/50 cursor-pointer transition-colors ${
                          selectedRequest?.id === req.id
                            ? 'bg-indigo-950/40 text-indigo-300'
                            : 'hover:bg-slate-900/40'
                        }`}
                      >
                        <td className="p-2 truncate max-w-[150px]">{req.url}</td>
                        <td className="p-2 font-bold text-slate-400">{req.method}</td>
                        <td className="p-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            req.status >= 400 ? 'bg-red-950/50 text-red-400 border border-red-900/30' : 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/30'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Request Detail Panel */}
            <div className="border border-slate-800 rounded-lg p-3 bg-slate-900/40 flex flex-col overflow-y-auto max-h-[240px]">
              {selectedRequest ? (
                <div className="flex flex-col gap-2 flex-grow">
                  <div>
                    <span className="text-indigo-400 font-bold">{selectedRequest.method}</span>{' '}
                    <span className="text-white">{selectedRequest.url}</span>
                  </div>
                  
                  {/* Request Headers */}
                  {selectedRequest.requestHeaders && Object.keys(selectedRequest.requestHeaders).length > 0 && (
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold border-b border-slate-800 pb-0.5 mb-1 text-[9px]">Request Headers</div>
                      {Object.entries(selectedRequest.requestHeaders).map(([key, val]) => (
                        <div key={key} className="text-slate-400 pl-2">
                          <span className="text-indigo-300">{key}:</span> <span className="break-all">{val}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Request Body */}
                  {selectedRequest.requestBody && (
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold border-b border-slate-800 pb-0.5 mb-1 text-[9px]">Payload (JSON)</div>
                      <pre className="text-[10px] text-emerald-400 bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto whitespace-pre-wrap break-all">
                        {JSON.stringify(selectedRequest.requestBody, null, 2)}
                      </pre>
                    </div>
                  )}

                  {/* Response Body */}
                  {selectedRequest.responseBody && (
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold border-b border-slate-800 pb-0.5 mb-1 text-[9px]">Response (JSON)</div>
                      <pre className="text-[10px] text-indigo-300 bg-slate-950 p-2 rounded border border-slate-800 overflow-x-auto whitespace-pre-wrap break-all">
                        {JSON.stringify(selectedRequest.responseBody, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-grow flex items-center justify-center text-slate-500 italic">
                  Select a request from the network list to inspect headers and body payloads.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Storage Viewer */}
        {activeTab === 'storage' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
            {/* Cookie Jar */}
            <div className="border border-slate-800 rounded-lg p-3 bg-slate-900/10 flex flex-col">
              <div className="text-[10px] text-slate-400 uppercase font-bold border-b border-slate-800 pb-1 mb-2 flex justify-between">
                <span>Cookie Jar (Browser Stored)</span>
                <span className="text-indigo-400 font-normal">Sent on HTTP requests</span>
              </div>
              <div className="flex-grow overflow-y-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-500 text-[10px]">
                      <th className="pb-1">Name</th>
                      <th className="pb-1">Value</th>
                      <th className="pb-1 text-center">HttpOnly</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cookies.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="pt-4 text-center text-slate-500 italic">No active cookies.</td>
                      </tr>
                    ) : (
                      cookies.map((cookie, idx) => (
                        <tr key={idx} className="border-t border-slate-900">
                          <td className="py-1.5 text-indigo-400 font-semibold">{cookie.name}</td>
                          <td className="py-1.5 truncate max-w-[120px] text-slate-300" title={cookie.value}>{cookie.value}</td>
                          <td className="py-1.5 text-center">
                            <span className={`px-1 rounded text-[9px] font-bold ${
                              cookie.httpOnly 
                                ? 'bg-amber-950/50 text-amber-400 border border-amber-900/30' 
                                : 'bg-slate-800 text-slate-400'
                            }`}>
                              {cookie.httpOnly ? 'True' : 'False'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* LocalStorage Viewer */}
            <div className="border border-slate-800 rounded-lg p-3 bg-slate-900/10 flex flex-col">
              <div className="text-[10px] text-slate-400 uppercase font-bold border-b border-slate-800 pb-1 mb-2 flex justify-between">
                <span>LocalStorage (HTML5)</span>
                <span className="text-amber-400 font-normal">Javascript Readable</span>
              </div>
              <div className="flex-grow overflow-y-auto">
                {Object.keys(localStorageData).length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-500 italic">
                    LocalStorage is empty.
                  </div>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-500 text-[10px]">
                        <th className="pb-1">Key</th>
                        <th className="pb-1">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(localStorageData).map(([key, val], idx) => (
                        <tr key={idx} className="border-t border-slate-900">
                          <td className="py-1.5 text-amber-400 font-semibold">{key}</td>
                          <td className="py-1.5 break-all max-w-[180px] text-slate-300">{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Database Viewer */}
        {activeTab === 'database' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
            {/* Users Table */}
            <div className="border border-slate-800 rounded-lg p-3 bg-slate-900/10 flex flex-col">
              <div className="text-[10px] text-slate-400 uppercase font-bold border-b border-slate-800 pb-1 mb-2">
                <span>Database: Users Table</span>
              </div>
              <div className="flex-grow overflow-y-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-slate-500 text-[10px]">
                      <th className="pb-1">ID</th>
                      <th className="pb-1">Email</th>
                      <th className="pb-1">Password (Bcrypt Hash)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {databaseUsers.map((user) => (
                      <tr key={user.id} className="border-t border-slate-900 text-slate-300">
                        <td className="py-1 text-slate-500">{user.id}</td>
                        <td className="py-1 font-semibold">{user.email}</td>
                        <td className="py-1 truncate max-w-[120px] text-slate-500" title={user.passwordHash}>{user.passwordHash}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sessions Table */}
            <div className="border border-slate-800 rounded-lg p-3 bg-slate-900/10 flex flex-col">
              <div className="text-[10px] text-slate-400 uppercase font-bold border-b border-slate-800 pb-1 mb-2 flex justify-between">
                <span>Database: Sessions Table</span>
                <span className="text-rose-400 font-normal">Stateful Store</span>
              </div>
              <div className="flex-grow overflow-y-auto">
                {databaseSessions.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-500 italic">
                    Sessions table empty. No active sessions stored on the server.
                  </div>
                ) : (
                  <table className="w-full text-left text-slate-300">
                    <thead>
                      <tr className="text-slate-500 text-[10px]">
                        <th className="pb-1">Session ID</th>
                        <th className="pb-1">User ID</th>
                        <th className="pb-1">Expires</th>
                      </tr>
                    </thead>
                    <tbody>
                      {databaseSessions.map((session) => (
                        <tr key={session.sessionId} className="border-t border-slate-900">
                          <td className="py-1 text-rose-400 font-semibold">{session.sessionId}</td>
                          <td className="py-1">{session.userId}</td>
                          <td className="py-1 text-slate-500">{session.expires}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: JWT Decoder */}
        {activeTab === 'jwt' && (
          <div className="h-full flex flex-col">
            {jwtInfo ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-grow overflow-y-auto">
                {/* Header (Red) */}
                <div className="border border-red-950/40 rounded-lg p-2.5 bg-red-950/10 flex flex-col">
                  <div className="text-[10px] text-red-400 uppercase font-bold border-b border-red-900/20 pb-0.5 mb-1.5">Header (Algorithm & Type)</div>
                  <pre className="text-red-300 font-mono text-[11px] overflow-x-auto flex-grow">
                    {JSON.stringify(jwtInfo.header, null, 2)}
                  </pre>
                </div>

                {/* Payload (Blue) */}
                <div className="border border-blue-950/40 rounded-lg p-2.5 bg-blue-950/10 flex flex-col">
                  <div className="text-[10px] text-blue-400 uppercase font-bold border-b border-blue-900/20 pb-0.5 mb-1.5">Payload (Claims)</div>
                  <pre className="text-blue-300 font-mono text-[11px] overflow-x-auto flex-grow">
                    {JSON.stringify(jwtInfo.payload, null, 2)}
                  </pre>
                </div>

                {/* Signature (Green) */}
                <div className="border border-emerald-950/40 rounded-lg p-2.5 bg-emerald-950/10 flex flex-col">
                  <div className="text-[10px] text-emerald-400 uppercase font-bold border-b border-emerald-900/20 pb-0.5 mb-1.5">Signature (Verified)</div>
                  <div className="text-emerald-500 break-all font-mono text-[11px] overflow-y-auto flex-grow">
                    HMACSHA256(
                      base64UrlEncode(header) + "." +
                      base64UrlEncode(payload),
                      <span className="text-indigo-400 font-semibold">"SECRET_KEY"</span>
                    ) 
                    <div className="mt-2 border-t border-slate-900 pt-2 text-[10px] text-slate-400">
                      Signature Token Hash:
                      <div className="text-emerald-300 break-all mt-1">{jwtInfo.signature}</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center text-slate-500 gap-2">
                <span className="italic">No active JWT bearer token loaded. Log in to a JWT-based flow to decode the token payload.</span>
                {activeJwt && (
                  <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-2.5 rounded text-rose-400 text-center break-all">
                    Invalid Token Format: {activeJwt.substring(0, 40)}...
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
