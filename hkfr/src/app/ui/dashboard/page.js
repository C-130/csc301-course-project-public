"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

import ReportPopup from "../ReportPopup";
import { handleDownload, handleDelete } from "../fileHandlers";
import BlankReportPopup from "../BlankReportPopup";

/**
 * Renders the main dashboard page, allowing users to view, download, and delete their documents,
 * as well as create new ones via a popup. Handles document fetching, logout, and navigation to the editor.
 * Integrates organization-specific components and file management handlers.
 */
export default function DashboardPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState([]);
  const [reports, setReports] = useState([]);
  const [refreshReports, setRefreshReports] = useState(0);
  const [showReportPopup, setShowReportPopup] = useState(false);
  const [refreshDocs, setRefreshDocs] = useState(0);
  const [showBlankReportPopup, setShowBlankReportPopup] = useState(false);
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

  const fetchReports = async () => {
    const response = await fetch("/api/manage_reports/get_reports", {
      method: "GET", 
      credentials: "include"
    });
    if (!response.ok) {
      const errorMsg = await response.json().then(body => body.error);
      alert(errorMsg);
    } else {
      const reportArray = await response.json().then(body => body.reports);
      setReports(reportArray);
    }
  }

  useEffect(() => {
    fetchReports();
  }, [refreshReports]);

  useEffect(() => {
    fetchDocs();
  }, [refreshDocs]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    router.push('/');
  };

  const handleDeleteReport = async (reportId) => {
    const response = await fetch(`/api/manage_reports/delete_report?id=${encodeURIComponent(reportId)}`, {
      method: "DELETE", 
      credentials: "include",
    });
    if (!response.ok) {
      const errorMsg = await response.json().then(body => body.error);
      alert(errorMsg);
    } else {
      setRefreshReports(x => x + 1);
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

          <NewDocumentButton onShowReport={() => setShowReportPopup(true)} />
          <ReportPopup 
            open={showReportPopup} 
            onClose={() => setShowReportPopup(false)} 
            onBlankClick={() => {
              setShowReportPopup(false);
              setShowBlankReportPopup(true);
            }}
            onUploadSuccess={() => setRefreshDocs(x => x + 1)}
          />
        </div>
        
        {/* Popup for creating a blank report */}
        {showBlankReportPopup && (
          <BlankReportPopup reports={reports} setRefreshReports={setRefreshReports}/>
        )}

        {/* List of Existing Reports */}
        <section>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your Reports</h2>
          {reports.length > 0 ? (
            <ul className="space-y-4">
              {reports.map(report => (
                <li key={report.id}>
                  <div className="flex justify-between items-center p-4 bg-white round-lg shadow-sm">
                    <div>
                      <Link href={`/collaborative_editor?id=${encodeURIComponent(report.id)}`}>
                        <h3 className="text-lg font-medium text-gray-800 hover:text-blue-600 transition-colors">{report.name}</h3>
                      </Link>
                      <p className="text-sm text-gray-500">Your permission: {report.permission}</p>
                      <p className="text-sm text-gray-500">Created on {(new Date(report.createdAt)).toLocaleDateString()}. Last edited on {(new Date(report.updatedAt)).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <button 
                        onClick={() => handleDeleteReport(report.id)}
                        className="p-2 rounded hover:bg-red-100"
                        aria-label="Delete report"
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
            <p className="text-gray-500">You have no reports yet.</p>
          )}
        </section>

        {/* List of Old Documents */}
        <section>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your Documents</h2>
          {documents.length > 0 ? (
            <ul className="space-y-4">
              {documents.map(doc => (
                <li key={doc.id}>
                  <div className="flex justify-between items-center p-4 bg-white round-lg shadow-sm">
                    <div>
                      <Link href={`/editor?filename=${encodeURIComponent(doc.filename)}`}>
                        <h3 className="text-lg font-medium text-gray-800 hover:text-blue-600 transition-colors">{doc.filename}</h3>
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
                        onClick={() => handleDelete(doc.filename, () => setRefreshDocs(x => x + 1))}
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
      </main>
    </div>
  );
}

/**
 * Renders a styled button that triggers the onShowReport callback when clicked.
 *
 * @param {Object} props - Component props.
 * @param {Function} props.onShowReport - Function to call when the button is clicked.
 * @returns {JSX.Element} The "Create New Document" button component.
 */
function NewDocumentButton({ onShowReport }) {
  return (
    <button
      className="p-6 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-gray-500 cursor-pointer w-full"
      onClick={onShowReport}
    >
      <span className="text-gray-600 font-medium">+ Create New Document</span>
    </button>
  );
}
