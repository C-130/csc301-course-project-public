// src/app/editor/page.js
"use client";

import Image from "next/image";
import { useRef, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ExportPopup from '../ui/ExportPopup';
import RoundTripDebugPanel from "./debug.js";
import { htmlToMarkdown, markdownToHtml } from "@/utils/converter";

const toolbarIcons = [
  { icon: "editor_undo.svg", command: "undo" },
  { icon: "editor_redo.svg", command: "redo" },
  { icon: "editor_bold.svg", command: "bold" },
  { icon: "editor_italicize.svg", command: "italic" },
  { icon: "editor_underline.svg", command: "underline" },
  { icon: "editor_strikethrough.svg", command: "strikeThrough" },
  { icon: "editor_h1.svg", feature: "fontSizePicker" },
  { icon: "editor_h2.svg", feature: "colorPicker" },
  { icon: "editor_h3.svg", feature: "tablePicker" },

  { icon: "editor_quotes.svg", command: "formatBlock", value: "blockquote" },
  { icon: "editor_bullet_points.svg", command: "insertUnorderedList" },
  { icon: "editor_numbered_list.svg", command: "insertOrderedList" },
  { icon: "editor_hyperlink.svg", command: "createLink" },
  { icon: "editor_import_image.svg", feature: "insertImage" },
  { icon: "editor_revision_history.svg", feature: "toggleHistory" },
  { icon: "editor_settings.svg", feature: "toggleShare" },
];

const activeStyleMap = {
  bold: "font-bold",
  italic: "italic",
  underline: "underline",
  strikeThrough: "line-through",
};

function EditorPageContent() {
  const editorRef = useRef(null);
  const wrapperRef = useRef(null);
  const fileInputRef = useRef(null);
  const savedRangeRef = useRef(null);

  const [_, setRerender] = useState(false);
  const [activeFormats, setActiveFormats] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [pointer, setPointer] = useState(-1);
  const [collaborator, setCollaborator] = useState("");
  const [role, setRole] = useState("Editor");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [exportPopupOpen, setExportPopupOpen] = useState(false);
  const [currentDocument, setCurrentDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  const searchParams = useSearchParams();
  const fileId = searchParams.get('fileId');

  // Load document content when component mounts
  useEffect(() => {
    if (fileId) {
      loadDocument(fileId);
    }
  }, [fileId]);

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

  const loadDocument = async (fileId) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/manage_files/get_document_content?fileId=${encodeURIComponent(fileId)}`, {
        method: "GET",
        credentials: "include"
      });

      if (!response.ok) {
        const errorMsg = await response.json().then(body => body.error);
        alert(`Error loading document: ${errorMsg}`);
        return;
      }

      

      const data = await response.json();
      const htmlContent = markdownToHtml(data.content);

      setCurrentDocument({
        id: fileId,
        filename: data.filename,
        fileType: data.fileType,
        content: htmlContent,
      });

      // Set the content in the editor
      if (editorRef.current) {
        editorRef.current.innerHTML = htmlContent;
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
      const markdownContent = htmlToMarkdown(content);
      
      const response = await fetch("/api/manage_files/save", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          documentId: fileId,
          content: markdownContent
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
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [color, setColor] = useState("#000000");

  const [showTableGrid, setShowTableGrid] = useState(false);
  const [tableSize, setTableSize] = useState({ rows: 0, cols: 0 });

  const [showFontSizeDropdown, setShowFontSizeDropdown] = useState(false);

  const [popupPos, setPopupPos] = useState({ x: 0, y: 0 });

  const [currentFontSize, setCurrentFontSize] = useState("3");

  const lastSnapshotWordCount = useRef(0);
  const lastSnapshotTime = useRef(Date.now());

  const [selectedImg, setSelectedImg] = useState(null);
  const resizeRef = useRef({
    active: false,
    corner: null,
    origW: 0,
    origH: 0,
    startX: 0,
    startY: 0,
  });

  useEffect(() => {
    const initial = editorRef.current?.innerHTML || "";
    setHistory([initial]);
    setPointer(0);

    const text = editorRef.current?.innerText || "";
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    lastSnapshotWordCount.current = words;
    lastSnapshotTime.current = Date.now();

    document.execCommand("enableObjectResizing", false, true);
    document.execCommand("enableInlineTableEditing", false, true);
  }, []);

  // update toolbar styles on selection
  const updateActiveFormats = () => {
    setActiveFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
    });
  };

  // throttle snapshots: every 20 words or 3 minutes, TODO: figure out better system
  const maybeRecordHistory = () => {
    const text = editorRef.current?.innerText || "";
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const now = Date.now();
    if (
      words - lastSnapshotWordCount.current >= 20 ||
      now - lastSnapshotTime.current >= 3 * 60 * 1000
    ) {
      const html = editorRef.current.innerHTML;
      setHistory((prev) => {
        if (prev[prev.length - 1] !== html) {
          lastSnapshotWordCount.current = words;
          lastSnapshotTime.current = now;
          setPointer(prev.length);
          return [...prev, html];
        }
        return prev;
      });
    }
  };

  // selection-change → toolbar highlight
  useEffect(() => {
    document.addEventListener("selectionchange", updateActiveFormats);
    return () =>
      document.removeEventListener("selectionchange", updateActiveFormats);
  }, []);

  // Esc to close popups / cancel resize
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setHistoryOpen(false);
        setSidebarOpen(false);
        setExportPopupOpen(false);
        setShowFontSizeDropdown(false);
        setShowTableGrid(false);
        setShowColorPicker(false);
        setColor(false);


        resizeRef.current.active = false;
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [historyOpen, sidebarOpen, exportPopupOpen]);


  const handleKeyDown = (e) => {

      // Exit blockquote on Enter
  if (e.key === "Enter") {
    const sel = window.getSelection();
    if (sel.rangeCount) {
      let node = sel.anchorNode;
      if (node.nodeType === Node.TEXT_NODE) {
        node = node.parentElement;
      }
      const bq = node.closest("blockquote");
      if (bq) {
        e.preventDefault();

        const p = document.createElement("p");
        p.innerHTML = "<br>";
        bq.parentNode.insertBefore(p, bq.nextSibling);

        const range = document.createRange();
        range.setStart(p, 0);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
        maybeRecordHistory();
        return;
      }
    }
  }
  // ——— Unwrap blockquote on Backspace at its start ———
 if (e.key === "Backspace") {
   const sel = window.getSelection();
   if (sel.rangeCount && sel.isCollapsed) {
     let node = sel.anchorNode;
     if (node.nodeType === Node.TEXT_NODE) node = node.parentElement;
     const bq = node.closest("blockquote");
     if (bq) {
       const offset = sel.anchorOffset;
       if (offset === 0) {
         e.preventDefault();
         const parent = bq.parentNode;
         const idx = Array.prototype.indexOf.call(parent.childNodes, bq);
         while (bq.firstChild) parent.insertBefore(bq.firstChild, bq);
         parent.removeChild(bq);
         const newRange = document.createRange();
         newRange.setStart(parent, idx);
         newRange.collapse(true);
         sel.removeAllRanges();
         sel.addRange(newRange);
         maybeRecordHistory();
         return;
       }
     }
   }
 }

    if (
      (e.key === "Backspace" || e.key === "Delete") &&
      selectedImg
    ) {
      e.preventDefault();
      selectedImg.remove();
      setSelectedImg(null);
      maybeRecordHistory();
    }
  };

  // toolbar commands
  const handleToolbarClick = (item,e) => {
    console.log("toolbar clicked:", item);
    if (
    item.feature === "colorPicker" ||
    item.feature === "tablePicker" ||
    item.feature === "fontSizePicker"
  ) { // popup position rect
    const rect = e.currentTarget.getBoundingClientRect();
    setPopupPos({ x: rect.left, y: rect.bottom });
  }
    if (item.feature === "insertImage") {
      fileInputRef.current?.click();
      return;
    }
    if (item.feature === "toggleHistory") {
      setHistoryOpen((o) => !o);
      return;
    }
    if (item.feature === "toggleShare") {
      setSidebarOpen((o) => !o);
      return;
    }
    if (item.feature === "colorPicker") {
  setShowColorPicker(v => !v);
  return;
}
if (item.feature === "tablePicker") {
  const sel = window.getSelection();
  if (sel.rangeCount) {
     savedRangeRef.current = sel.getRangeAt(0).cloneRange();
   }
  setShowTableGrid(v => !v);
  return;
}
if (item.feature === "fontSizePicker") {
  const size = document.queryCommandValue("fontSize") || "3";
   setCurrentFontSize(size);
   setShowFontSizeDropdown(v => !v);
  return;
}

    if (item.command) {
      // hyperlink
      if (item.command === "createLink") {
        const sel = window.getSelection();
        let text = sel && !sel.isCollapsed ? sel.toString() : null;
        if (!text) {
          text = prompt("Enter link text:");
          if (!text) return;
        }
        let url = prompt("Enter URL:");
        if (!url) return;
          // was using website link then url for some reason
          if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(url)) {url = "https://" + url;}

        document.execCommand(
          "insertHTML",
          false,
          `<a href="${url}" target="_blank" style="color:#0066cc;text-decoration:underline;" title="${url}">${text}</a>`
        );
      }

else if (item.command === "formatBlock" && item.value === "blockquote") {
  editorRef.current.focus();
  setTimeout(() => {
    document.execCommand("formatBlock", false, "<blockquote>");
    maybeRecordHistory();
  }, 0);

  return;
}

      // headings execCommand
      else if (
        item.command === "formatBlock" &&
        item.value
      ) {
        document.execCommand(
          "formatBlock",
          false,
          item.value
        );
      }
      else if (
        item.command === "insertUnorderedList" ||
        item.command === "insertOrderedList"
      ) {
        editorRef.current.focus();
        setTimeout(() => {
          document.execCommand(item.command, false, null);
          maybeRecordHistory();
        }, 0);
        return;
      }
      // default commands
      else {
        document.execCommand(item.command, false, null);
      }

      // refocus + snapshot
      editorRef.current?.focus();
      updateActiveFormats();
      maybeRecordHistory();
      setRerender((r) => !r);
    }
  };

  // insert image via file
  const onImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file?.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        document.execCommand(
          "insertImage",
          false,
          reader.result
        );
        editorRef.current?.focus();
        maybeRecordHistory();
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  // detect image selection
  const onEditorClick = (e) => {
    const node = e.target;
    if (node.tagName === "IMG") {
      setSelectedImg(node);
    } else {
      setSelectedImg(null);
    }
  };

  // begin image resize
  const onHandleMouseDown = (corner, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedImg) return;
    const rect =
      selectedImg.getBoundingClientRect();
    resizeRef.current = {
      active: true,
      corner,
      origW: rect.width,
      origH: rect.height,
      startX: e.clientX,
      startY: e.clientY,
    };
    document.addEventListener(
      "mousemove",
      onHandleMouseMove
    );
    document.addEventListener(
      "mouseup",
      onHandleMouseUp
    );
  };

  // perform resize
  const onHandleMouseMove = (e) => {
    const s = resizeRef.current;
    if (!s.active) return;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    let newW = s.origW;
    let newH = s.origH;
    if (s.corner === "se") {
      newW += dx;
      newH += dy;
    }
    if (s.corner === "sw") {
      newW -= dx;
      newH += dy;
    }
    if (s.corner === "ne") {
      newW += dx;
      newH -= dy;
    }
    if (s.corner === "nw") {
      newW -= dx;
      newH -= dy;
    }
    if (selectedImg && newW > 20 && newH > 20) {
      selectedImg.style.width = `${newW}px`;
      selectedImg.style.height = `${newH}px`;
      setRerender((r) => !r);
    }
  };

  // finish resize
  const onHandleMouseUp = () => {
    resizeRef.current.active = false;
    document.removeEventListener(
      "mousemove",
      onHandleMouseMove
    );
    document.removeEventListener(
      "mouseup",
      onHandleMouseUp
    );
    maybeRecordHistory();
  };

  // reposition handles on scroll
  useEffect(() => {
    const editorEl = editorRef.current;
    const onScroll = () =>
      setRerender((r) => !r);
    editorEl?.addEventListener("scroll", onScroll);
    window.addEventListener("scroll", onScroll);
    return () => {
      editorEl?.removeEventListener(
        "scroll",
        onScroll
      );
      window.removeEventListener(
        "scroll",
        onScroll
      );
    };
  }, []);

  // make <a> tags respond to Ctrl/Cmd+click
  useEffect(() => {
    const onLinkClick = (e) => {
      const a = e.target;
      if (a.tagName === "A") {
        if (e.ctrlKey || e.metaKey) {
          window.open(a.href, "_blank");
        }
        e.preventDefault();
      }
    };
    const el = editorRef.current;
    el?.addEventListener("click", onLinkClick);
    return () =>
      el?.removeEventListener("click", onLinkClick);
  }, []);

  // compute image-handle positions
  const getHandleStyle = (corner) => {
    if (!selectedImg || !wrapperRef.current)
      return { display: "none" };
    const wrapRect =
      wrapperRef.current.getBoundingClientRect();
    const imgRect =
      selectedImg.getBoundingClientRect();
    let x = 0,
      y = 0;
    if (corner === "nw") {
      x = imgRect.left;
      y = imgRect.top;
    }
    if (corner === "ne") {
      x = imgRect.left + imgRect.width;
      y = imgRect.top;
    }
    if (corner === "sw") {
      x = imgRect.left;
      y = imgRect.top + imgRect.height;
    }
    if (corner === "se") {
      x = imgRect.left + imgRect.width;
      y = imgRect.top + imgRect.height;
    }
    return {
      position: "absolute",
      width: "8px",
      height: "8px",
      background: "white",
      border: "1px solid gray",
      borderRadius: "50%",
      cursor:
        corner === "nw" || corner === "se"
          ? "nwse-resize"
          : "nesw-resize",
      top: `${y - wrapRect.top - 4}px`,
      left: `${x - wrapRect.left - 4}px`,
      zIndex: 10,
    };
  };

  // revert to history
  const revertTo = (i) => {
    const snap = history[i];
    if (snap !== undefined) {
      editorRef.current.innerHTML = snap;
      setPointer(i);
      setHistoryOpen(false);
      editorRef.current?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-8 px-4 relative">
      <button
        className="absolute top-8 left-8 flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold px-5 py-2 rounded-lg shadow"
        onClick={() =>
          setExportPopupOpen(true)
        }
      >
        Export
      </button>
      <RoundTripDebugPanel editorRef={editorRef} />
      <ExportPopup
        open={exportPopupOpen}
        onClose={() =>
          setExportPopupOpen(false)
        }
        documentId={fileId}
      />

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        className="hidden"
        onChange={onImageChange}
      />

      <div className="flex gap-4 mb-4 border-b pb-2 w-full max-w-3xl justify-center">
        {/* ——— COLOR PICKER ——— */}
        {showColorPicker && (
          <input
            type="color"
            value={color}
            onChange={e => {
              const c = e.target.value;
              setColor(c);
              document.execCommand("foreColor", false, c);
              editorRef.current?.focus();
              maybeRecordHistory();
            }}
            style={{
              position: "absolute",
              top:  `${popupPos.y}px`,
              left: `${popupPos.x}px`,
              zIndex: 20,
            }}
          />
        )}

        {/* ——— TABLE GRID PICKER ——— */}
        {showTableGrid && (
          <div
            className="absolute grid gap-1 p-2 bg-white border"
            style={{
              position: "absolute",
              top:  `${popupPos.y}px`,
              left: `${popupPos.x}px`,
              gridTemplateColumns: "repeat(5, 20px)",
              zIndex: 20,
            }}
          >
            {console.log("🔲 Table grid visible, tableSize:", tableSize)}
            {Array.from({ length: 25 }).map((_, idx) => {
              const row = Math.floor(idx / 5) + 1;
              const col = (idx % 5) + 1;
              const highlight = row <= tableSize.rows && col <= tableSize.cols;
              return (
                <div
                  key={idx}
                  onMouseEnter={() => setTableSize({ rows: row, cols: col })}
                   onMouseDown={e => {
                     e.preventDefault();               // keep focus in the editor
                     const { rows, cols } = tableSize;
                     const range = savedRangeRef.current;
                     if (!range) return;

                    // build actual <table> node
                    const table = document.createElement("table");
                    table.style.borderCollapse = "collapse";
                    for (let r = 0; r < rows; r++) {
                      const tr = document.createElement("tr");
                      for (let c = 0; c < cols; c++) {
                        const td = document.createElement("td");
                        td.appendChild(document.createElement("br"));
                        td.style.border = "1px solid #000";
                        td.style.padding = "4px";
                        tr.appendChild(td);
                      }
                      table.appendChild(tr);
                    }
                    range.deleteContents();
                    range.insertNode(table);
                    range.setStartAfter(table);
                    range.collapse(true);
                    const sel = window.getSelection();
                    sel.removeAllRanges();
                    sel.addRange(range);

                    editorRef.current?.focus();
                    maybeRecordHistory();
                    console.log("📝 editor HTML now:", editorRef.current.innerHTML);
                    setShowTableGrid(false);
                  }}
                  style={{
                    width:  "20px",
                    height: "20px",
                    backgroundColor: highlight ? "#ddd" : "#fff",
                    cursor: "pointer",
                  }}
                />
              );
            })}
          </div>
        )}

       {showFontSizeDropdown && (
        <select
          value={currentFontSize}
          onChange={e => {
            setCurrentFontSize(e.target.value);
            document.execCommand("fontSize", false, e.target.value);
            editorRef.current?.focus();
            maybeRecordHistory();
            setShowFontSizeDropdown(false);
          }}
          className="absolute rounded"
          style={{
            position: "absolute",
            top:    `${popupPos.y}px`,
            left:   `${popupPos.x}px`,
            zIndex: 20,
            backgroundColor: "#333",
            color:           "#fff",
            padding:         "4px",
            border:          "1px solid #555",
            minWidth:        "100px",
          }}
        >
          <option value="1">8 pt</option>
          <option value="2">10 pt</option>
          <option value="3">12 pt</option>
          <option value="4">14 pt</option>
          <option value="5">18 pt</option>
          <option value="6">24 pt</option>
          <option value="7">36 pt</option>
          <option value="8">48 pt</option>
          <option value="9">72 pt</option>
        </select>
      )}



        {toolbarIcons.map((item) => (
          <button
            key={item.icon}
            onMouseDown={(e) => {
              e.preventDefault();
              handleToolbarClick(item,e);
            }}
            className={`p-1 rounded transition hover:bg-gray-100 active:bg-gray-200 focus:outline-none ${
              activeStyleMap[item.command] &&
              activeFormats[item.command]
                ? "bg-gray-200"
                : ""
            }`}
            title={item.command || item.feature}
            tabIndex={-1}
          >
            <Image
              src={`/${item.icon}`}
              alt={item.icon}
              width={24}
              height={24}
            />
          </button>
        ))}
      </div>

      <div ref={wrapperRef} className="relative">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          spellCheck
          onKeyDown={handleKeyDown}
          onClick={onEditorClick}
          onInput={() => {
            updateActiveFormats();
            maybeRecordHistory();
            setRerender((r) => !r);
            handleContentChange();
          }}
          onKeyUp={updateActiveFormats}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f?.type.startsWith("image/")) {
              const reader = new FileReader();
              reader.onload = () => {
                document.execCommand(
                  "insertImage",
                  false,
                  reader.result
                );
                maybeRecordHistory();
              };
              reader.readAsDataURL(f);
            } else if (f?.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
              const reader = new FileReader();
              reader.onload = async () => {
                const form = new FormData();
                form.append("file", new Blob([reader.result], { type: f.type }), f.name);
                try {
                  const response = await fetch("/api/generate_data", {
                    method: "POST",
                    credentials: "include",
                    body: form,
                  });
                  if (!response.ok) {
                    const errorMsg = await response.json().then(body => body.error);
                    alert(`Error uploading Excel file: ${errorMsg}`);
                    return;
                  }
                  // just log to console for now
                  const data = await response.json();
                  console.log("Excel data:", data);
                } catch (error) {
                  console.error("Error uploading Excel file:", error);
                  alert("Failed to upload Excel file. Please try again.");
                }
              };
            }
          }}
          className="editor-content bg-white rounded-lg shadow-xl p-8 w-[816px] h-[1056px] flex flex-col border border-gray-200 overflow-auto text-gray-900 text-base outline-none"
        >
          <h1>Heading1</h1>
          <p>Start writing...</p>
        </div>
        {["nw", "ne", "sw", "se"].map((corner) => (
          <div
            key={corner}
            onMouseDown={(e) =>
              onHandleMouseDown(corner, e)
            }
            style={getHandleStyle(corner)}
          />
        ))}
      </div>

      {historyOpen && (
        <aside className="fixed right-0 top-0 h-full w-64 bg-gray-50 border-l shadow-lg z-50 flex flex-col font-sans text-base">
          <header className="flex items-center justify-between p-4 border-b bg-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">
              History
            </h2>
            <button
              onClick={() => setHistoryOpen(false)}
              className="text-gray-700 hover:text-gray-900"
              aria-label="Close history"
            >
              ×
            </button>
          </header>
          <div className="overflow-auto flex-1 p-2 bg-white">
            {history.map((_, i) => (
              <button
                key={i}
                className={`block w-full text-left px-3 py-1 mb-1 rounded hover:bg-gray-100 ${
                  pointer === i
                    ? "bg-gray-200 font-semibold text-gray-900"
                    : "text-gray-800"
                }`}
                onClick={() => revertTo(i)}
              >
                Version {i + 1}
              </button>
            ))}
          </div>
        </aside>
      )}

      {sidebarOpen && (
        <div className="fixed inset-0 flex justify-end z-40">
          <div className="w-80 h-full bg-gray-50 shadow-lg p-6 font-sans text-base">
            <button
              onClick={() => setSidebarOpen(false)}
              className="mb-4 text-xl text-gray-700 hover:text-gray-900"
              aria-label="Close share"
            >
              ×
            </button>
            <h2 className="text-xl font-semibold mb-2 text-gray-900">
              Share
            </h2>
            <input
              type="text"
              placeholder="Collaborator email"
              className="w-full border p-2 rounded mb-4 text-gray-900"
              value={collaborator}
              onChange={(e) =>
                setCollaborator(e.target.value)
              }
            />
            <div className="relative mb-4">
              <button
                className="w-full text-left border p-2 rounded text-gray-900"
                onClick={() =>
                  setDropdownOpen((v) => !v)
                }
              >
                {role}
              </button>
              {dropdownOpen && (
                <div className="absolute bg-white border mt-1 w-full shadow">
                  {[
                    "Editor",
                    "Viewer",
                    "Commenter",
                  ].map((r) => (
                    <div
                      key={r}
                      className="px-3 py-1 hover:bg-gray-100 cursor-pointer text-gray-900"
                      onClick={() => {
                        setRole(r);
                        setDropdownOpen(false);
                      }}
                    >
                      {r}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              className="bg-green-100 px-4 py-2 rounded hover:bg-green-200 text-gray-900"
              onClick={() => setSidebarOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-lg text-gray-600">Loading editor...</div>
    </div>}>
      <EditorPageContent />
    </Suspense>
  );
}
