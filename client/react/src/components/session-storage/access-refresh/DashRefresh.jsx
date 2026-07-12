import axios from "axios";
import { useEffect, useState } from "react";

const DashRefresh = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        const getData = async () => {
            let token = sessionStorage.getItem("accessToken");
            try {
                const temp = await axios.get("http://localhost:3000/dashboardRefreshAccess", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setData(temp.data?.state);
            } catch (err) {
                if (err.response?.status === 403) {
                    try {
                        const refreshResp = await axios.get("http://localhost:3000/refresh");
                        const newToken = refreshResp.data.accessToken;

                        sessionStorage.setItem("accessToken", newToken);

                        const retry = await axios.get("http://localhost:3000/dashboardRefreshAccess", {
                            headers: { Authorization: `Bearer ${newToken}` }
                        });
                        setData(retry.data?.state);
                    } catch (refreshErr) {
                        setData("Session expired. Please log in again.");
                    }
                } else {
                    setData("An error occurred fetching the dashboard.");
                }
            }
        }
        getData();
    }, []);

    return (
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700 text-center">
            <p className="text-gray-300 font-medium">{data || "Loading..."}</p>
        </div>
    );
}

export default DashRefresh;