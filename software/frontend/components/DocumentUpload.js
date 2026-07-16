import React, { useState } from 'react';
import { Upload, X, FileText, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const DocumentUpload = ({ onUploadStart, onUploadSuccess, onUploadError }) => {
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = async (uploadedFile) => {
        setFile(uploadedFile);
        setUploading(true);
        onUploadStart();

        const formData = new FormData();
        formData.append("file", uploadedFile);

        try {
            const response = await fetch("http://localhost:8000/upload", {
                method: "POST",
                body: formData,
            });
            const data = await response.json();
            if (response.ok) {
                onUploadSuccess(data.job_id);
            } else {
                throw new Error("Upload failed");
            }
        } catch (error) {
            console.error(error);
            onUploadError(error.message);
            setFile(null);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto mb-8">
            <div
                className={`relative border-2 border-dashed rounded-xl p-8 transition-colors ${dragActive ? "border-accent bg-secondary/50" : "border-slate-600 bg-secondary/30"
                    }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleChange}
                    accept=".pdf,.png,.jpg,.jpeg"
                />

                <div className="flex flex-col items-center justify-center text-center">
                    {uploading ? (
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="p-4 rounded-full bg-accent/10 mb-4"
                        >
                            <Upload className="w-8 h-8 text-accent" />
                        </motion.div>
                    ) : file ? (
                        <div className="p-4 rounded-full bg-green-500/10 mb-4">
                            <CheckCircle className="w-8 h-8 text-green-500" />
                        </div>
                    ) : (
                        <div className="p-4 rounded-full bg-slate-700/50 mb-4">
                            <Upload className="w-8 h-8 text-slate-400" />
                        </div>
                    )}

                    <h3 className="text-xl font-semibold mb-2">
                        {uploading ? "Processing Document..." : file ? "File Uploaded!" : "Upload your Financial Document"}
                    </h3>
                    <p className="text-slate-400 mb-4 max-w-sm">
                        {file ? file.name : "Drag and drop your PDF or Image here, or click to browse."}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DocumentUpload;
