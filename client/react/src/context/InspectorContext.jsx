import { createContext, useState, useCallback, useRef } from "react";

export const InspectorContext = createContext(null);

export const InspectorProvider = ({ children }) => {
    const [steps, setSteps] = useState([]);
    const [requests, setRequests] = useState([]);
    const [responses, setResponses] = useState([]);
    const [storageEntries, setStorageEntries] = useState([]);
    const [activeTab, setActiveTab] = useState("flow");
    const idRef = useRef(0);

    const nextId = () => ++idRef.current;

    const logStep = useCallback((message, status = "pending") => {
        const id = nextId();
        const entry = { id, message, status, timestamp: Date.now() };
        setSteps((prev) => [...prev, entry]);
        return id;
    }, []);

    const updateStep = useCallback((id, updates) => {
        setSteps((prev) =>
            prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
        );
    }, []);

    const logRequest = useCallback((data) => {
        const entry = { id: nextId(), ...data, timestamp: Date.now() };
        setRequests((prev) => [...prev, entry]);
    }, []);

    const logResponse = useCallback((data) => {
        const entry = { id: nextId(), ...data, timestamp: Date.now() };
        setResponses((prev) => [...prev, entry]);
    }, []);

    const logStorage = useCallback((data) => {
        const entry = { id: nextId(), ...data, timestamp: Date.now() };
        setStorageEntries((prev) => [...prev, entry]);
    }, []);

    const clearLogs = useCallback(() => {
        setSteps([]);
        setRequests([]);
        setResponses([]);
        setStorageEntries([]);
        idRef.current = 0;
    }, []);

    return (
        <InspectorContext.Provider
            value={{
                steps,
                requests,
                responses,
                storageEntries,
                activeTab,
                setActiveTab,
                logStep,
                updateStep,
                logRequest,
                logResponse,
                logStorage,
                clearLogs,
            }}
        >
            {children}
        </InspectorContext.Provider>
    );
};
