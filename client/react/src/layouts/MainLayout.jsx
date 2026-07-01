import { Outlet } from "react-router-dom";
import Sidebar from "../components/ui/Sidebar";

const MainLayout = () => {
    return (
        <div className="flex min-h-screen bg-gray-950 text-gray-100">
            <Sidebar />
            <div className="flex-1 overflow-y-auto">
                <Outlet />
            </div>
        </div>
    );
};

export default MainLayout;
