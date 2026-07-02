import axios from "axios";
import { useEffect, useState } from "react";
import { useLogger } from "../../context/LoggerContext";

const Dash = () => {
    const [data, setData] = useState(null);
    const { addLog } = useLogger();

    useEffect(() => {
        const getData = async () => {
            addLog({ text: "Requesting protected /dashboard...", from: "Client", to: "Server", status: "network" });
            try {
                const temp = await axios.get("http://localhost:3000/dashboard");
                setData(temp.data?.state);
                addLog({ text: "Successfully retrieved dashboard data!", from: "Server", to: "Client", status: "success" });
            } catch (err) {
                addLog({ text: `Failed to load dashboard: ${err.message}`, from: "Server", to: "Client", status: "error" });
            }
        }
        getData();
    }, [addLog]);


    return (
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700 text-center">
            <p className="text-gray-300 font-medium">{data || "Loading dashboard..."}</p>
        </div>
    );
}

export default Dash;