import Image from "next/image";
import { useEffect, useState } from "react";
import reportBlank from '../../../public/report_blank_icon.svg';
import reportTemplates from '../../../public/report_templates_icon.svg';
import reportUpload from '../../../public/report_upload_icon.svg';

export default function ReportPopup({ open, onClose, onNewFileSuccess }) {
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

  const handleBlank = async () => {
    try {
      const response = await fetch("/api/manage_files/create", {
        method: "POST",
        body: JSON.stringify({
          filename: "New Report.md",
          fileType: "resource"
        }),
        credentials: "include"
      });
      
      if (!response.ok) {
        const errorMsg = await response.json().then(body => body.error);
        alert(errorMsg);
      } else {
        // Close popup and refresh documents
        setIsClosing(true);
        setTimeout(() => {
          setIsVisible(false);
          setIsClosing(false);
          onClose();
          if (onNewFileSuccess) {
            onNewFileSuccess();
          }
        }, 250);
      }
    } catch (error) {
      alert('Blank report creation failed. Please try again.');
    }
  };

  const handleUpload = async () => {
    // Create a hidden file input
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.docx,.doc,.txt,.md';
    fileInput.style.display = 'none';
    
    // Handle file selection
    fileInput.onchange = async (evt) => {
      const file = evt.target.files[0];
      if (file) {
        // Validate file size (10MB limit)
        if (file.size > 10 * 1024 * 1024) {
          alert('File size exceeds limit. Max size allowed: 10MB.');
          return;
        }
        
        // Create form data and submit
        const formData = new FormData();
        formData.append('file', file);
        formData.append('usage', 'resource');
        
        try {
          const response = await fetch("/api/manage_files/upload", {
            method: "POST",
            body: formData,
            credentials: "include"
          });
          
          if (!response.ok) {
            const errorMsg = await response.json().then(body => body.error);
            alert(errorMsg);
          } else {
            // Close popup and refresh documents
            setIsClosing(true);
            setTimeout(() => {
              setIsVisible(false);
              setIsClosing(false);
              onClose();
              if (onNewFileSuccess) {
                onNewFileSuccess();
              }
            }, 250);
          }
        } catch (error) {
          alert('Upload failed. Please try again.');
        }
      }
      
      // Clean up the file input
      document.body.removeChild(fileInput);
    };
    
    // Handle cancellation
    fileInput.oncancel = () => {
      document.body.removeChild(fileInput);
    };
    
    // Add to DOM and trigger file selection
    document.body.appendChild(fileInput);
    fileInput.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className={
        "relative bg-white rounded-2xl shadow-2xl p-10 w-[900px] max-w-full min-h-[500px] flex flex-col items-center overflow-hidden pointer-events-auto " +
        (isClosing ? "popup-animate-out" : "popup-animate-in")
      }>
        {/* Decorative circles */}
        <div className="absolute top-[-40px] right-[-40px] w-[100px] h-[100px] bg-green-200 rounded-full opacity-60 z-0"></div>
        <div className="absolute top-[-30px] left-[-30px] w-[70px] h-[70px] bg-green-300 rounded-full opacity-50 z-0"></div>
        {/* Top right close button */}
        <button
          className="absolute top-6 right-6 p-2 hover:bg-gray-200 rounded-full z-10"
          onClick={handleClose}
        >
          <Image src="/editor_close.svg" alt="Close" width={28} height={28} />
        </button>
        {/* Title and subtitle */}
        <h1 className="text-5xl font-bold text-gray-800 mb-2 mt-6" style={{fontFamily:'Inter, Arial, Helvetica, sans-serif'}}>Let&apos;s get you started...</h1>
        <div className="w-full border-b-5 my-4" style={{borderBottomColor: '#43A046', borderBottomWidth: '3px', borderStyle: 'solid'}}></div>
        <p className="text-lg text-gray-500 mb-10">Whether you&apos;re starting from scratch or with a completed report, we&apos;ve got you covered!</p>
        {/* Report options */}
        <div className="flex gap-8 w-full justify-center z-10">
          {/* Blank */}
          <button
            className="flex flex-col items-center bg-white rounded-xl shadow-md p-8 w-72 hover:shadow-lg transition cursor-pointer border-0 outline-none"
            onClick={handleBlank}
            type="button"
          >
            <Image src={reportBlank} alt="Blank" width={60} height={60} className="mb-4" />
            <span className="text-2xl font-bold text-gray-800 mb-2">Blank</span>
            <span className="text-gray-400 text-base">Start from a blank report</span>
          </button>
          {/* Templates */}
          <div className="flex flex-col items-center bg-white rounded-xl shadow-md p-8 w-72 hover:shadow-lg transition cursor-pointer">
            <Image src={reportTemplates} alt="Templates" width={60} height={60} className="mb-4" />
            <span className="text-2xl font-bold text-gray-800 mb-2">Templates</span>
            <span className="text-gray-400 text-base">Pick from an assortment of starter templates</span>
          </div>
          {/* Upload */}
          <button
            className="flex flex-col items-center bg-white rounded-xl shadow-md p-8 w-72 hover:shadow-lg transition cursor-pointer border-0 outline-none"
            onClick={handleUpload}
            type="button"
          >
            <Image src={reportUpload} alt="Upload" width={60} height={60} className="mb-4" />
            <span className="text-2xl font-bold text-gray-800 mb-2">Upload</span>
            <span className="text-gray-400 text-base">Upload your own report in DOCX, DOC, MD, or TXT</span>
          </button>
        </div>
      </div>
    </div>
  );
} 