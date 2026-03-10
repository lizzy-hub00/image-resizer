
import React, { useState } from 'react';

interface Props {
  onFileSelect: (file: File) => void;
}

const FileUploader: React.FC<Props> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`w-full max-w-xl p-10 border-2 border-dashed rounded-3xl transition-all flex flex-col items-center gap-4 cursor-pointer
        ${isDragging 
          ? 'border-blue-500 bg-blue-50' 
          : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50 shadow-sm'
        }`}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <input 
        id="fileInput" 
        type="file" 
        className="hidden" 
        accept="image/*"
        onChange={handleInput}
      />
      
      <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>

      <div className="text-center">
        <p className="text-lg font-semibold text-slate-800">이미지를 여기에 끌어다 놓으세요</p>
        <p className="text-slate-500">또는 클릭하여 파일 선택</p>
      </div>

      <div className="mt-4 flex gap-4 text-xs text-slate-400">
        <span>PNG, JPEG, WEBP 지원</span>
        <span>•</span>
        <span>최대 50MB</span>
      </div>
    </div>
  );
};

export default FileUploader;
