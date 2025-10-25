import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { FaArrowLeft } from "react-icons/fa";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

export default function IssueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(null);
  const [comment, setComment] = useState("");
  const [allUsers, setAllUsers] = useState([]);

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const user = JSON.parse(localStorage.getItem("user"));

  const priorityColors = {
    Low: "bg-green-600",
    Medium: "bg-yellow-600",
    High: "bg-red-600",
  };

  const statusColors = {
    Open: "bg-blue-600",
    "In-Progress": "bg-purple-600",
    Resolved: "bg-green-700",
  };

  useEffect(() => {
    fetchIssue();
    if (user.role === "Admin") fetchUsers();
  }, [id]);

  async function fetchIssue() {
    try {
      const { data } = await api.get(`/issues/${id}`);
      setIssue(data);
    } catch (err) {
      console.error(err);
    }
  }

  // ✅ Fix: Prefill edit fields when issue loads
  useEffect(() => {
    if (issue) {
      setEditTitle(issue.title);
      setEditDescription(issue.description);
    }
  }, [issue]);

  async function fetchUsers() {
    try {
      const { data } = await api.get("/users");
      const assignable = data.filter((u) => u.role !== "Admin");
      setAllUsers(assignable);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleStatusChange(status) {
    try {
      const { data } = await api.put(`/issues/${id}/status`, { status });
      setIssue(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAssign(e) {
    const assignee = e.target.value || null;
    try {
      const { data } = await api.put(`/issues/${id}/assign`, { assignee });
      setIssue(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function saveEdit() {
    try {
      const { data } = await api.put(`/issues/${id}`, {
        title: editTitle,
        description: editDescription,
      });
      setIssue(data);
      setIsEditing(false);
    } catch {
      alert("Update failed!");
    }
  }

  async function deleteIssue() {
    if (!window.confirm("Are you sure you want to delete this issue?")) return;
    try {
      await api.delete(`/issues/${id}`);
      alert("Issue deleted!");
      navigate("/");
    } catch (err) {
      alert("Delete failed!");
    }
  }

  async function postComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      const { data } = await api.post(`/issues/${id}/comments`, {
        content: comment,
      });
      setIssue((prev) => ({
        ...prev,
        comments: [...(prev.comments || []), data],
      }));
      setComment("");
    } catch (err) {
      console.error(err);
    }
  }

  if (!issue)
    return (
      <div className="text-center mt-20 text-gray-500 dark:text-gray-400">
        Loading...
      </div>
    );

  return (
    <div className="fade-in max-w-3xl mx-auto p-4">
      {/* Back */}
<button
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-2 px-3 py-2 text-sm rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
      >
        <FaArrowLeft /> Back
      </button>

      {/* Issue Card */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 space-y-3">
        
        {/* Title */}
        {isEditing ? (
          <input
            className="w-full p-3 text-xl font-semibold rounded-lg bg-gray-100 dark:bg-gray-700 border dark:border-gray-600 text-gray-900 dark:text-white"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />
        ) : (
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            {issue.title}
          </h2>
        )}

        {/* Description */}
        {isEditing ? (
          <textarea
            className="w-full p-3 h-32 rounded-lg bg-gray-100 dark:bg-gray-700 border dark:border-gray-600 text-gray-900 dark:text-white"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
          />
        ) : (
          <p className="text-gray-800 dark:text-gray-300 text-md">
            {issue.description}
          </p>
        )}

        <p className="text-sm text-gray-500 dark:text-gray-400">
          Created {dayjs(issue.createdAt).fromNow()}
        </p>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 text-white text-xs mt-2">
          <span
            className={`px-3 py-1 rounded-full ${statusColors[issue.status]}`}
          >
            {issue.status}
          </span>
          <span
            className={`px-3 py-1 rounded-full ${priorityColors[issue.priority]}`}
          >
            {issue.priority}
          </span>
          <span className="px-3 py-1 rounded-full bg-gray-600">
            Reporter: {issue.reporter?.name}
          </span>
          <span className="px-3 py-1 rounded-full bg-green-600">
            Assigned:{" "}
            {issue.assignee
              ? `${issue.assignee.name} (${issue.assignee.role})`
              : "Unassigned"}
          </span>
        </div>

        {/* Status Change */}
        {(user.role === "Developer" || user.role === "Admin") && (
          <div className="mt-3">
            <label className="text-sm dark:text-gray-300">Status: </label>
            <select
              className="p-2 rounded bg-gray-100 dark:bg-gray-700"
              value={issue.status}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              <option>Open</option>
              <option>In-Progress</option>
              <option>Resolved</option>
            </select>
          </div>
        )}

        {/* Assign */}
        {user.role === "Admin" && (
          <div>
            <label className="text-sm dark:text-gray-300">
              Assign To:{" "}
            </label>
            <select
              className="p-2 rounded bg-gray-100 dark:bg-gray-700"
              value={issue.assignee?._id || ""}
              onChange={handleAssign}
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

        {/* Edit Buttons */}
        {(user.role === "Admin" ||
          issue.reporter?._id === user.id) && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-1 bg-yellow-500 rounded text-white hover:bg-yellow-600"
              >
                Edit
              </button>
            )}

            {isEditing && (
              <>
                <button
                  onClick={saveEdit}
                  className="px-4 py-1 bg-green-600 rounded text-white hover:bg-green-700"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-1 bg-gray-500 rounded text-white hover:bg-gray-600"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        )}

        {/* Delete */}
        {user.role === "Admin" && (
          <button
            onClick={deleteIssue}
            className="px-4 py-2 bg-red-600 rounded text-white hover:bg-red-700"
          >
            Delete Issue
          </button>
        )}
      </div>

      {/* Comments */}
      <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border dark:border-gray-700">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-lg">
          Comments
        </h3>

        {(issue.comments || []).length === 0 && (
          <p className="text-gray-500 dark:text-gray-400 mb-2">
            No comments yet.
          </p>
        )}

        {(issue.comments || []).map((c) => (
          <div
            key={c._id}
            className="p-3 mb-2 rounded bg-gray-100 dark:bg-gray-700"
          >
            <p className="text-gray-900 dark:text-white">{c.content}</p>
            <small className="text-gray-500 dark:text-gray-300">
              {c.author?.name} ({c.author?.role}) •{" "}
              {dayjs(c.createdAt).fromNow()}
            </small>
          </div>
        ))}

        {(user.role !== "User" ||
          issue.reporter?._id === user.id) && (
          <form onSubmit={postComment} className="mt-4 flex gap-2">
            <input
              className="flex-1 p-2 rounded-lg bg-gray-100 dark:bg-gray-900 border dark:border-gray-700 text-gray-900 dark:text-gray-200"
              placeholder="Add a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button className="px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
