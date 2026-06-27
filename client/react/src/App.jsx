import './App.css'
import Signup from './components/Signup'
import Login from './components/login'
import axios from 'axios'
import LoginJwt from './components/loginjwt'

axios.defaults.withCredentials = true;

function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col items-center py-12 px-4 gap-8">
      <h1 className="text-3xl font-bold text-indigo-400 tracking-tight">Auth Learning Project</h1>
      <div className="flex flex-col gap-6 w-full max-w-md">
        <Signup />
        <Login />
        <LoginJwt />
      </div>
    </div>
  )
}

export default App
