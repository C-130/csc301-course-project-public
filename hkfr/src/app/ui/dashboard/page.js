"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

import ReportPopup from "../ReportPopup";

export default function DashboardPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState([]);

  const [showReportPopup, setShowReportPopup] = useState(false);

  // TODO: replace with real API call
  useEffect(() => {
    setDocuments([
      { id: '1', title: 'Q1 Financial Report', createdAt: new Date('2025-01-15') },
      { id: '2', title: 'Annual Overview', createdAt: new Date('2025-03-22') },
      { id: '3', title: 'Expense Summary', createdAt: new Date('2025-05-10') },
    ]);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    router.push('/');
  };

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
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md">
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
                  <Link href={`/ui/dashboard/document/${doc.id}`}>               
                    <div className="p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition">
                      <h3 className="text-lg font-medium text-gray-800">{doc.title}</h3>
                      <p className="text-sm text-gray-500">Created on {doc.createdAt.toLocaleDateString()}</p>
                    </div>
                  </Link>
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
