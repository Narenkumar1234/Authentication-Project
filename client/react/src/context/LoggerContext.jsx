import { createContext, useContext, useState, useCallback } from 'react';

const LoggerContext = createContext();

export function LoggerProvider({ children }) {
    const [logs, setLogs] = useState([]);

    const addLog = useCallback((logData) => {
        // Handle string logs (for backward compatibility)
        if (typeof logData === 'string') {
            logData = { 
                text: logData, 
                from: "Client", 
                to: "Server", 
                status: "info",
                type: "INFO" 
            };
        }
        
        // Map old status to type if type is not specified
        const type = logData.type || (
            logData.status === 'network' ? 'HTTP' : 
            logData.status === 'error' ? 'ERROR' : 
            logData.status === 'success' ? 'SUCCESS' : 'INFO'
        );

        setLogs(prev => [...prev, {
            id: Date.now() + Math.random().toString(36).substring(2, 11),
            timestamp: new Date(),
            type,
            text: logData.text || logData.message || "",
            from: logData.from || "Client",
            to: logData.to || "Server",
            status: logData.status || "info",
            activeStep: logData.activeStep || null,
            metadata: logData.metadata || null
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
