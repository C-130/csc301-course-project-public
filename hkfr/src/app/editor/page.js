"use client";
import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import ExportPopup from '../ui/ExportPopup';

const toolbarIcons = [
  { icon: "editor_undo.svg", command: "undo" },
  { icon: "editor_redo.svg", command: "redo" },
  { icon: "editor_bold.svg", command: "bold" },
  { icon: "editor_italicize.svg", command: "italic" },
  { icon: "editor_underline.svg", command: "underline" },
  { icon: "editor_strikethrough.svg", command: "strikeThrough" },
  { icon: "editor_quotes.svg", command: "formatBlock", value: "blockquote" },
  { icon: "editor_bullet_points.svg", command: "insertUnorderedList" },
  { icon: "editor_numbered_list.svg", command: "insertOrderedList" },
  { icon: "editor_hyperlink.svg", command: "createLink" },
  { icon: "editor_import_image.svg", command: null }, // Not implemented
  { icon: "editor_revision_history.svg", command: null }, // Not implemented
  { icon: "editor_sharing.svg", command: null }, // Not implemented
  { icon: "editor_settings.svg", command: null }, // Not implemented
];

const activeStyleMap = {
  bold: "font-bold",
  italic: "italic",
  underline: "underline",
  strikeThrough: "line-through",
};

/**
 * Renders the main editor page for document creation and editing, featuring a rich text editor,
 * toolbar with formatting options, export and save functionality, auto-save, and a sidebar for sharing.
 * Handles document loading, saving, and unsaved changes warnings, and supports collaborative role assignment.
 */
