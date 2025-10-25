import React, { useState } from "react";
import api from "../api/axios";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FaUserAlt, FaEnvelope, FaLock, FaUserPlus } from "react-icons/fa";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "User" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const update = (key, value) => setForm({ ...form, [key]: value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const { data } = await api.post("/auth/signup", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      toast.success("Account created ✅ Welcome!");
      navigate("/");
    } catch (err) {
      const msg = err.response?.data?.message || "Signup failed";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 px-4">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-700">

        <div className="text-center mb-6">
          <FaUserPlus className="text-4xl mx-auto text-primary" />
          <h2 className="text-2xl font-bold mt-2 text-gray-900 dark:text-white">
            Create Account
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Join the Issue Tracker community
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-100 dark:bg-red-900 px-3 py-2 rounded mb-3">
            {error}
          </p>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div className="relative">
            <FaUserAlt className="absolute top-3 left-3 text-gray-500" />
            <input
              placeholder="Name"
              className="w-full pl-10 pr-3 py-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary dark:text-gray-200"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              required
            />
          </div>

          <div className="relative">
            <FaEnvelope className="absolute top-3 left-3 text-gray-500" />
            <input
              type="email"
              placeholder="Email"
              className="w-full pl-10 pr-3 py-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary dark:text-gray-200"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              required
            />
          </div>

          <div className="relative">
            <FaLock className="absolute top-3 left-3 text-gray-500" />
            <input
              type="password"
              placeholder="Password"
              className="w-full pl-10 pr-3 py-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary dark:text-gray-200"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              required
            />
          </div>

          {/* Role selection */}
          <select
            className="w-full py-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 outline-none focus:ring-2 focus:ring-primary dark:text-gray-200"
            value={form.role}
            onChange={(e) => update("role", e.target.value)}
          >
            <option>User</option>
            <option>Developer</option>
          </select>

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-semibold shadow-md hover:opacity-90 transition"
          >
            Sign Up
          </button>
        </form>

        <p className="text-center mt-4 text-gray-600 dark:text-gray-300 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
