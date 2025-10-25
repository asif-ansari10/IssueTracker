import React, { useState } from "react";
import api from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEye, FaEyeSlash, FaUserAlt, FaLock } from "react-icons/fa";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError("");

    try {
      const { data } = await api.post("/auth/login", { email, password });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      toast.success(`Welcome ${data.user.name} 👋`);

      navigate("/");
    } catch (err) {
      const msg = err?.response?.data?.message || "Invalid email or password";
      toast.error(msg);
      setError(msg);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br 
    from-gray-100 to-gray-300 dark:from-gray-900 dark:to-gray-800 transition">

      <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl p-8 
      rounded-2xl shadow-2xl max-w-md w-full border border-white/20 dark:border-gray-700 
      animate-fadeSlide">

        <h2 className="text-3xl font-bold text-center mb-6 text-gray-900 dark:text-white">
          Welcome Back 👋
        </h2>

        {error && (
          <div className="text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900 
          px-3 py-2 rounded mb-3 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-5">

          {/* Email Input */}
          <div className="relative">
            <FaUserAlt className="absolute left-3 top-3 text-gray-500 dark:text-gray-300 text-sm" />
            <input
              type="email"
              placeholder="Email address"
              className="w-full pl-10 pr-3 py-3 rounded-lg bg-gray-50 dark:bg-gray-900 
              border border-gray-300 dark:border-gray-700 text-gray-900 
              dark:text-gray-200 focus:ring-2 focus:ring-primary outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <FaLock className="absolute left-3 top-3 text-gray-500 dark:text-gray-300 text-sm" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full pl-10 pr-10 py-3 rounded-lg bg-gray-50 dark:bg-gray-900 
              border border-gray-300 dark:border-gray-700 text-gray-900 
              dark:text-gray-200 focus:ring-2 focus:ring-primary outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <span
              className="absolute right-3 top-3 text-gray-500 dark:text-gray-300 
              cursor-pointer"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-gradient-to-r from-primary to-secondary 
            text-white font-semibold hover:opacity-90 transition shadow-lg"
          >
            Login
          </button>
        </form>

        {/* Bottom Link */}
        <p className="text-center mt-4 text-gray-700 dark:text-gray-300 text-sm">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-primary font-semibold hover:underline">
            Create one
          </Link>
        </p>

      </div>
    </div>
  );
}
