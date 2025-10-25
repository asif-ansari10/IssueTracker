import React, { useEffect, useState } from "react";
import api from "../api/axios";
import IssueCard from "../components/IssueCard";
import SkeletonCard from "../components/SkeletonCard";
import { useSearch } from "../context/SearchContext";
import { FaSearch } from "react-icons/fa";

export default function Dashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const { query, setQuery, filters, setFilters } = useSearch();

  // ✅ Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6; // ✅ Exactly 6 issues per page

  useEffect(() => {
    api
      .get("/issues")
      .then((res) => {
        setIssues(res.data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  // ✅ Filter Logic
  const filteredIssues = issues
    .filter((issue) =>
      issue.title.toLowerCase().includes(query.toLowerCase())
    )
    .filter((issue) =>
      filters.status === "all" ? true : issue.status === filters.status
    )
    .filter((issue) =>
      filters.priority === "all" ? true : issue.priority === filters.priority
    );

  // ✅ Pagination Calculations
  const totalPages = Math.ceil(filteredIssues.length / pageSize);
  const paginatedIssues = filteredIssues.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="fade-in px-4 py-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Issues ({filteredIssues.length})
        </h1>

        {/* ✅ Search + Filters */}
        <div className="flex w-full md:w-auto gap-2">
          <div className="relative w-full md:w-64">
            <FaSearch className="absolute left-3 top-3 text-gray-500 dark:text-gray-300 text-sm" />
            <input
              className="w-full pl-9 pr-3 py-2 rounded-lg border dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-200 outline-none focus:ring-2 focus:ring-primary"
              placeholder="Search Issues..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* ✅ Filters */}
          <div className="flex gap-2">
            <select
              className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 dark:text-white border border-gray-300 dark:border-gray-700"
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
            >
              <option value="all">All</option>
              <option value="Open">Open</option>
              <option value="In-Progress">In-Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 dark:text-white border border-gray-300 dark:border-gray-700"
              value={filters.priority}
              onChange={(e) =>
                setFilters({ ...filters, priority: e.target.value })
              }
            >
              <option value="all">Priority</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>
      </div>

      {/* ✅ Issues Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6)
            .fill(null)
            .map((_, i) => (
              <SkeletonCard key={i} />
            ))}
        </div>
      ) : paginatedIssues.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-400 py-20">
          No matching issues found 🔍
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedIssues.map((issue) => (
            <IssueCard key={issue._id} issue={issue} />
          ))}
        </div>
      )}

      {/* ✅ Pagination Controls */}
      {filteredIssues.length > pageSize && (
        <div className="flex justify-center items-center gap-4 mt-8">

          <button
            className="px-4 py-2 bg-gray-300 dark:bg-gray-700 dark:text-white rounded-lg disabled:opacity-30 hover:bg-gray-400 transition"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            ⬅ Prev
          </button>

          <span className="text-gray-900 dark:text-gray-300">
            Page <b>{currentPage}</b> of <b>{totalPages}</b>
          </span>

          <button
            className="px-4 py-2 bg-gray-300 dark:bg-gray-700 dark:text-white rounded-lg disabled:opacity-30 hover:bg-gray-400 transition"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next ➜
          </button>

        </div>
      )}
    </div>
  );
}