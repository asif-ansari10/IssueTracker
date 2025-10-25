import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { FaUser, FaClock, FaTasks, FaChevronLeft, FaChevronRight } from "react-icons/fa";

dayjs.extend(relativeTime);

const ACTIONS = [
  "created",
  "admin_update",
  "developer_status_update",
  "reporter_edit",
  "assigned",
  "commented",
  "deleted"
];

export default function ActivityLog() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);

  // Filters
  const [searchUser, setSearchUser] = useState("");
  const [filterAction, setFilterAction] = useState("all");
  const [filterDate, setFilterDate] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Pagination
  const [page, setPage] = useState(1);
  const limit = 6;

  const totalPages = Math.ceil(filteredLogs.length / limit);
  const currentLogs = filteredLogs.slice((page - 1) * limit, page * limit);

  useEffect(() => {
    loadLogs();
  }, []);

  async function loadLogs() {
    try {
      const { data } = await api.get("/activity");
      setLogs(data);
      setFilteredLogs(data);
    } catch (err) {
      console.log(err);
    }
  }

  function applyFiltersAndSort() {
    let result = [...logs];

    // Filter: User
    if (searchUser.trim()) {
      result = result.filter(log =>
        log.by?.name?.toLowerCase().includes(searchUser.toLowerCase())
      );
    }

    // Filter: Action
    if (filterAction !== "all") {
      result = result.filter(log => log.action === filterAction);
    }

    // Filter: Date
    const now = dayjs();
    if (filterDate === "24h") {
      result = result.filter(log => now.diff(dayjs(log.timestamp), "hour") <= 24);
    }
    if (filterDate === "7d") {
      result = result.filter(log => now.diff(dayjs(log.timestamp), "day") <= 7);
    }

    // Sorting logic
    switch (sortBy) {
      case "oldest":
        result.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        break;
      case "userAsc":
        result.sort((a, b) => a.by?.name.localeCompare(b.by?.name));
        break;
      case "actionAsc":
        result.sort((a, b) => a.action.localeCompare(b.action));
        break;
      default:
        result.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    setFilteredLogs(result);
    setPage(1);
  }

  useEffect(applyFiltersAndSort, [searchUser, filterAction, filterDate, sortBy, logs]);

  if (user?.role !== "Admin") {
    return (
      <p className="text-center text-red-600 mt-10 text-lg font-semibold">
        Access Denied ❌
      </p>
    );
  }

  return (
    <div className="fade-in max-w-5xl mx-auto px-4 py-6">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 border-b pb-2">
        Activity Log
      </h2>

      {/* ✅ Filters & Sorting */}
      <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-xl mb-6 flex flex-wrap gap-3 items-center">

        {/* ✅ Search Bar */}
        <div className="relative flex-1 min-w-[180px]">
          <FaUser className="absolute left-3 top-3 text-gray-500 dark:text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search by user..."
            className="
              w-full pl-9 pr-4 py-2 rounded-full
              bg-white dark:bg-gray-700
              border border-gray-300 dark:border-gray-600
              text-gray-900 dark:text-gray-200
              focus:ring-2 focus:ring-primary focus:border-transparent
              transition-all duration-200 ease-in-out
              shadow-sm
            "
            value={searchUser}
            onChange={(e) => setSearchUser(e.target.value)}
          />
        </div>

        {/* Filter Action */}
        <select
          className="px-4 py-2 rounded-full bg-white dark:bg-gray-700 border dark:border-gray-600 shadow-sm"
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
        >
          <option value="all">All Actions</option>
          {ACTIONS.map(a => (
            <option key={a} value={a}>{a.replace("_", " ")}</option>
          ))}
        </select>

        {/* Date Filter */}
        <select
          className="px-4 py-2 rounded-full bg-white dark:bg-gray-700 border dark:border-gray-600 shadow-sm"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
        >
          <option value="all">Any Time</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>

        {/* Sorting */}
        <select
          className="px-4 py-2 rounded-full bg-white dark:bg-gray-700 border dark:border-gray-600 shadow-sm"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="userAsc">Sort by User (A-Z)</option>
          <option value="actionAsc">Sort by Action (A-Z)</option>
        </select>
      </div>

      {/* ✅ Activity Cards */}
      <div className="space-y-4">
        {currentLogs.map((log, i) => (
          <div
            key={i}
            onClick={() => navigate(`/issues/${log.issueId}`)}
            className="cursor-pointer p-4 rounded-xl border bg-gray-50 dark:bg-gray-800 dark:border-gray-700 shadow hover:shadow-lg transition"
          >
            <div className="flex justify-between items-start">
              <p className="text-sm dark:text-white font-semibold">
                {log.by?.name} ({log.by?.role})
              </p>
              <span className="text-xs px-2 py-1 rounded-lg bg-secondary text-white font-bold">
                #{log.issueId.slice(-4)}
              </span>
            </div>

            <p className="text-sm mt-2 dark:text-gray-300">
              ✅ {log.action.replace("_", " ")} → <b>{log.issueTitle}</b>
            </p>

            <p className="text-xs mt-1 text-gray-600 dark:text-gray-400 flex gap-1 items-center">
              <FaClock /> {dayjs(log.timestamp).fromNow()}
            </p>
          </div>
        ))}
      </div>

      {/* ✅ Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-6">
          <button
            className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 disabled:opacity-40"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <FaChevronLeft />
          </button>

          <span className="font-medium dark:text-white">
            Page {page} of {totalPages}
          </span>

          <button
            className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 disabled:opacity-40"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            <FaChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
