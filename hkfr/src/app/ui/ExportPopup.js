import Image from "next/image";
import { useEffect, useState } from "react";
import exportPdf from '../../../public/export_pdf_symbol.svg';
import exportDocx from '../../../public/export_docx_symbol.svg';
import exportFullEllipse from '../../../public/export_full_ellipse.svg';
import exportHalfEllipse from '../../../public/export_half_ellipse.svg';

export default function ExportPopup({ open, onClose, docId, editor }) {
  const [isVisible, setIsVisible] = useState(open);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setIsVisible(true);
      setIsClosing(false);
    } else if (isVisible) {
      setIsClosing(true);
      const timeout = setTimeout(() => {
        setIsVisible(false);
        setIsClosing(false);
      }, 250); // match fade-out duration
      return () => clearTimeout(timeout);
    }
  }, [open,isVisible]);

  if (!isVisible) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      onClose();
    }, 250); // match fade-out duration
  };

  async function inlineImages(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const imgs = doc.querySelectorAll('img');
    
    for (const img of imgs) {
      const response = await fetch(img.src, { credentials: 'include' });
      const blob = await response.blob();
      const base64 = await blobToBase64(blob);
      img.src = `data:${blob.type};base64,${base64}`;
    }
    
    return doc.documentElement.outerHTML;
  }

  function blobToBase64(blob) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(blob);
    });
  }


  const handleExportPdf = async () => {
    const htmlContent = editor.getHTML();
    const safeHtml = await inlineImages(htmlContent);
    const response = await fetch(`/api/manage_reports/export_report?id=${encodeURIComponent(docId)}`, {
      method: 'POST',
      body: new Blob([safeHtml], {type: "text/html"}),
    });
    if (!response.ok) {
      alert('Failed to generate PDF');
    } else {
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report${docId}.pdf`
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className={
        "relative bg-white rounded-2xl shadow-2xl p-10 w-[900px] max-w-full min-h-[500px] flex flex-col items-center overflow-hidden pointer-events-auto " +
        (isClosing ? "popup-animate-out" : "popup-animate-in")
      }>
        {/* Background SVG ellipses */}
        <Image src={exportFullEllipse} alt="ellipse" width={70} height={70} className="absolute top-10 left-15 opacity-80 pointer-events-none" style={{zIndex:0}} />
        <Image src={exportHalfEllipse} alt="ellipse" width={70} height={70} className="absolute top-0 left-150 opacity-70 pointer-events-none" style={{zIndex:0}} />
        {/* Top right close button */}
        <button
          className="absolute top-6 right-6 p-2 hover:bg-gray-200 rounded-full z-10"
          onClick={handleClose}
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
            <button onClick={handleExportPdf} className="flex flex-col items-center w-full">
              <Image src={exportPdf} alt="PDF" width={60} height={60} className="mb-4" />
              <span className="text-2xl font-bold text-gray-800 mb-2">PDF</span>
              <span className="text-gray-400 text-base">Download as PDF file</span>
            </button>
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
  );
} 