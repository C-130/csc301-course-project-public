import { useState } from "react";
import { useRouter } from "next/navigation";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import ImageResize from "tiptap-extension-resize-image";
import TextAlign from "@tiptap/extension-text-align";
import { TableKit } from "@tiptap/extension-table";
import { Link as TipTapLink } from "@tiptap/extension-link";
import Collaboration from "@tiptap/extension-collaboration";
import * as Y from "yjs";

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
      const createReportResponse = await fetch("/api/manage_reports/create_report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
        credentials: "include",
      });
      if (!createReportResponse.ok) {
        const errorMsg = await createReportResponse.json().then(body => body.error);
        alert(errorMsg)
      }
      else {
        const id = await createReportResponse.json().then(body => body.id);
        const version = 0;
        const ydoc = new Y.Doc();
        // const editor = new Editor({
        //   extensions: [
        //     StarterKit,
        //     Underline,
        //     ImageResize,
        //     TextAlign.configure({
        //       types: ['heading', 'paragraph'],
        //     }),
        //     TableKit,
        //     TipTapLink.configure({
        //       openOnClick: false,
        //     }),
        //     Collaboration.configure({ document: ydoc })
        //   ],
        // });
        // editor.commands.setContent(editor.schema.nodeFromJSON({type: "doc", content: []}));
        const emptyInitialContent = Y.encodeStateAsUpdate(ydoc);
        const contentInitResponse = await fetch(`/api/manage_reports/save_report?id=${encodeURIComponent(id)}&version=${encodeURIComponent(version)}`, {
          method: "POST",
          headers: { "Content-Type": "application/octet-stream" },
          body: emptyInitialContent, 
          credentials: "include",
        });
        if (!contentInitResponse.ok) {
          const errorMsg = await contentInitResponse.json().then(body => body.error);
          alert(errorMsg);
        }
        else {
          router.push(`/collaborative_editor?id=${encodeURIComponent(id)}`);
        }
      }
    } catch (err) {
      setError("Failed to create report.");
    } finally {
      setIsOpen(false);
      setRefreshReports(x => x + 1);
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
