import { useState } from "react";
import axios from "axios";
import Dash from "../../session-storage/session/Dash";

export const LoginOTP = () => {
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        if (!email) {
            setError("Please provide an email address.");
            return;
        }
        setIsPending(true);
        setError(null);
        try {
            const resp = await axios.post("http://localhost:3000/auth/otp/request", { email });
            if (resp.data.state === "otp sent") {
                setOtpSent(true);
            } else {
                setError(resp.data.state || "Failed to send OTP");
            }
        } catch (err) {
            setError(err.response?.data?.state || err.toString());
        } finally {
            setIsPending(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (!code) {
            setError("Please provide the verification code.");
            return;
        }
        setIsPending(true);
        setError(null);
        try {
            const resp = await axios.post("http://localhost:3000/auth/otp/verify", { email, code });
            if (resp.data.state === "success") {
                setSuccess(true);
            } else {
                setError(resp.data.state || "Invalid code");
            }
        } catch (err) {
            setError(err.response?.data?.state || err.toString());
        } finally {
            setIsPending(false);
        }
    };

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-indigo-300 mb-5">Login <span className="text-xs text-gray-500 font-normal">(OTP)</span></h2>
            
            <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                    <label htmlFor="otp-email" className="text-sm text-gray-400">Email</label>
                    <input 
                        type="email" 
                        id="otp-email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={otpSent}
                        required
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                    />
                </div>

                {otpSent && (
                    <div className="flex flex-col gap-1">
                        <label htmlFor="otp-code" className="text-sm text-gray-400">OTP Code</label>
                        <input 
                            type="text" 
                            id="otp-code" 
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            required
                            maxLength={6}
                            placeholder="Enter 6-digit code"
                            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                        />
                    </div>
                )}

                <button 
                    type="submit" 
                    disabled={isPending || success}
                    className="mt-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2 text-sm transition-colors cursor-pointer"
                >
                    {isPending ? "Please wait..." : success ? "Logged In" : otpSent ? "Verify & Login" : "Request OTP"}
                </button>

                {success && (
                    <div className="mt-2 p-3 bg-green-950/30 border border-green-900/50 rounded-lg text-center">
                        <p className="text-green-400 text-sm font-semibold mb-1">Login Successful!</p>
                        <Dash />
                    </div>
                )}
                {error && <p className="text-red-400 text-sm">{error}</p>}
            </form>
        </div>
    );
};
