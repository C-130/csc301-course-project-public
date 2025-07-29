// components/RoundTripDebugPanel.jsx
"use client";

import { useState } from "react";
import { htmlToMarkdown, markdownToHtml } from "../../utils/converter";

export default function RoundTripDebugPanel({ editorRef }) {
  const [open, setOpen] = useState(false);
  const [rawHtml, setRawHtml] = useState("");
  const [markdown, setMarkdown] = useState("");
  const [roundHtml, setRoundHtml] = useState("");

  const handleOpen = () => {
    const current = editorRef.current?.innerHTML || "";
    const md = htmlToMarkdown(current);
    const back = markdownToHtml(md);

    setRawHtml(current);
    setMarkdown(md);
    setRoundHtml(back);
    setOpen(true);
  };
  const openInNewTab = () => {
  const win = window.open();
  if (!win) return;

  const previewHTML = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Editor Preview</title>
        <!-- need to link to stylesheet somehow -->
        <link rel="stylesheet" href="/styles/editor.css" />

        <!-- dummy style for now--!>
        <style>
          body { font-family: sans-serif; padding: 1rem; }
          blockquote {
            border-left: 4px solid #ddd;
            margin: 1rem 0;
            padding-left: 1rem;
            color: #555;
          }
        </style>
      </head>
      <body>
        ${roundHtml}
      </body>
    </html>
  `;

  win.document.open();
  win.document.write(previewHTML);
  win.document.close();
  };

  return (
    <>
      <button
        className="absolute top-8 left-40 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 px-4 py-2 rounded-lg shadow"
        onClick={handleOpen}
      >
        Debug RT
      </button>

      {open && (
        <aside className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white text-gray-900 p-6 rounded-lg w-full max-w-3xl space-y-4">
            <h2 className="text-xl font-bold text-gray-900">Round‑Trip Debug</h2>

            <div>
              <label className="block font-semibold mb-1 text-gray-900">Raw HTML:</label>
              <textarea
                readOnly
                className="w-full h-24 p-2 border rounded text-gray-900 bg-gray-50"
                value={rawHtml}
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-gray-900">Markdown:</label>
              <textarea
                readOnly
                className="w-full h-24 p-2 border rounded text-gray-900 bg-gray-50"
                value={markdown}
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-gray-900">Round‑tripped HTML:</label>
              <textarea
                readOnly
                className="w-full h-24 p-2 border rounded text-gray-900 bg-gray-50"
                value={roundHtml}
              />
            </div>

             <div className="flex gap-4">
              <button
                className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-4 py-2 rounded"
                onClick={openInNewTab}
              >
                Open in new tab
              </button>
              <button
                className="ml-auto bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
