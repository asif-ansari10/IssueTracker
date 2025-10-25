import React, { useEffect, useState } from "react";
import api from "../api/axios";
import IssueCard from "../components/IssueCard";
import SkeletonCard from "../components/SkeletonCard";

export default function Profile() {
  const [user] = useState(JSON.parse(localStorage.getItem("user")));
  const [issues, setIssues] = useState({ created: [], assigned: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchProfileData();
  }, []);

  async function fetchProfileData() {
    try {
      const { data } = await api.get("/issues");

      const createdIssues = data.filter(
        (issue) => issue.reporter?._id === user.id
      );

      const assignedIssues = data.filter(
        (issue) => issue.assignee?._id === user.id
      );

      setIssues({
        created: createdIssues,
        assigned: assignedIssues,
      });

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fade-in container mx-auto px-4 py-6">

      {/* Profile Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white capitalize">
          {user?.name}
        </h2>

        <p className="text-gray-600 dark:text-gray-300 mt-1">{user?.email}</p>

        <p className="mt-4 inline-block px-3 py-1 rounded-full text-xs bg-blue-100 
          text-blue-700 dark:bg-blue-900 dark:text-blue-200">
          {user?.role}
        </p>
      </div>


      {/* Created Issues Section */}
      <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
        My Issues
      </h3>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
        {loading ? (
          Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : issues.created.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No created issues found.</p>
        ) : (
          issues.created.map((issue) => (
            <IssueCard key={issue._id} issue={issue} />
          ))
        )}
      </div>


      {/* Assigned Issues Section */}
      <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
        Issues Assigned to Me
      </h3>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
        {loading ? (
          Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : issues.assigned.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No assigned issues found.</p>
        ) : (
          issues.assigned.map((issue) => (
            <IssueCard key={issue._id} issue={issue} />
          ))
        )}
      </div>
    </div>
  );
}
