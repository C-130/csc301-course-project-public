"use client";
import Image from "next/image";
import { useRef, useState, useEffect } from "react";
import exportPdf from '../../../public/export_pdf_symbol.svg';
import exportDocx from '../../../public/export_docx_symbol.svg';
import exportFullEllipse from '../../../public/export_full_ellipse.svg';
import exportHalfEllipse from '../../../public/export_half_ellipse.svg';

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

export default function EditorPage() {
  const editorRef = useRef(null);
  const [_, setRerender] = useState(false);
  const [activeFormats, setActiveFormats] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collaborator, setCollaborator] = useState("");
  const [role, setRole] = useState("Editor");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [exportPopupOpen, setExportPopupOpen] = useState(false);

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
      {/* Export Button */}
      <button
        className="absolute top-8 left-8 z-40 flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold px-5 py-2 rounded-lg shadow"
        onClick={() => setExportPopupOpen(true)}
        style={{ fontSize: '18px' }}
      >
        <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M12 16V4M12 16l-4-4m4 4l4-4" stroke="#388e3c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><rect x="4" y="16" width="16" height="4" rx="2" fill="#388e3c"/></svg>
        Export
      </button>
      {/* Export Popup Overlay */}
      {exportPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="relative bg-white rounded-2xl shadow-2xl p-10 w-[900px] max-w-full min-h-[500px] flex flex-col items-center overflow-hidden pointer-events-auto">
            {/* Background SVG ellipses */}
            <Image src={exportFullEllipse} alt="ellipse" width={70} height={70} className="absolute top-10 left-15 opacity-80 pointer-events-none" style={{zIndex:0}} />
            <Image src={exportHalfEllipse} alt="ellipse" width={70} height={70} className="absolute top-0 left-150 opacity-70 pointer-events-none" style={{zIndex:0}} />
            {/* Top right close button */}
            <button
              className="absolute top-6 right-6 p-2 hover:bg-gray-200 rounded-full z-10"
              onClick={() => setExportPopupOpen(false)}
            >
              <Image src="/editor_close.svg" alt="Close" width={28} height={28} />
            </button>
            {/* Title and subtitle */}
            <h1 className="text-5xl font-bold text-gray-800 mb-2 mt-6" style={{fontFamily:'Inter, Arial, Helvetica, sans-serif'}}>Export/Save</h1>
            <div className="w-full border-b-5 my-4" style={{borderBottomColor: '#43A046', borderBottomWidth: '3px', borderStyle: 'solid'}}></div>
            <p className="text-lg text-gray-500 mb-10">Export/save your hard work in any of the following formats!</p>
            {/* Export options */}
            <div className="flex gap-8 w-full justify-center z-10">
              {/* PDF */}
              <div className="flex flex-col items-center bg-white rounded-xl shadow-md p-8 w-72 hover:shadow-lg transition cursor-pointer">
                <Image src={exportPdf} alt="PDF" width={60} height={60} className="mb-4" />
                <span className="text-2xl font-bold text-gray-800 mb-2">PDF</span>
                <span className="text-gray-400 text-base">Download as PDF file</span>
              </div>
              {/* DOCX */}
              <div className="flex flex-col items-center bg-white rounded-xl shadow-md p-8 w-72 hover:shadow-lg transition cursor-pointer">
                <Image src={exportDocx} alt="DOCX" width={60} height={60} className="mb-4" />
                <span className="text-2xl font-bold text-gray-800 mb-2">DOCX</span>
                <span className="text-gray-400 text-base">Download as Word file</span>
              </div>
              {/* Other */}
              <div className="flex flex-col items-center bg-white rounded-xl shadow-md p-8 w-72 hover:shadow-lg transition cursor-pointer">
                <svg width="60" height="60" fill="none" viewBox="0 0 24 24" className="mb-4"><path d="M12 16V4M12 16l-4-4m4 4l4-4" stroke="#388e3c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><rect x="4" y="16" width="16" height="4" rx="2" fill="#c8e6c9"/></svg>
                <span className="text-2xl font-bold text-gray-800 mb-2">Other</span>
                <span className="text-gray-400 text-base">More formats coming soon</span>
              </div>
            </div>
          </div>
        </div>
      )}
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
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            className="flex-1 outline-none text-gray-800 text-base"
            style={{ minHeight: "100%" }}
            spellCheck={true}
          >
            <h1>Heading1</h1>
            <h2>Heading2</h2>
            <h3>Heading3</h3>
            <h1>Heading1</h1>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quis lobortis nisl cursus bibendum sit nulla accumsan sodales ornare. At urna viverra non suspendisse neque, lorem. Pretium condimentum pellentesque gravida id etiam sit sed arcu euismod. Rhoncus proin orci duis scelerisque molestie cursus tincidunt aliquam.</p>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quis lobortis nisl cursus bibendum sit nulla accumsan sodales ornare. At urna viverra non suspendisse neque, lorem. Pretium condimentum pellentesque gravida id etiam sit sed arcu euismod. Rhoncus proin orci duis scelerisque molestie cursus tincidunt aliquam.</p>
          </div>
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
            Share &quot;Test Report&quot;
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