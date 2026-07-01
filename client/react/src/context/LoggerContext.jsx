import { createContext, useContext, useState, useCallback } from 'react';

const LoggerContext = createContext();

export function LoggerProvider({ children }) {
    const [logs, setLogs] = useState([]);

    const addLog = useCallback((logData) => {
        // If they pass an old string log, convert it (backwards compatibility)
        if (typeof logData === 'string') {
            logData = { text: logData, from: "Client", to: "Server", status: "info" };
        }
        
        setLogs(prev => [...prev, {
            id: Date.now() + Math.random().toString(36).substr(2, 9),
            timestamp: new Date(),
            ...logData
        }]);
    }, []);

    const clearLogs = useCallback(() => {
        setLogs([]);
    }, []);

    return (
        <LoggerContext.Provider value={{ logs, addLog, clearLogs }}>
            {children}
        </LoggerContext.Provider>
    );
}

export function useLogger() {
    const context = useContext(LoggerContext);
    if (!context) {
        throw new Error('useLogger must be used within a LoggerProvider');
    }
    return context;
}
