import React, { useState } from "react";
import api from "../api/axios";
import dayjs from "dayjs";

export default function CommentSection({ issueId, comments = [], reload }) {
  const [content, setContent] = useState("");
  const user = JSON.parse(localStorage.getItem("user"));

  async function submit(e) {
    e.preventDefault();
    if (!content.trim()) return;
    await api.post(`/issues/${issueId}/comments`, { content });
    setContent("");
    reload();
  }

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold dark:text-white mb-3">Comments</h3>

      {comments.length === 0 && (
        <p className="text-gray-500 dark:text-gray-400">
          No comments yet. Be the first!
        </p>
      )}

      {comments.map((c) => (
        <div 
          key={c._id} 
          className="p-3 rounded-lg bg-gray-100 dark:bg-gray-900 border dark:border-gray-700 mt-2"
        >
          <p className="text-sm font-semibold text-gray-800 dark:text-white">
            {c.author.name} ({c.author.role})
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-300">{c.content}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {dayjs(c.createdAt).fromNow()}
          </p>
        </div>
      ))}

      <form onSubmit={submit} className="flex gap-2 mt-4">
        <input
          type="text"
          placeholder="Add a comment..."
          className="flex-1 p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-200"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button className="bg-blue-600 text-white px-3 rounded-lg hover:bg-blue-700">
          Post
        </button>
      </form>
    </div>
  );
}
