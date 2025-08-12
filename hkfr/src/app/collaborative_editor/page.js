"use client";
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import TextAlign from '@tiptap/extension-text-align';
import { TableKit } from '@tiptap/extension-table';
import {Image as TipTapImage} from '@tiptap/extension-image';
import ImageResize from 'tiptap-extension-resize-image';
import Underline from '@tiptap/extension-underline';
import { Link as TipTapLink } from "@tiptap/extension-link";
import * as Y from 'yjs';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';
import { WebsocketProvider } from '@/utils/y-websocket';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import ExportPopup from '../ui/ExportPopup';
import CollaboratorPopup from '../ui/CollaboratorPopup';
import { cmdSave, cmdSaveAndVerify, cmdRemoveCollaborator } from '@/websocket_server/constants';

export default function CollaborativeEditor(){
    const messageCmd = 100;
    const messageResponse = 120;
    const messageAlert = 150;
    const sendMessage = (connection, messageType, content) => {
        const msgEncoder = encoding.createEncoder();
        encoding.writeVarUint(msgEncoder, messageType);
        const msgPayload = JSON.stringify(content);
        encoding.writeVarString(msgEncoder, msgPayload);
        connection.send(encoding.toUint8Array(msgEncoder));
    }
    const toolbarIcons = [
        { icon: "editor_undo.svg", command: "undo" },
        { icon: "editor_redo.svg", command: "redo" },
        { icon: "editor_bold.svg", command: "bold" },
        { icon: "editor_italicize.svg", command: "italic" },
        { icon: "editor_underline.svg", command: "underline" },
        { icon: "editor_strikethrough.svg", command: "strikeThrough" },
        { icon: "editor_quotes.svg", command: "blockquote"},
        { icon: "editor_bullet_points.svg", command: "insertUnorderedList" },
        { icon: "editor_numbered_list.svg", command: "insertOrderedList" },
        { icon: "editor_hyperlink.svg", command: "createLink" },
        { icon: "editor_import_image.svg", command: "importImage" },
        { icon: "editor_revision_history.svg", command: null }, // Not implemented
        { icon: "editor_sharing.svg", command: "collaborator" },
        { icon: "editor_settings.svg", command: "showSidebar" },
    ];

    const newToolbarIcons = [
        { icon: "editor_left_align.svg", command: "leftAlign" },
        { icon: "editor_right_align.svg", command: "rightAlign" },
        { icon: "editor_center_align.svg", command: "centerAlign" },
        { icon: "editor_insert_table.svg", command: "insertTable" },
        { icon: "editor_add_row.svg", command: "addRow" },
        { icon: "editor_add_column.svg", command: "addColumn" },
        { icon: "editor_delete_row.svg", command: "deleteRow" },
        { icon: "editor_delete_column.svg", command: "deleteColumn" },
        { icon: "editor_merge_cells.svg", command: "mergeCells" }
    ]

    const ydocRef = useRef();
    const providerRef = useRef();
    const imageUrlRef = useRef('');
    const [imageId, setImageId] = useState('');
    const [version, setVersion] = useState(-1);
    const [canEdit, setCanEdit] = useState(false);
    const [isReportOwner, setIsReportOwner] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showLinkPopup, setShowLinkPopup] = useState(false);
    const [reportName, setReportName] = useState('Untitled');
    const [linkURL, setLinkURL] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [exportPopupOpen, setExportPopupOpen] = useState(false);
    const [collaboratorPopupOpen, setCollaboratorPopupOpen] = useState(false);
    const [imagePopupOpen, setImagePopupOpen] = useState(false);
    const [existingImages, setExistingImages] = useState([]);
    const [owner, setOwner] = useState('');
    const [editors, setEditors] = useState([]);
    const [viewers, setViewers] = useState([]);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [refreshCollaborators, setRefreshCollaborators] = useState(0);
    const [savingAndVerifying, setSavingAndVerifying] = useState(false);
    const searchParams = useSearchParams();
    const docId = searchParams.get("id");

    const messageListener = (event) => {
        const data = event.data;
        const msg = new Uint8Array(data);
        const msgDecoder = decoding.createDecoder(msg);
        const messageType = decoding.readVarUint(msgDecoder);
        switch (messageType) {
            case messageResponse: {
                const jsonString = decoding.readVarString(msgDecoder);
                const responseContent = JSON.parse(jsonString);
                if (!responseContent.successful) {
                    alert(responseContent.message);
                }
                if (responseContent.cmd === cmdSave) {
                    setIsSaving(false);
                }
                else if (responseContent.cmd == cmdSaveAndVerify) {
                    setSavingAndVerifying(false);
                }
                break;
            }
            case messageAlert: {
                const jsonString = decoding.readVarString(msgDecoder);
                const alertContent = JSON.parse(jsonString);
                alert(alertContent.message);
                break;
            }
        }
    }

    const fetchExistingImages = async () => {
        try {
            const response = await fetch(`/api/manage_files/get_documents?type=${encodeURIComponent("image")}`, {
                credentials: "include",
            });
            if (!response.ok) {
                setError(`Error getting existing image resources. Status: ${response.status}`);
            } else {
                const images = await response.json().then(body => body.documents);
                setExistingImages(images);
            }
        } catch (err) {
            setError(err.message);
        }
    }

    if (!ydocRef.current) {
        ydocRef.current = new Y.Doc();
    }

    useEffect(() => {
        const provider = new WebsocketProvider(process.env.NEXT_PUBLIC_WS_URL, docId, ydocRef.current);
        provider.on('status', ({ status }) => {
            if (status === 'disconnected') {
                setError('Access Denied.');
            }
        });
        provider.ws.addEventListener("message", messageListener);
        providerRef.current = provider;
        return () => {
            providerRef.current.destroy();
        }
    }, []);

    useEffect(() => {
        async function fetchReportInfo() {
            try {
                const response = await fetch(`/api/manage_reports/get_report_info?id=${encodeURIComponent(docId)}`, {
                    credentials: "include",
                });
                if (!response.ok) {
                    setError(`Error getting report. Status: ${response.status}`);
                } else {
                    const reportInfo = await response.json();
                    setCanEdit(reportInfo.canEdit);
                    setReportName(reportInfo.name);
                    setIsReportOwner(reportInfo.isOwner);
                    setVersion(reportInfo.version);
                }
            } catch (err) {
                setError(err.message);
            }
        }
        fetchReportInfo();
        fetchExistingImages();
        setLoading(false);
    }, []);

    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TipTapImage,
            ImageResize,
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            TableKit.configure({
                table: { resizable: true},
            }),
            TipTapLink.configure({
                openOnClick: false,
            }),
            Collaboration.configure({ document: ydocRef.current })
        ],
        immediatelyRender: false,
        onUpdate: () => {
            setHasUnsavedChanges(true);
        },
    });

    useEffect(() => {
        if (editor) {
            editor.setEditable(canEdit);
        }
    }, [editor, canEdit]);

    const handleUploadImage = async () => {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.style.display = 'none';
        fileInput.onchange = async (evt) => {
            const file = evt.target.files[0];
            if (file) {
                if (file.size > 10 * 1024 * 1024) {
                    alert('Image too big. Max size: 10MB.');
                    return;
                }
                const formData = new FormData();
                formData.append('file', file);
                formData.append('usage', 'resource');

                try {
                    const response1 = await fetch('/api/manage_files/upload', {
                        method: 'POST',
                        body: formData,
                        credentials: 'include',
                    });

                    if (!response1.ok) {
                        const errorMsg = await response1.json().then(body => body.error);
                        alert(errorMsg);
                        return;
                    }
                    const fileId = await response1.json().then(body => body.id);
                    const response2 = await fetch(`/api/manage_files/update_dependence?report=${encodeURIComponent(docId)}&resource=${encodeURIComponent(fileId)}`, {
                        method: 'PATCH',
                        credentials: 'include',
                    });
                    if (!response2.ok) {
                        const errorMsg = await response2.json().then(body => body.error);
                        alert(errorMsg);
                        return;
                    }
                    imageUrlRef.current = `/api/manage_files/get_document?report=${encodeURIComponent(docId)}&resource=${encodeURIComponent(fileId)}`;
                    const indicator = editor.chain().focus().setImage({ src: imageUrlRef.current }).run();
                } catch (error) {
                    alert(error.stack);
                } finally {
                    await fetchExistingImages();
                    setImagePopupOpen(false);
                }
            }
            document.body.removeChild(fileInput);
        };
        fileInput.oncancel = () => {
            document.body.removeChild(fileInput);
        };
        document.body.appendChild(fileInput);
        fileInput.click();
    };

    const handleSelectImage = async () => {
        try {
            if (imageId === '') {
                alert("Please select a file.");
            }
            imageUrlRef.current = `/api/manage_files/get_document?report=${encodeURIComponent(docId)}&resource=${encodeURIComponent(imageId)}`;
            const response = await fetch(`/api/manage_files/update_dependence?report=${encodeURIComponent(docId)}&resource=${encodeURIComponent(imageId)}`, {
                method: "PATCH",
                credentials: "include",
            });
            if (!response.ok) {
                const errorMsg = await response.json().then(body => body.error);
                alert(errorMsg);
                return;
            }
            const indicator = editor.chain().focus().setImage({ src: imageUrlRef.current }).run();
        } catch (err) {
            setError(err.message);
        } finally {
            setImageId('');
            setImagePopupOpen(false);
        }   
    }

    const saveChanges = () => {
        if (editor) {
            setIsSaving(true);
            sendMessage(providerRef.current.ws, messageCmd, { cmd: cmdSave, version: version });
        }
    };

    const saveAndVerify = () => {
        if (editor) {
            setSavingAndVerifying(true);
            sendMessage(providerRef.current.ws, messageCmd, { cmd: cmdSaveAndVerify, version: version });
        }
    }

    useEffect(() => {
        if (!hasUnsavedChanges || !canEdit) return;
        const autoSaveTimer = setTimeout(() => {
            saveChanges();
        }, 30000); // Auto-save after 30 seconds of inactivity
        return () => clearTimeout(autoSaveTimer);
    }, [hasUnsavedChanges, canEdit]);

    useEffect(() => {
        if (sidebarOpen) {
            fetch(`/api/manage_reports/get_collaborators?id=${encodeURIComponent(docId)}`, {
                credentials: 'include',
            })
            .then(res => res.json())
            .then(data => {
                setOwner(data.ownerEmail);
                setEditors(data.editorEmails);
                setViewers(data.viewerEmails);
            });
        }
    }, [refreshCollaborators, sidebarOpen]);

    const handleDeleteCollaborator = async (reportId, email) => {
        const response = await fetch('/api/manage_reports/delete_collaborator', {
            method: "PATCH", 
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: reportId, email: email}),
            credentials: "include",
        });
        if (!response.ok) {
            const errorMsg = await response.json().then(body => body.error);
            alert(errorMsg);
        }
        else {
            setRefreshCollaborators(x => x + 1);
        }
        sendMessage(providerRef.current.ws, messageCmd, {cmd: cmdRemoveCollaborator, email: email})
    }

    const execCmd = async (cmd) => {
        if (editor && canEdit) {
            switch (cmd) {
                case "undo":
                    editor.chain().focus().undo().run();
                    break;
                case "redo":
                    editor.chain().focus().redo().run();
                    break;
                case "bold":
                    editor.chain().focus().toggleBold().run();
                    break;
                case "italic":
                    editor.chain().focus().toggleItalic().run();
                    break;
                case "strikeThrough":
                    editor.chain().focus().toggleStrike().run();
                    break;
                case "blockquote":
                    editor.chain().focus().toggleBlockquote().run();
                    break;
                case "insertUnorderedList":
                    editor.chain().focus().toggleBulletList().run();
                    break;
                case "insertOrderedList":
                    editor.chain().focus().toggleOrderedList().run();
                    break;
                case "underline":
                    editor.chain().focus().toggleUnderline().run();
                    break;
                case "createLink":
                    setShowLinkPopup(true);
                    break;
                case "importImage":
                    setImagePopupOpen(true);
                    break;
                case "collaborator":
                    if (isReportOwner) {
                        setCollaboratorPopupOpen(true);
                    }
                    break;
                case "showSidebar":
                    setSidebarOpen(true);
                    break;
                case "leftAlign":
                    editor.chain().focus().setTextAlign("left").run();
                    break;
                case "rightAlign":
                    editor.chain().focus().setTextAlign("right").run();
                    break;
                case "centerAlign":
                    editor.chain().focus().setTextAlign("center").run();
                    break;
                case "insertTable":
                    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: false }).run();
                    break;
                case "addRow":
                    editor.chain().focus().addRowAfter().run();
                    break;
                case "addColumn":
                    editor.chain().focus().addColumnAfter().run();
                    break;
                case "deleteRow":
                    editor.chain().focus().deleteRow().run();
                    break;
                case "deleteColumn":
                    editor.chain().focus().deleteColumn().run();
                    break;
                case "mergeCells":
                    editor.chain().focus().mergeCells().run();
                    break;
            }
        }
    };

    if (error) {
        return (
            <div>
                Error occurred: {error}
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex flex-col items-center py-8 px-4 relative">
            {/* Export and Save */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">
                    <span className="font-semibold">Editing:</span>
                    <span>{reportName}</span>
                    {hasUnsavedChanges && <span className="text-orange-600">•</span>}
                </div>
                <button
                    className="flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold px-5 py-2 rounded-lg shadow"
                    onClick={() => setExportPopupOpen(true)}
                    style={{ fontSize: '18px' }}
                >
                    <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M12 16V4M12 16l-4-4m4 4l4-4" stroke="#388e3c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><rect x="4" y="16" width="16" height="4" rx="2" fill="#388e3c"/></svg>
                    Export
                </button>
                {canEdit && (
                    <button
                        className={`flex items-center gap-2 font-semibold px-5 py-2 rounded-lg shadow ${
                        isSaving 
                            ? 'bg-gray-100 text-gray-600' 
                            : 'bg-blue-100 hover:bg-blue-200 text-blue-800'
                        }`}
                        onClick={saveChanges}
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
                {isReportOwner && (
                        <button
                        className={`flex items-center gap-2 font-semibold px-5 py-2 rounded-lg shadow ${
                        savingAndVerifying 
                            ? 'bg-gray-100 text-gray-600' 
                            : 'bg-blue-100 hover:bg-blue-200 text-blue-800'
                        }`}
                        onClick={saveAndVerify}
                        disabled={isSaving}
                        style={{ fontSize: '18px' }}
                    >
                        {savingAndVerifying ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600"></div>
                            Saving and Verifying...
                        </>
                        ) : (
                        <>
                            <svg width="22" height="22" fill="none" viewBox="0 0 24 24">
                            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <polyline points="17,21 17,13 7,13 7,21" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <polyline points="7,3 7,8 15,8" stroke="#1e40af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Save and Update Version
                        </>
                        )}
                    </button>
                )}
            </div>
            {/* Export Popup Overlay */}
            <ExportPopup open={exportPopupOpen} onClose={() => setExportPopupOpen(false)} docId={docId} editor={editor} />
            {/* Popup for inserting image */}
            {imagePopupOpen && (
                <div className='fixed inset-0 flex items-center justify-center z-[5000] bg-black/30'>
                    <div className='bg-white p-6 rounded shadow-lg'>
                        <label className='block mb-2 text-sm font-medium text-gray-700'>Select Existing Images</label>
                        <select
                          className='w-full border p-2 rounded mb-4'
                          value={imageId}
                          onChange={(e) => setImageId(e.target.value)}
                        >
                            <option value={""}>Select one option</option>
                            {existingImages.map((item) => (
                                <option key={item.id} value={item.id} >
                                    {item.filename}
                                </option>
                            ))}
                        </select>
                        <button
                          className='px-4 py-2 w-full rounded bg-green-400 hover:bg-green-600 text-white'
                          onClick={handleUploadImage}
                        >
                            Upload New Image
                        </button>
                        <div className="flex justify-end gap-2">
                            <button
                              onClick={() => {
                                setImageId('');
                                setImagePopupOpen(false);
                              }}
                              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                              onClick={handleSelectImage}
                              className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
                            >
                                Insert Selected Image
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Popup for adding link */}
            {showLinkPopup && (
                <div className='fixed inset-0 flex items-center justify-center z-[9999] bg-black/30'>
                    <div className='bg-white p-6 rounded shadow-lg'>
                        <input 
                          type="text"
                          value={linkURL}
                          onChange={e => setLinkURL(e.target.value)}
                          placeholder='Enter URL'
                          className='border px-4 py-2 rounded w-72'
                        />
                        <div className='flex justify-end mt-4 gap-2'>
                            <button
                              onClick={() => {
                                editor.chain().focus().setLink({ href: linkURL }).run();
                                setShowLinkPopup(false);
                                setLinkURL('');
                              }}
                              className='bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600'
                            >
                                Set Link
                            </button>
                            <button
                              onClick={() => {
                                setShowLinkPopup(false);
                                setLinkURL('');
                              }}
                              className='bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300'
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Invite Collaborator Popup */}
            <CollaboratorPopup isOpen={collaboratorPopupOpen} onClose={() => setCollaboratorPopupOpen(false)} docId={docId} setRefreshCollaborators={setRefreshCollaborators}/>
            {/* Toolbar */}
            <div className="flex flex-col gap-4 mb-8 border-b pb-4 w-full max-w-3xl justify-center">
                <div className='flex gap-4 justify-center w-full'>
                    {toolbarIcons.map((item) => (
                        <button
                            key={item.icon}
                            type="button"
                            onClick={() => execCmd(item.command)}
                            className={'p-1 rounded hover:bg-gray-100 transition'}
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
                <div className='flex gap-4 justify-center w-full'>
                    {newToolbarIcons.map((item) => (
                        <button
                            key={item.icon}
                            type="button"
                            onClick={() => execCmd(item.command)}
                            className={'p-1 rounded hover:bg-gray-100 transition'}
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
            </div>
            {/* Editor Content */}
            <div className='flex justify-center w-full'>
                <div className='bg-white rounded-lg shadow-xl p-8 w-[816px] h-[1056px] flex flex-col border border-gray-200 overflow-y-auto'>
                    {loading ? (
                        <div className='flex-1 flex items-center justify-center'>
                            <div className='text-center'>
                                <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4'></div>
                                <p className='text-gray-600'>Loading document...</p>
                            </div>
                        </div>
                    ) : (
                        <EditorContent
                        editor={editor}
                        className='editor-content outline-none text-gray-800 text-base max-w-none'
                        spellCheck={true}
                        style={{ minHeight: "100%" }}
                        />
                    )}
                </div>
            </div>
            {/* Sidebar */}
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
                        Collaborators of &quot;{reportName}&quot;
                    </h2>
                    {/* Owner */}
                    <div className="mb-4">
                        <h3 className="font-semibold text-gray-700 mb-1">Owner</h3>
                        <p className="text-gray-800">{owner}</p>
                    </div>
                    {/* Editors */}
                    <div className="mb-4">
                        <h3 className="font-semibold text-gray-700 mb-1">Editors</h3>
                        {editors.length > 0 ? (
                            <ul className="list-disc pl-6 text-gray-800">
                            {editors.map(email => (
                                <li key={email} className='flex items-center justify-between pr-2'>
                                    <span>{email}</span>
                                    {isReportOwner && (
                                        <button 
                                          onClick={() => handleDeleteCollaborator(docId, email)}
                                          className='ml-2 p-1 hover:bg-gray-200 rounded-full'
                                          title='Remove editor'
                                        >
                                            <Image src="/editor_delete_collaborator.svg" alt="Delete Editor" width={16} height={16}/>
                                        </button>
                                    )}
                                </li>
                            ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500">No editors added</p>
                        )}
                    </div>
                    {/* Viewers */}
                    <div className="mb-8">
                        <h3 className="font-semibold text-gray-700 mb-1">Viewers</h3>
                        {viewers.length > 0 ? (
                            <ul className="list-disc pl-6 text-gray-800">
                            {viewers.map(email => (
                                <li key={email} className='flex items-center justify-between pr-2'>
                                    <span>{email}</span>
                                    {isReportOwner && (
                                        <button 
                                        onClick={() => handleDeleteCollaborator(docId, email)}
                                        className='ml-2 p-1 hover:bg-gray-200 rounded-full'
                                        title='Remove viewer'
                                        >
                                            <Image src="/editor_delete_collaborator.svg" alt="Delete Viewer" width={16} height={16}/>
                                        </button>
                                    )}
                                </li>
                            ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500">No viewers added</p>
                        )}
                    </div>
                    {/* Close Button */}
                    <button
                        className="mt-auto text-gray-600 hover:text-gray-800 underline"
                        onClick={() => setSidebarOpen(false)}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}