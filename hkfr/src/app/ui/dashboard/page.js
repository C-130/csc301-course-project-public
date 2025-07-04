"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

import ReportPopup from "../ReportPopup";

export default function DashboardPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState([]);

  const [showReportPopup, setShowReportPopup] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [refreshDocs, setRefreshDocs] = useState(0);
  const [fileUpload, setFileUpload] = useState(null);
  const maxSizeMB = 10;

  // TODO: replace with real API call
  // useEffect(() => {
  //   setDocuments([
  //     { id: '1', title: 'Q1 Financial Report', createdAt: new Date('2025-01-15') },
  //     { id: '2', title: 'Annual Overview', createdAt: new Date('2025-03-22') },
  //     { id: '3', title: 'Expense Summary', createdAt: new Date('2025-05-10') },
  //   ]);
  // }, []);

  const fetchDocs = async () => {
    const response = await fetch("/api/manage_files/get_documents", {
      method: "GET",
      credentials: "include"
    });
    if (!response.ok) {
      const errorMsg = await response.json().then(body => body.error);
      alert(errorMsg);
    } else {
      const docArray = await response.json().then(body => body.documents);
      setDocuments(docArray);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [refreshDocs]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    router.push('/');
  };

  const handleFileChange = (evt) => {
    const selected = evt.target.files[0];
    if (selected && selected.size > maxSizeMB * 1024 * 1024) {
      alert(`File size exceeds limit (${maxSizeMB}MB).`);
      evt.target.value = "";
    } else {
      setFileUpload(selected);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fileUpload) {
      return alert("No file selected");
    }
    const data = new FormData();
    data.append("file", fileUpload);
    data.append("usage", "resource");
    const response = await fetch("/api/manage_files/upload", {
      method: "POST",
      body: data,
      credentials: "include"
    });
    if (!response.ok) {
      const errorMsg = await response.json().then(body => body.error);
      return alert(errorMsg);
    } else {
      setRefreshDocs(x => x + 1);
    }
  };

  const handleDelete = async (name) => {
    const response = await fetch(`/api/manage_files/delete?filename=${encodeURIComponent(name)}`, {
      method: "DELETE",
      credentials: "include"
    });
    if (!response.ok) {
      const errorMsg = await response.json().then(body => body.error);
      return alert(errorMsg);
    } else {
      setRefreshDocs(x => x + 1);
    }
  }

  const handleDownload = async (name) => {
    const response = await fetch(`/api/manage_files/download?filename=${encodeURIComponent(name)}`, {
      method: "GET",
      credentials: "include"
    });
    if (!response.ok) {
      const errorMsg = await response.json().then(body => body.error);
      return alert(errorMsg);
    } else {
      const blob = await response.blob();
      const elem = document.createElement("a");
      elem.href = URL.createObjectURL(blob);
      elem.download = name;
      elem.click();
      URL.revokeObjectURL(elem.href);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto flex items-center justify-between py-4 px-6">
          <Link href="/" className="text-xl font-bold text-gray-800">
            Home
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/ui/dashboard/profile">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                Edit Profile
              </button>
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto py-10 px-6">
        {/* New Document Box */}
        <div className="mb-8">

          <NewDocumentButton />
          <ReportPopup open={showReportPopup} onClose={() => setShowReportPopup(false)} />
        </div>

        {/* List of Old Documents */}
        <section>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your Documents</h2>
          {documents.length > 0 ? (
            <ul className="space-y-4">
              {documents.map(doc => (
                <li key={doc.id}>
                  <div className="flex justify-between items-center p-4 bg-white round-lg shadow-sm">
                    <div>
                      <Link href={`/ui/dashboard/document/${doc.id}`}>
                        <h3 className="text-lg font-medium text-gray-800">{doc.filename}</h3>
                      </Link>
                      <p className="text-sm text-gray-500">Created on {(new Date(doc.createdAt)).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <button
                        onClick={() => handleDownload(doc.filename)}
                        className="p-2 hover:bg-blue-100 rounded"
                        aria-label="Download document"
                      >
                        <img
                          src="/dashboard_download.svg"
                          alt="Download"
                          className="w-5 h-5"
                        />
                      </button>
                      <button 
                        onClick={() => handleDelete(doc.filename)}
                        className="p-2 hover:bg-red-100 rounded"
                        aria-label="Delete document"
                      >
                        <img 
                          src="/dashboard_delete.svg" 
                          alt="Delete" 
                          className="w-5 h-5"
                        />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">You have no documents yet.</p>
          )}
        </section>
        <button 
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition" 
          onClick={() => setShowUpload(true)}
        >
          Upload File
        </button>
        {showUpload && (
          <form
            onSubmit={handleSubmit}
            encType="multipart/form-data"
          >
            <input 
              className="w-full mt-4 text-gray-900 font-medium text-sm bg-white border file:cursor-pointer cursor-pointer file:border-0 file:py-2 file:px-4 file:mr-4 file:bg-blue-600 file:hover:bg-blue-700 file:text-white rounded"
              type="file"
              name="file" 
              onChange={handleFileChange}
            />
            <button
              type="submit" 
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Submit
            </button><br></br>
            <button
              className="mt-4 px-4 py-2 bg-gray-400 text-white rounded-md hover:bg-gray-500 transition" 
              onClick={() => setShowUpload(false)}
            >
              Finish
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

function NewDocumentButton() {
  const [showReportPopup, setShowReportPopup] = useState(false);
  const router = useRouter();
  const handleBlankClick = () => {
    setShowReportPopup(false);
    router.push('/editor');
  };
  return (
    <>
      <button
        className="p-6 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-gray-500 cursor-pointer w-full"
        onClick={() => setShowReportPopup(true)}
      >
        <span className="text-gray-600 font-medium">+ Create New Document</span>
      </button>
      <ReportPopup open={showReportPopup} onClose={() => setShowReportPopup(false)} onBlankClick={handleBlankClick} />
    </>
  );
}
