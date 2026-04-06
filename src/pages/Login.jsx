import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../features/auth/authSlice";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  // If already logged in, redirect
  React.useEffect(() => {
    if (user) navigate("/profile");
  }, [user, navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Please fill in both fields.");
      return;
    }

    const userData = {
      username: username.trim(),
      password,
      isAdmin: username.trim().toLowerCase() === "admin" && password === "admin123",
      joinDate: new Date().toISOString(),
    };

    dispatch(login(userData));
    navigate(userData.isAdmin ? "/dashboard" : "/profile");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white px-4">
      <div className="bg-black/60 p-8 rounded-2xl shadow-lg w-full max-w-sm flex flex-col gap-4 border border-yellow-500/20">
        <div className="text-center mb-2">
          <h2 className="text-3xl font-bold text-yellow-400">Welcome Back</h2>
          <p className="text-gray-400 text-sm mt-1">Sign in to your account</p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="p-3 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="p-3 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
          <button
            type="submit"
            className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-lg py-3 mt-1 transition-all duration-200 hover:shadow-[0_0_20px_rgba(255,215,0,0.4)]"
          >
            Login
          </button>
        </form>

        <p className="text-center text-gray-500 text-xs mt-2">
          Admin login: username <span className="text-yellow-400">admin</span> / password <span className="text-yellow-400">admin123</span>
        </p>
      </div>
    </div>
  );
}
