import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, Terminal } from 'lucide-react';
import HeadersTab from './tabs/HeadersTab';
import CookiesTab from './tabs/CookiesTab';
import StorageTab from './tabs/StorageTab';
import NetworkTab from './tabs/NetworkTab';
import TokenTab from './tabs/TokenTab';

const tabs = [
  { id: 'headers', label: 'Headers' },
  { id: 'cookies', label: 'Cookies' },
  { id: 'storage', label: 'Storage' },
  { id: 'network', label: 'Network' },
  { id: 'token', label: 'Token' },
];

const tabComponents = {
  headers: HeadersTab,
  cookies: CookiesTab,
  storage: StorageTab,
  network: NetworkTab,
  token: TokenTab,
};

export default function DevToolsPanel({ data = {}, activeTab: controlledTab, className = '' }) {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState(controlledTab || 'headers');

  const currentTab = controlledTab || activeTab;
  const TabContent = tabComponents[currentTab];

  return (
    <div className={`flex flex-col border-t border-border bg-surface-0 ${className}`}>
      {/* Tab Bar */}
      <div className="flex items-center border-b border-border bg-surface-2/50">
        {/* Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 px-3 py-2 text-text-muted hover:text-text-secondary transition-colors border-r border-border"
        >
          <Terminal className="w-3.5 h-3.5" />
          {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </button>

        {/* Tabs */}
        <div className="flex items-center overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`devtools-tab ${currentTab === tab.id ? 'devtools-tab-active' : ''}`}
            >
              {tab.label}
              {data[tab.id] && (
                <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="p-3 max-h-[280px] overflow-y-auto">
              {TabContent ? (
                <TabContent data={data[currentTab]} />
              ) : (
                <div className="text-center text-xs text-text-muted py-8">
                  No data for this step
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
