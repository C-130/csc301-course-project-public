"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BlankReportPopup({ reports, setRefreshReports }) {
  const [isOpen, setIsOpen] = useState(true);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    if (reports.some((r) => r.name === name.trim())) {
      setError("A report with this name already exists.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/manage_reports/create_report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), content: {type: 'doc', content: []} }),
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Server error");
      }
      const { id } = await res.json();
      setIsOpen(false);
      setRefreshReports(x => x + 1);
      router.push(`/collaborative_editor?id=${encodeURIComponent(id)}`);
    } catch (err) {
      setError("Failed to create report.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96">
        <h2 className="text-lg font-semibold mb-4">Create New Report</h2>
        <input
          type="text"
          className="w-full border rounded px-3 py-2 mb-2"
          placeholder="Report name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
        />
        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}

        <div className="flex justify-end gap-2">
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {isLoading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
