import axios from "axios";
import { useEffect, useState } from "react";

const Dash = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        const getData = async () => {
            const temp = await axios.get("http://localhost:3000/dashboard")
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

export default Dash;