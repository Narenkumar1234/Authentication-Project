import DashOauth from "./DashOauth"

export const LoginOauth2 = () => {
    return (// Add this button to your login page or App.jsx
        <>
            <a href="http://localhost:3000/auth/github"
                className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-700 inline-block text-center border border-gray-700">
                Sign in with GitHub
            </a>
            or
            <a href="http://localhost:3000/auth/google"
                className="bg-red-700 text-white px-4 py-2 rounded-md hover:bg-red-600 inline-block text-center border border-red-800 ml-2">
                Sign in with Google
            </a>

            <DashOauth />
        </>
    )
}