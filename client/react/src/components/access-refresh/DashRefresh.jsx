import axios from "axios";
import { useEffect, useState } from "react";
import { useLogger } from "../../context/LoggerContext";

const DashRefresh = () => {
    const [data, setData] = useState(null);
    const { addLog } = useLogger();

    useEffect(() => {
        const getData = async () => {
            let token = sessionStorage.getItem("accessToken");
            addLog({ text: "Reading accessToken from sessionStorage", from: "Client", to: "Client", status: "info" });
            
            try {
                addLog({ text: "GET /dashboardRefreshAccess with accessToken", from: "Client", to: "Server", status: "network" });
                const temp = await axios.get("http://localhost:3000/dashboardRefreshAccess", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setData(temp.data?.state);
                addLog({ text: "Access Token verified! Loaded dashboard.", from: "Server", to: "Client", status: "success" });
            } catch (err) {
                if (err.response?.status === 403) {
                    addLog({ text: "Access Token Expired (403 Forbidden). Initiating silent refresh...", from: "Server", to: "Client", status: "error" });
                    try {
                        addLog({ text: "GET /refresh (sends HTTP-only Refresh Cookie automatically)", from: "Client", to: "Server", status: "network" });
                        const refreshResp = await axios.get("http://localhost:3000/refresh");
                        const newToken = refreshResp.data.accessToken;

                        addLog({ text: "Refresh token valid! Received new accessToken", from: "Server", to: "Client", status: "success" });
                        sessionStorage.setItem("accessToken", newToken);
                        addLog({ text: "Saved new accessToken to sessionStorage", from: "Client", to: "Client", status: "info" });

                        addLog({ text: "Retrying GET /dashboardRefreshAccess with new accessToken", from: "Client", to: "Server", status: "network" });
                        const retry = await axios.get("http://localhost:3000/dashboardRefreshAccess", {
                            headers: { Authorization: `Bearer ${newToken}` }
                        });
                        setData(retry.data?.state);
                        addLog({ text: "Access Token verified! Loaded dashboard successfully.", from: "Server", to: "Client", status: "success" });
                    } catch (refreshErr) {
                        addLog({ text: "Refresh Token Expired/Invalid. User must re-authenticate.", from: "Server", to: "Client", status: "error" });
                        setData("Session expired. Please log in again.");
                    }
                } else {
                    addLog({ text: `Dashboard request failed: ${err.message}`, from: "Server", to: "Client", status: "error" });
                    setData("An error occurred fetching the dashboard.");
                }
            }
        }
        getData();
    }, [addLog]);

    return (
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700 text-center">
            <p className="text-gray-300 font-medium">{data || "Loading..."}</p>
        </div>
    );
}

export default DashRefresh;