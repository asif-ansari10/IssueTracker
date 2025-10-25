import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaExclamationCircle, FaUserPlus, FaFlag, FaEdit } from "react-icons/fa";

export default function IssueForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [assignee, setAssignee] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (user?.role === "Admin") loadAssignableUsers();
  }, []);

  async function loadAssignableUsers() {
    try {
      const { data } = await api.get("/users");
      const assignable = data.filter(u => u.role !== "Admin");
      setAllUsers(assignable);
    } catch (err) {
      console.log(err);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (!title.trim()) return setError("Title is required");
    if (!description.trim()) return setError("Description is required");

    try {
      const { data } = await api.post("/issues", {
        title,
        description,
        priority,
        assignee: assignee || undefined
      });

      navigate(`/issues/${data._id}`);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create issue");
    }
  }

  return (
    <div className="fade-in max-w-3xl mx-auto p-6 mt-10">
      
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 
          hover:bg-gray-300 dark:hover:bg-gray-600 
          text-gray-700 dark:text-gray-200 transition"
        >
          <FaArrowLeft />
        </button>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          New Issue
        </h1>
      </div>

      <div className="bg-white/90 dark:bg-gray-800/90 border border-gray-300 dark:border-gray-700 
      rounded-2xl shadow-xl p-8 space-y-6 backdrop-blur-lg">

        {error && (
          <div className="flex items-center gap-2 text-red-600 font-medium bg-red-100 dark:bg-red-900 px-4 py-2 rounded">
            <FaExclamationCircle /> {error}
          </div>
        )}

        {/* Title */}
        <div>
          <label className="flex gap-2 items-center font-medium text-gray-800 dark:text-gray-300 mb-2">
            <FaEdit /> Title <span className="text-red-500">*</span>
          </label>
          <input
            className="w-full p-3 rounded-lg bg-gray-50 dark:bg-gray-900 
            border border-gray-300 dark:border-gray-700 
            text-gray-900 dark:text-gray-200
            focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            placeholder="Short summary of the problem..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Description */}
        <div>
          <label className="flex gap-2 items-center font-medium text-gray-800 dark:text-gray-300 mb-2">
            <FaEdit /> Description <span className="text-red-500">*</span>
          </label>
          <textarea
            className="w-full p-3 h-32 rounded-lg bg-gray-50 dark:bg-gray-900 
            border border-gray-300 dark:border-gray-700 
            text-gray-900 dark:text-gray-200
            focus:ring-2 focus:ring-secondary outline-none"
            placeholder="Describe the issue in detail..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Priority */}
        <div>
          <label className="flex gap-2 items-center font-medium text-gray-800 dark:text-gray-300 mb-2">
            <FaFlag /> Priority
          </label>
          <select
            className="w-full p-3 rounded-lg bg-gray-50 dark:bg-gray-900 
            border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-200 
            cursor-pointer focus:ring-2 focus:ring-secondary outline-none"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        {/* Admin Assign */}
        {user?.role === "Admin" && (
          <div>
            <label className="flex gap-2 items-center font-medium text-gray-800 dark:text-gray-300 mb-2">
              <FaUserPlus /> Assign Developer/User
            </label>
            <select
              className="w-full p-3 rounded-lg bg-gray-50 dark:bg-gray-900 
              border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-200 
              cursor-pointer focus:ring-2 focus:ring-secondary outline-none"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
            >
              <option value="">Unassigned</option>
              {allUsers.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          onClick={submit}
          className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 rounded-xl font-semibold 
          shadow-md hover:shadow-xl hover:scale-[1.02] transform transition-all duration-300"
        >
          Create Issue
        </button>

      </div>
    </div>
  );
}
