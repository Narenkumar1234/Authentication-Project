import axios from "axios";
import { useEffect, useState } from "react";
import { useLogger } from "../../context/LoggerContext";

const DashOauth = () => {
    const [user, setUser] = useState(null);
    const { addLog } = useLogger();

    useEffect(() => {
        const getData = async () => {
            try {
                addLog({ text: `GET /auth/me`, from: "Client", to: "Server", status: "network" });
                const response = await axios.get("http://localhost:3000/auth/me");
                if (response.data) {
                    setTimeout(() => addLog({ text: `Return Profile Data`, from: "Server", to: "Client", status: "success" }), 400);
                    setUser(response.data);
                } else {
                    addLog({ text: `Not logged in`, from: "Server", to: "Client", status: "info" });
                }
            } catch (err) {
                addLog({ text: `Error fetching user`, from: "Server", to: "Client", status: "error" });
                console.error("Error fetching user data", err);
            }
        }
        getData();
    }, []);

    console.log(user)
    return (
        <div className="mt-4 p-4 bg-gray-900 border border-gray-800 rounded-2xl shadow-lg text-center">
            {user ? (
                <div className="flex flex-col gap-2">
                    <h3 className="text-xl text-green-400 font-bold mb-2">Login Successful!</h3>
                    <p className="text-gray-300"><strong>GitHub ID:</strong> {user.id}</p>
                    <p className="text-gray-300"><strong>Username:</strong> {user.username}</p>
                    {user.profileUrl && (
                        <p className="text-gray-300">
                            <strong>Profile:</strong> <a href={user.profileUrl} target="_blank" className="text-blue-400 underline hover:text-blue-300">{user.profileUrl}</a>
                        </p>
                    )}
                </div>
            ) : (
                <p className="text-gray-500">Not logged in or loading...</p>
            )}
        </div>
    );
}

export default DashOauth;