import React, { useEffect, useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";
import { FaSearch, FaFilter } from "react-icons/fa";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const currentUser = JSON.parse(localStorage.getItem("user"));

  if (currentUser?.role !== "Admin") {
    return <div className="text-center text-red-500 mt-10">Access Denied ❌</div>;
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const { data } = await api.get("/users");
      setUsers(data);
    } catch (err) {
      toast.error("Failed to load users");
    }
  }

  async function changeRole(id, newRole) {
    try {
      await api.put(`/users/${id}/role`, { role: newRole });
      toast.success("Role updated ✅");
      loadUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to update");
    }
  }

  const filteredUsers = users
  .filter((u) =>
    u.name.toLowerCase().includes(query.toLowerCase()) ||
    u.email.toLowerCase().includes(query.toLowerCase())
  )
  .filter((u) => (roleFilter === "all" ? true : u.role === roleFilter));

  return (
    <div className="fade-in max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold dark:text-white mb-6">Manage Users 👥</h2>

      {/* ✅ Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative w-full md:w-1/3">
          <FaSearch className="absolute left-3 top-3 text-gray-500 dark:text-gray-300 text-sm" />
          <input
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-200 border dark:border-gray-700 focus:ring-2 focus:ring-primary"
            placeholder="Search users..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <select
          className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-200 border dark:border-gray-700"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">All Roles</option>
          <option value="User">User</option>
          <option value="Developer">Developer</option>
          <option value="Admin">Admin</option>
        </select>
      </div>

      {/* ✅ Users Table */}
      <div className="overflow-x-auto shadow-lg rounded-xl border dark:border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((u) => (
              <tr
                key={u._id}
                className="border-b dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3 font-semibold capitalize text-center">{u.role}</td>

                <td className="p-3 text-center">
                  <select
                    value={u.role}
                    disabled={u._id === currentUser.id}
                    onChange={(e) => changeRole(u._id, e.target.value)}
                    className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-700 dark:text-white"
                  >
                    <option>User</option>
                    <option>Developer</option>
                    <option>Admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
