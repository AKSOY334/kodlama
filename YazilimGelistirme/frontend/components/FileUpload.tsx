'use client';

import { useState } from 'react';
import { attachmentsAPI } from '@/lib/api';
import { Attachment } from '@/lib/types';
import toast from 'react-hot-toast';

interface FileUploadProps {
    taskId: number;
    onUploadComplete: (attachment: Attachment) => void;
}

export default function FileUpload({ taskId, onUploadComplete }: FileUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const [uploading, setUploading] = useState(false);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleUpload(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleUpload(e.target.files[0]);
        }
    };

    const handleUpload = async (file: File) => {
        const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];

        // Basit validation (Client-side)
        if (!validTypes.includes(file.type)) {
            toast.error('Bu dosya formatı desteklenmiyor.');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            toast.error('Dosya boyutu 10MB tan büyük olamaz.');
            return;
        }

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('taskId', taskId.toString());

        try {
            const response = await attachmentsAPI.upload(formData);
            onUploadComplete(response.data.data); // data.data contains the new attachment object
            toast.success('Dosya yüklendi');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Dosya yüklenirken hata oluştu');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="w-full">
            <div
                className={`relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${dragActive
                        ? 'border-cyan-400 bg-cyan-400/10'
                        : 'border-slate-600 bg-slate-800/50 hover:bg-slate-700/50'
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
                    accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"
                    disabled={uploading}
                />

                {uploading ? (
                    <div className="flex flex-col items-center animate-pulse">
                        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-2"></div>
                        <p className="text-sm text-cyan-400 font-medium">Yükleniyor...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center text-center p-4">
                        <svg className="w-8 h-8 mb-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-sm text-slate-300">
                            <span className="font-semibold text-cyan-400">Dosya seçin</span> veya buraya sürükleyin
                        </p>
                        <p className="text-xs text-slate-500 mt-1">PDF, PNG, JPG, DOCX, XLSX (Max 10MB)</p>
                    </div>
                )}
            </div>
        </div>
    );
}
