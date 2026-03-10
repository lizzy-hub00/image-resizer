
import React from 'react';
import { ResizeSettings, PRESET_SIZES } from '../types';

interface Props {
  settings: ResizeSettings;
  setSettings: React.Dispatch<React.SetStateAction<ResizeSettings>>;
  originalWidth: number;
  originalHeight: number;
  handleDownload: () => void;
  onReset: () => void;
  onTriggerFileSelect: () => void;
  isProcessing: boolean;
  isDownloadDisabled: boolean;
  resizedFileSize: number;
  originalInfo: {
    name: string;
    width: number;
    height: number;
    type: string;
  } | null;
}

const ControlPanel: React.FC<Props> = ({ 
  settings, 
  setSettings, 
  originalWidth, 
  originalHeight, 
  handleDownload,
  onReset,
  onTriggerFileSelect,
  isProcessing,
  isDownloadDisabled,
  resizedFileSize,
  originalInfo
}) => {
  
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };
  
  const handleWidthChange = (val: string) => {
    const width = parseInt(val) || 0;
    if (settings.maintainAspectRatio) {
      if (originalWidth > 0) {
        const ratio = originalHeight / originalWidth;
        setSettings(prev => ({ ...prev, width, height: Math.round(width * ratio) }));
      } else {
        setSettings(prev => ({ ...prev, width, height: width }));
      }
    } else {
      setSettings(prev => ({ ...prev, width }));
    }
  };

  const handleHeightChange = (val: string) => {
    const height = parseInt(val) || 0;
    if (settings.maintainAspectRatio) {
      if (originalHeight > 0) {
        const ratio = originalWidth / originalHeight;
        setSettings(prev => ({ ...prev, height, width: Math.round(height * ratio) }));
      } else {
        setSettings(prev => ({ ...prev, height, width: height }));
      }
    } else {
      setSettings(prev => ({ ...prev, height }));
    }
  };

  const toggleAspect = () => {
    setSettings(prev => ({ ...prev, maintainAspectRatio: !prev.maintainAspectRatio }));
  };

  const toggleSafeZone = () => {
    setSettings(prev => ({ ...prev, useSafeZone: !prev.useSafeZone }));
  };

  const applyPreset = (w: number, h: number) => {
    setSettings(prev => ({ ...prev, width: w, height: h, maintainAspectRatio: false }));
  };

  return (
    <div className="flex flex-col h-full space-y-8">
      {/* 1. Dimensions Section */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <label className="text-sm font-bold text-slate-900">직접 입력</label>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center relative">
            <div className={`flex-1 flex items-center bg-white border border-slate-200 rounded-[1.2rem] h-16 transition-all ${!originalInfo ? 'opacity-50 cursor-not-allowed' : ''}`}>
              <span className="pl-5 text-slate-400 font-bold text-sm">W</span>
              <input 
                type="number" 
                value={settings.width || ''}
                onChange={(e) => handleWidthChange(e.target.value)}
                disabled={!originalInfo}
                className="w-full px-2 py-2 bg-transparent text-slate-900 focus:outline-none text-xl font-black text-center disabled:cursor-not-allowed"
                placeholder=""
              />
            </div>
            
            {settings.maintainAspectRatio && (
              <div className="absolute -right-[9px] top-1/2 -translate-y-1/2 w-[10px] h-4 bg-white border-y border-slate-200 z-10"></div>
            )}
          </div>

          <div className="flex-1 flex items-center relative">
            {settings.maintainAspectRatio && (
              <div className="absolute -left-[9px] top-1/2 -translate-y-1/2 w-[10px] h-4 bg-white border-y border-slate-200 z-10"></div>
            )}
            <div className={`flex-1 flex items-center bg-white border border-slate-200 rounded-[1.2rem] h-16 transition-all ${!originalInfo ? 'opacity-50 cursor-not-allowed' : ''}`}>
              <span className="pl-5 text-slate-400 font-bold text-sm">H</span>
              <input 
                type="number" 
                value={settings.height || ''}
                onChange={(e) => handleHeightChange(e.target.value)}
                disabled={!originalInfo}
                className="w-full px-2 py-2 bg-transparent text-slate-900 focus:outline-none text-xl font-black text-center disabled:cursor-not-allowed"
                placeholder=""
              />
            </div>
          </div>

          <button 
            onClick={toggleAspect}
            disabled={!originalInfo}
            className={`flex items-center justify-center w-10 h-10 rounded-xl border transition-all disabled:opacity-30 disabled:cursor-not-allowed ${settings.maintainAspectRatio ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-200 bg-white text-slate-400'}`}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
            </svg>
          </button>
        </div>
      </section>

      {/* 2. Margin Options */}
      <section className="flex items-center justify-between">
        <label className="text-sm font-bold text-slate-900">가이드 레이어</label>
        <button 
          onClick={toggleSafeZone}
          disabled={!originalInfo}
          className={`w-12 h-7 rounded-full relative transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed ${settings.useSafeZone ? 'bg-blue-600' : 'bg-slate-200'}`}
        >
          <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-all duration-200 ${settings.useSafeZone ? 'left-6' : 'left-1'}`}></div>
        </button>
      </section>

      {/* 3. Preset Sizes */}
      <section className="space-y-4">
        <label className="block text-sm font-bold text-slate-900">프리셋</label>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_SIZES.map((preset) => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset.width, preset.height)}
              disabled={!originalInfo}
              className={`px-2 py-3 text-sm rounded-xl border transition-all text-center font-bold disabled:opacity-30 disabled:cursor-not-allowed
                ${settings.width === preset.width && settings.height === preset.height
                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'border-slate-200 text-slate-400 bg-white hover:bg-slate-50'
                }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="pt-4 space-y-4">
          <label className="block text-sm font-bold text-slate-900">다운로드 형식</label>
          <div className="flex gap-2">
            {(['png', 'jpeg', 'webp'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setSettings(prev => ({ ...prev, format: fmt }))}
                disabled={!originalInfo}
                className={`flex-1 py-2 text-sm rounded-xl border transition-all text-center font-bold uppercase disabled:opacity-30 disabled:cursor-not-allowed
                  ${settings.format === fmt
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : 'border-slate-200 text-slate-400 bg-white hover:bg-slate-50'
                  }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Extraction Info */}
        <div className="pt-8 border-t border-slate-100 space-y-4">
          <label className="block text-sm font-bold text-slate-900">추출정보</label>
          <div className="bg-slate-50/80 rounded-[2rem] p-7 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-400">파일명</span>
              <span className="text-sm font-bold text-slate-900 truncate max-w-[150px]">
                {originalInfo ? originalInfo.name : '파일명이 기재됩니다.'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-400">추출 사이즈</span>
              <span className="text-sm font-bold text-slate-900">{settings.width}×{settings.height} px</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-400">다운로드 형식</span>
              <span className="text-sm font-bold text-slate-900 uppercase">{settings.format}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-400">파일 크기</span>
              <span className="text-sm font-bold text-slate-900">{formatSize(resizedFileSize)}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="flex-1"></div>

      {/* 5. Download Button */}
      <div className="pt-4 sticky bottom-0 bg-white space-y-3">
        <div className="flex gap-3">
          <button
            onClick={onTriggerFileSelect}
            className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-900 font-bold py-5 px-4 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
              <path d="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z" />
            </svg>
            이미지 변경
          </button>
          <button
            onClick={handleDownload}
            disabled={isDownloadDisabled || isProcessing}
            className={`flex-1 font-bold text-white py-5 px-6 rounded-2xl transition-all shadow-xl active:scale-[0.98] disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg bg-[#0f172a] hover:bg-black shadow-slate-200`}
          >
            {isProcessing ? (
               <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                <path d="M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z" />
              </svg>
            )}
            다운로드
          </button>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
