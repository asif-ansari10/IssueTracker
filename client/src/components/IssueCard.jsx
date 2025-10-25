import React from "react";
import { Link } from "react-router-dom";
import { FaUser, FaClock } from "react-icons/fa";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

export default function IssueCard({ issue }) {
  const priorityStyles = {
    Low: "bg-green-100 text-green-700 dark:bg-green-600/20 dark:text-green-300",
    Medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300",
    High: "bg-red-100 text-red-700 dark:bg-red-600/20 dark:text-red-300",
  };

  const statusStyles = {
    Open: "bg-blue-100 text-blue-700 dark:bg-blue-600/20 dark:text-blue-300",
    "In-Progress": "bg-purple-100 text-purple-700 dark:bg-purple-600/20 dark:text-purple-300",
    Resolved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-600/20 dark:text-emerald-300",
  };

  return (
    <Link
      to={`/issues/${issue._id}`}
      className="
        group block rounded-xl p-5
        bg-white dark:bg-gray-800 
        border border-gray-200 dark:border-gray-700
        shadow-sm hover:shadow-lg
        hover:-translate-y-1 
        dark:hover:border-secondary/60
        transition-all duration-200
      "
    >
      {/* Title */}
      <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary dark:group-hover:text-secondary transition">
        {issue.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
        {issue.description}
      </p>

      {/* Reporter */}
      <p className="flex items-center gap-1 text-xs mt-2 font-medium text-gray-700 dark:text-gray-200">
        <FaUser className="text-primary dark:text-secondary" /> 
        Reported by: {issue.reporter?.name} ({issue.reporter?.role})
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mt-3 text-xs font-semibold">

        <span className={`px-2 py-1 rounded-full ${priorityStyles[issue.priority]}`}>
          {issue.priority}
        </span>

        <span className={`px-2 py-1 rounded-full ${statusStyles[issue.status]}`}>
          {issue.status}
        </span>

        <span className="
          px-2 py-1 rounded-full 
          bg-gray-200 text-gray-700 
          dark:bg-gray-700/50 dark:text-gray-300
        ">
          Assigned: {issue.assignee
            ? `${issue.assignee.name} (${issue.assignee.role})`
            : "Unassigned"}
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs mt-3 text-gray-500 dark:text-gray-400">
        <span className="flex items-center gap-1">
          <FaClock /> {dayjs(issue.createdAt).fromNow()}
        </span>
      </div>
    </Link>
  );
}
