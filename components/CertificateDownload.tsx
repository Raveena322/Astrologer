"use client";

import { useState } from "react";
import { Download, FileText, Loader } from "lucide-react";
import { useToastContext } from "@/components/ToastProvider";

interface CertificateDownloadProps {
  bookingId: string;
  serviceName: string;
  className?: string;
}

export default function CertificateDownload({ 
  bookingId, 
  serviceName,
  className = "" 
}: CertificateDownloadProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const toast = useToastContext();

  const handleDownload = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/certificates/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to generate certificate");
      }

      // Download the PDF
      const link = document.createElement("a");
      link.href = data.data.pdfBase64;
      link.download = data.data.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Certificate downloaded successfully!");
    } catch (error: any) {
      console.error("Certificate download error:", error);
      toast.error(error.message || "Failed to download certificate. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={isGenerating}
      className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-vedic-500 to-vedic-600 text-white rounded-lg hover:from-vedic-600 hover:to-vedic-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${className}`}
    >
      {isGenerating ? (
        <>
          <Loader className="w-4 h-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <FileText className="w-4 h-4" />
          Download Certificate
        </>
      )}
    </button>
  );
}

