import { useActionState } from "react";
import axios from "axios";

async function handleSignup(prevState, formData) {
    const email = formData.get("email");
    const password = formData.get("password");
    const confirmPass = formData.get("confirmPassword")


    if (password !== confirmPass) {
        return { error: "Passwords do not match" };
    }
    if (!email || !password) {
        return { error: "Please provide both email and password" };
    }
    try {
        var resp = await axios.post("http://localhost:3000/signup", { email, password })
    } catch (e) {
        return {
            error: e.toString()
        }
    }

    return {
        success: resp.data.state
    };
}

const Signup = () => {

    const [state, formAction, isPending] = useActionState(handleSignup, { error: null, success: null });

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-indigo-300 mb-5">Create an account</h2>
            <form action={formAction} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                    <label htmlFor="email" className="text-sm text-gray-400">Email</label>
                    <input type="email" id="email" name="email" required
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="password" className="text-sm text-gray-400">Password</label>
                    <input type="password" id="password" name="password" required
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="confirmPass" className="text-sm text-gray-400">Confirm password</label>
                    <input type="password" id="confirmPass" name="confirmPassword" required
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>

                <button type="submit" disabled={isPending}
                    className="mt-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2 text-sm transition-colors cursor-pointer">
                    {isPending ? "Signing up..." : "Sign Up"}
                </button>

                {state?.success && <p className="text-green-400 text-sm">{state.success}</p>}
                {state?.error && <p className="text-red-400 text-sm">{state.error}</p>}
            </form>
        </div>
    )
}

export default Signup;