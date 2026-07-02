import axios from "axios";
import { useEffect, useState } from "react";
import { useLogger } from "../../context/LoggerContext";

const DashJwt = () => {
    const [data, setData] = useState(null);
    const { addLog } = useLogger();

    useEffect(() => {
        const token = sessionStorage.getItem("token");
        addLog({ text: "Reading token from sessionStorage...", from: "Client", to: "Client", status: "info" });
        
        const getData = async () => {
            addLog({ text: "GET /dashboardjwt with Authorization header", from: "Client", to: "Server", status: "network" });
            try {
                const temp = await axios.get("http://localhost:3000/dashboardjwt", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setData(temp.data?.state);
                addLog({ text: "Successfully validated JWT and loaded dashboard!", from: "Server", to: "Client", status: "success" });
            } catch (err) {
                addLog({ text: `Forbidden: JWT validation failed - ${err.message}`, from: "Server", to: "Client", status: "error" });
            }
        }
        if (token) {
            getData();
        } else {
            addLog({ text: "No JWT token found in storage!", from: "Client", to: "Client", status: "error" });
        }
    }, [addLog]);


    return (
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700 text-center">
            <p className="text-gray-300 font-medium">{data || "Loading dashboard..."}</p>
        </div>
    );
}

export default DashJwt;