import { Routes, Route } from "react-router-dom";
import axios from "axios";

import MainLayout from "./layouts/MainLayout";
import AuthLayout from "./layouts/AuthLayout";

import HomePage from "./pages/HomePage";
import SignupPage from "./pages/SignupPage";
import Login from "./components/session/login";
import LoginJwt from "./components/jwt/loginjwt";
import LoginRefresh from "./components/access-refresh/loginRefresh";
import { LoginOauth2 } from "./components/oauth2/loginOauth2";

import "./App.css";

axios.defaults.withCredentials = true;

function App() {
    return (
        <Routes>
            {/* Pages without inspector panel */}
            <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
            </Route>

            {/* Pages with inspector panel */}
            <Route element={<AuthLayout />}>
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/auth/session" element={<Login />} />
                <Route path="/auth/jwt" element={<LoginJwt />} />
                <Route path="/auth/refresh" element={<LoginRefresh />} />
                <Route path="/auth/oauth" element={<LoginOauth2 />} />
            </Route>
        </Routes>
    );
}

export default App;