export default function EditorPage() {
  const editorRef = useRef(null);
  const [_, setRerender] = useState(false);
  const [activeFormats, setActiveFormats] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collaborator, setCollaborator] = useState("");
  const [role, setRole] = useState("Editor");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [exportPopupOpen, setExportPopupOpen] = useState(false);
  const [currentDocument, setCurrentDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  const searchParams = useSearchParams();
  const filename = searchParams.get('filename');

  // Load document content when component mounts
  useEffect(() => {
    if (filename) {
      loadDocument(filename);
    }
  }, [filename]);

  // Auto-save functionality
  useEffect(() => {
    if (!hasUnsavedChanges || !currentDocument) return;

    const autoSaveTimer = setTimeout(() => {
      saveDocument();
    }, 3000); // Auto-save after 3 seconds of inactivity

    return () => clearTimeout(autoSaveTimer);
  }, [hasUnsavedChanges, currentDocument]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const loadDocument = async (docFilename) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/manage_files/get_document_content?filename=${encodeURIComponent(docFilename)}`, {
        method: "GET",
        credentials: "include"
      });

      if (!response.ok) {
        const errorMsg = await response.json().then(body => body.error);
        alert(`Error loading document: ${errorMsg}`);
        return;
      }

      const data = await response.json();
      setCurrentDocument({
        filename: data.filename,
        fileType: data.fileType,
        content: data.content
      });

      // Set the content in the editor
      if (editorRef.current) {
        editorRef.current.innerHTML = data.content;
      }
    } catch (error) {
      console.error("Error loading document:", error);
      alert("Failed to load document. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const saveDocument = async () => {
    if (!currentDocument || !editorRef.current) return;

    setIsSaving(true);
    try {
      const content = editorRef.current.innerHTML;
      
      const response = await fetch("/api/manage_files/save_document", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          filename: currentDocument.filename,
          content: content
        })
      });

      if (!response.ok) {
        const errorMsg = await response.json().then(body => body.error);
        alert(`Error saving document: ${errorMsg}`);
        return;
      }

      setHasUnsavedChanges(false);
      console.log("Document saved successfully");
    } catch (error) {
      console.error("Error saving document:", error);
      alert("Failed to save document. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleContentChange = () => {
    if (currentDocument) {
      setHasUnsavedChanges(true);
    }
  };

  useEffect(() => {
    const handleSelectionChange = () => {
      if (!editorRef.current) return;
      const formats = {
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strikeThrough: document.queryCommandState("strikeThrough"),
      };
      setActiveFormats(formats);
      setRerender((r) => !r); // force re-render
    };
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => document.removeEventListener("selectionchange", handleSelectionChange);
  }, []);

  const handleToolbarClick = (item) => {
    if (item.icon === "editor_settings.svg") {
      setSidebarOpen((open) => !open);
      return;
    }
    if (!item.command) return;
    if (item.command === "createLink") {
      const url = prompt("Enter the URL:");
      if (url) document.execCommand("createLink", false, url);
      return;
    }
    if (item.command === "formatBlock" && item.value) {
      document.execCommand("formatBlock", false, item.value);
      return;
    }
    document.execCommand(item.command, false, item.value || null);
    setRerender((r) => !r);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-8 px-4 relative">
      {/* Header with document info and save button */}
      {/* <div className="absolute top-8 left-8 z-40 flex items-center gap-4"> */}
      <div className="flex items-center gap-4">
        {currentDocument && (
          <div className="flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">
            <span className="font-semibold">Editing:</span>
            <span>{currentDocument.filename}</span>
            {hasUnsavedChanges && <span className="text-orange-600">•</span>}
          </div>
        )}
        <button
          className="flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold px-5 py-2 rounded-lg shadow"
          onClick={() => setExportPopupOpen(true)}
          style={{ fontSize: '18px' }}
        >
          <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M12 16V4M12 16l-4-4m4 4l4-4" stroke="#388e3c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><rect x="4" y="16" width="16" height="4" rx="2" fill="#388e3c"/></svg>
          Export
        </button>
        {currentDocument && (
          <button
            className={`flex items-center gap-2 font-semibold px-5 py-2 rounded-lg shadow ${
              isSaving 
                ? 'bg-gray-100 text-gray-600' 
                : 'bg-blue-100 hover:bg-blue-200 text-blue-800'
            }`}
            onClick={saveDocument}
            disabled={isSaving}
            style={{ fontSize: '18px' }}
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600"></div>
                Saving...
              </>
            ) : (
              <>
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <polyline points="17,21 17,13 7,13 7,21" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <polyline points="7,3 7,8 15,8" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Save
              </>
            )}
          </button>
        )}
      </div>

      {/* Export Popup Overlay */}
      <ExportPopup open={exportPopupOpen} onClose={() => setExportPopupOpen(false)} />
      
      {/* Toolbar */}
      <div className="flex gap-4 mb-8 border-b pb-4 w-full max-w-3xl justify-center">
        {toolbarIcons.map((item) => (
          <button
            key={item.icon}
            type="button"
            onClick={() => handleToolbarClick(item)}
            className={`p-1 rounded hover:bg-gray-100 transition ${
              activeStyleMap[item.command] && activeFormats[item.command] ? "bg-gray-200" : ""
            }`}
            tabIndex={-1}
          >
            <Image
              src={`/${item.icon}`}
              alt={item.icon.replace("editor_", "").replace(".svg", "")}
              width={28}
              height={28}
            />
          </button>
        ))}
      </div>

      {/* Editor Content */}
      <div className="flex justify-center w-full">
        <div className="bg-white rounded-lg shadow-xl p-8 w-[816px] h-[1056px] flex flex-col border border-gray-200">
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading document...</p>
              </div>
            </div>
          ) : (
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              className="flex-1 outline-none text-gray-800 text-base"
              style={{ minHeight: "100%" }}
              spellCheck={true}
              onInput={handleContentChange}
            >
              {!currentDocument && (
                <>
                  <h1>Heading1</h1>
                  <h2>Heading2</h2>
                  <h3>Heading3</h3>
                  <h1>Heading1</h1>
                  <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quis lobortis nisl cursus bibendum sit nulla accumsan sodales ornare. At urna viverra non suspendisse neque, lorem. Pretium condimentum pellentesque gravida id etiam sit sed arcu euismod. Rhoncus proin orci duis scelerisque molestie cursus tincidunt aliquam.</p>
                  <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quis lobortis nisl cursus bibendum sit nulla accumsan sodales ornare. At urna viverra non suspendisse neque, lorem. Pretium condimentum pellentesque gravida id etiam sit sed arcu euismod. Rhoncus proin orci duis scelerisque molestie cursus tincidunt aliquam.</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Overlay */}
      <div className="fixed inset-0 pointer-events-none flex justify-end z-50">
        <div 
          className={`w-[500px] h-full bg-[#f6f6fa] shadow-lg p-8 flex flex-col relative pointer-events-auto transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Close Icon */}
          <button
            className="absolute top-6 right-6 p-2 hover:bg-gray-200 rounded-full"
            onClick={() => setSidebarOpen(false)}
          >
            <Image src="/editor_close.svg" alt="Close" width={24} height={24} />
          </button>
          {/* Title */}
          <h2
            className="mb-6 mt-2 text-gray-800 font-semibold"
            style={{ fontFamily: 'Inter, Arial, Helvetica, sans-serif', fontSize: '32px' }}
          >
            Share &quot;{currentDocument?.filename || 'Test Report'}&quot;
          </h2>
          {/* Collaborator Input */}
          <input
            type="text"
            placeholder="Add collaborators by email, username, etc."
            className="w-full rounded-lg bg-white border border-gray-200 px-4 py-3 mb-4 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-200"
            value={collaborator}
            onChange={e => setCollaborator(e.target.value)}
          />
          {/* Role Dropdown */}
          <div className="relative mb-8">
            <button
              className="w-full flex items-center rounded-lg bg-white border border-gray-200 px-6 py-5 text-gray-700 focus:outline-none relative text-xl"
              onClick={() => setDropdownOpen(v => !v)}
              type="button"
            >
              <span className="absolute left-6 top-1/2 -translate-y-1/2"><Image src="/editor_sidebar_dropdown.svg" alt="Dropdown" width={28} height={28} /></span>
              <span className="mx-auto absolute left-0 right-0 text-center pointer-events-none text-lg">{role}</span>
            </button>
            {dropdownOpen && (
              <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow z-10">
                {['Editor', 'Viewer', 'Commenter'].map(r => (
                  <div
                    key={r}
                    className={`px-4 py-2 cursor-pointer hover:bg-gray-100 ${role === r ? 'font-semibold text-green-700' : ''}`}
                    onClick={() => { setRole(r); setDropdownOpen(false); }}
                  >
                    {r}
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Done Button */}
          <button
            className="flex items-center justify-center gap-2 border border-gray-300 rounded-lg px-8 py-3 text-green-700 font-semibold text-lg hover:bg-green-50 transition mt-auto"
            onClick={() => setSidebarOpen(false)}
          >
            <Image src="/editor_sidebar_+.svg" alt="Done" width={40} height={40} />
            Done
          </button>
        </div>
      </div>
    </div>
  );
}