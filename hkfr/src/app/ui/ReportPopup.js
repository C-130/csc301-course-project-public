import Image from "next/image";
import { useEffect, useState } from "react";
import reportBlank from '../../../public/report_blank_icon.svg';
import reportTemplates from '../../../public/report_templates_icon.svg';
import reportUpload from '../../../public/report_upload_icon.svg';
import { handleFileChange, handleSubmit } from "./fileHandlers";

export default function ReportPopup({ open, onClose, onBlankClick, onUploadSuccess }) {
  const [isVisible, setIsVisible] = useState(open);
  const [isClosing, setIsClosing] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [fileUpload, setFileUpload] = useState(null);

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

  const handleBlank = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      setIsClosing(false);
      onBlankClick();
    }, 250);
  };

  const handleUpload = () => {
    setShowUploadForm(true);
  };

  const handleUploadSubmit = async (evt) => {
    await handleSubmit(evt, fileUpload, "resource", () => {
      setShowUploadForm(false);
      setFileUpload(null);
      setIsClosing(true);
      setTimeout(() => {
        setIsVisible(false);
        setIsClosing(false);
        onClose();
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      }, 250);
    });
  };

  const handleUploadCancel = () => {
    setShowUploadForm(false);
    setFileUpload(null);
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
            <span className="text-gray-400 text-base">Upload your own report in PDF, DOCX</span>
          </button>
        </div>
        
        {/* Upload Form */}
        {showUploadForm && (
          <div className="mt-8 w-full max-w-md">
            <form
              onSubmit={handleUploadSubmit}
              encType="multipart/form-data"
              className="space-y-4"
            >
              <input 
                className="w-full text-gray-900 font-medium text-sm bg-white border file:cursor-pointer cursor-pointer file:border-0 file:py-2 file:px-4 file:mr-4 file:bg-blue-600 file:hover:bg-blue-700 file:text-white rounded"
                type="file"
                name="file" 
                onChange={evt => handleFileChange(evt, {maxSizeMB: 10}, setFileUpload)}
                accept=".pdf,.docx,.doc"
              />
              <div className="flex gap-2">
                <button
                  type="submit" 
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                  disabled={!fileUpload}
                >
                  Upload
                </button>
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-400 text-white rounded-md hover:bg-gray-500 transition" 
                  onClick={handleUploadCancel}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
} 