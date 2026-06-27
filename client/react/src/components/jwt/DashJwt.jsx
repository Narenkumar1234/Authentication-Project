import axios from "axios";
import { useEffect, useState } from "react";

const DashJwt = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        const token = sessionStorage.getItem("token");
        const getData = async () => {
            const temp = await axios.get("http://localhost:3000/dashboardjwt",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setData(temp.data?.state);
        }
        getData();
    }, []);


    return (
        <div>
            {data}
        </div>
    );
}

export default DashJwt;