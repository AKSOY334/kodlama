'use client';

import { Attachment } from '@/lib/types';
import { attachmentsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

interface FileDetailModalProps {
    file: Attachment;
    isOpen: boolean;
    onClose: () => void;
}

import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';

// ... imports

export default function FileDetailModal({ file, isOpen, onClose }: FileDetailModalProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // Disable scroll when modal is open
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-slate-800 rounded-2xl w-full max-w-md border border-slate-700 shadow-2xl p-6 relative animate-scaleUp">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="flex flex-col items-center mb-6">
                    <div className="w-20 h-20 bg-slate-700/50 rounded-2xl flex items-center justify-center text-cyan-400 mb-4 ring-1 ring-slate-600">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-white text-center break-all">{file.originalName}</h3>
                    <div className="flex flex-col items-center mt-2 space-y-1">
                        <p className="text-sm text-slate-400">
                            Yükleyen: <span className="text-slate-200 font-medium">{file.uploaderName || 'Bilinmiyor'}</span>
                        </p>
                        <p className="text-xs text-slate-500">
                            {new Date(file.createdAt).toLocaleDateString()} {new Date(file.createdAt).toLocaleTimeString()}
                        </p>
                    </div>
                </div>

                <div className="bg-slate-900/50 rounded-xl p-4 mb-6 space-y-3 border border-slate-700/50">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-400">Dosya Boyutu</span>
                        <span className="text-slate-200 font-medium">{(file.size / 1024).toFixed(2)} KB</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-400">Dosya Tipi</span>
                        <span className="text-slate-200 font-medium truncate max-w-[200px]">{file.mimetype}</span>
                    </div>
                </div>

                <button
                    onClick={async () => {
                        try {
                            await attachmentsAPI.download(file.id, file.originalName);
                            toast.success('İndirme başlatıldı');
                        } catch (error) {
                            toast.error('Dosya indirilemedi');
                        }
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-cyan-900/20"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Dosyayı İndir
                </button>
            </div>
        </div>,
        document.body
    );
}
