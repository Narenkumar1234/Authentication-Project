import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import Sidebar from "../components/ui/Sidebar";
import InspectorPanel from "../components/inspector/InspectorPanel";
import { InspectorProvider } from "../context/InspectorContext";

const AuthLayout = () => {
    return (
        <InspectorProvider>
            <div className="flex min-h-screen bg-gray-950 text-gray-100">
                <Sidebar />

                <div className="flex-1 flex min-h-screen">
                    {/* Left: Auth form + flow diagram */}
                    <motion.div
                        className="w-1/2 flex flex-col p-8 overflow-y-auto"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Outlet />
                    </motion.div>

                    {/* Right: Inspector panel */}
                    <div className="w-1/2 p-4 pl-0">
                        <div className="h-full">
                            <InspectorPanel />
                        </div>
                    </div>
                </div>
            </div>
        </InspectorProvider>
    );
};

export default AuthLayout;
