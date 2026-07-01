import { useContext } from "react";
import { InspectorContext } from "../context/InspectorContext";

export const useInspector = () => {
    const context = useContext(InspectorContext);
    if (!context) {
        throw new Error("useInspector must be used within an InspectorProvider");
    }
    return context;
};
