
import React, { useState } from 'react';
import { ResizeSettings } from '../types';
import FileUploader from './FileUploader';

interface Props {
  originalUrl: string | null;
  originalWidth: number;
  originalHeight: number;
  resizedUrl: string | null;
  isProcessing: boolean;
  settings: ResizeSettings;
  onFileSelect: (file: File) => void;
}

const GuideOverlay: React.FC<{ width: number; height: number; active: boolean }> = ({ width, height, active }) => {
  if (!active) return null;

  const minDim = Math.min(width, height);
  const margin = minDim * 0.1;
  const safeAreaW = width - (margin * 2);
  const safeAreaH = height - (margin * 2);

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        {/* 가이드 1: 상하좌우 여백 (Red Margin Zones) - 10% 비율 */}
        <g fill="rgba(255, 0, 0, 0.4)">
          <rect x="0" y="0" width={width} height={margin} />
          <rect x="0" y={height - margin} width={width} height={margin} />
          <rect x="0" y={margin} width={margin} height={height - (margin * 2)} />
          <rect x={width - margin} y={margin} width={margin} height={height - (margin * 2)} />
          
          <rect x="0" y="0" width={margin} height={margin} fill="rgba(255, 0, 0, 0.6)" />
          <rect x={width - margin} y="0" width={margin} height={margin} fill="rgba(255, 0, 0, 0.6)" />
          <rect x="0" y={height - margin} width={margin} height={margin} fill="rgba(255, 0, 0, 0.6)" />
          <rect x={width - margin} y={height - margin} width={margin} height={margin} fill="rgba(255, 0, 0, 0.6)" />
        </g>

        {/* 가이드 2: 박스 내 이미지 권장 크기 (Cyan Geometric Shapes) */}
        <g stroke="rgba(0, 255, 255, 1)" strokeWidth="1.5" fill="none">
          {/* 중심 원형 */}
          <circle cx={width / 2} cy={height / 2} r={Math.min(safeAreaW, safeAreaH) / 2} />
          
          {/* 세로형 라운드 박스 (Pill) */}
          <rect 
            x={width / 2 - (safeAreaW * 0.31)} 
            y={margin} 
            width={safeAreaW * 0.62} 
            height={safeAreaH} 
            rx={safeAreaW * 0.31} 
          />
          
          {/* 가로형 라운드 박스 (Pill) */}
          <rect 
            x={margin} 
            y={height / 2 - (safeAreaH * 0.31)} 
            width={safeAreaW} 
            height={safeAreaH * 0.62} 
            rx={safeAreaH * 0.31} 
          />
          
          {/* 3x3 격자선 (Safe Area 내) */}
          <line x1={margin + safeAreaW * 0.333} y1={margin} x2={margin + safeAreaW * 0.333} y2={margin + safeAreaH} strokeWidth="1" />
          <line x1={margin + safeAreaW * 0.666} y1={margin} x2={margin + safeAreaW * 0.666} y2={margin + safeAreaH} strokeWidth="1" />
          <line x1={margin} y1={margin + safeAreaH * 0.333} x2={margin + safeAreaW} y2={margin + safeAreaH * 0.333} strokeWidth="1" />
          <line x1={margin} y1={margin + safeAreaH * 0.666} x2={margin + safeAreaW} y2={margin + safeAreaH * 0.666} strokeWidth="1" />
        </g>
        
        {/* 중심 십자선 */}
        <line x1={width / 2} y1={margin} x2={width / 2} y2={height - margin} stroke="rgba(0, 255, 255, 0.6)" strokeWidth="1.5" />
        <line x1={margin} y1={height / 2} x2={width - margin} y2={height / 2} stroke="rgba(0, 255, 255, 0.6)" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

const PreviewArea: React.FC<Props> = ({ originalUrl, originalWidth, originalHeight, resizedUrl, isProcessing, settings, onFileSelect }) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'original'>('preview');

  const displayWidth = activeTab === 'original' ? originalWidth : settings.width;
  const displayHeight = activeTab === 'original' ? originalHeight : settings.height;

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex justify-between items-end">
        <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200">
          <button
            onClick={() => setActiveTab('preview')}
            disabled={!originalUrl}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${!originalUrl ? 'opacity-30 cursor-not-allowed' : activeTab === 'preview' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            가이드 미리보기
          </button>
          <button
            onClick={() => setActiveTab('original')}
            disabled={!originalUrl}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${!originalUrl ? 'opacity-30 cursor-not-allowed' : activeTab === 'original' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
          >
            원본 보기
          </button>
        </div>
        
        <div className="hidden sm:block text-right">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">이미지 사이즈</p>
          <p className="text-xl font-black text-slate-800 tracking-tight">{displayWidth} <span className="text-slate-300">×</span> {displayHeight}</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-[2.5rem] overflow-hidden relative border border-slate-200 shadow-2xl flex items-center justify-center bg-[linear-gradient(rgba(0,0,0,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,.03)_1px,transparent_1px)] bg-[size:20px_20px]">
        {isProcessing && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-30 flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        <div className="p-8 w-full h-full flex items-center justify-center overflow-auto">
          {!originalUrl ? (
            <div className="w-full max-w-md">
              <FileUploader onFileSelect={onFileSelect} />
            </div>
          ) : (
            <div 
              className="relative flex items-center justify-center"
              style={{
                width: settings.width > 800 ? '100%' : `${settings.width}px`,
                maxWidth: '100%',
                maxHeight: '100%',
                aspectRatio: `${settings.width} / ${settings.height}`
              }}
            >
              {activeTab === 'preview' ? (
                resizedUrl ? (
                  <div className={`w-full h-full relative ${settings.format === 'png' ? 'bg-checkerboard' : 'bg-white'}`}>
                    <style>{`
                      .bg-checkerboard {
                        background-image: linear-gradient(45deg, #f0f0f0 25%, transparent 25%), 
                                          linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), 
                                          linear-gradient(45deg, transparent 75%, #f0f0f0 75%), 
                                          linear-gradient(-45deg, transparent 75%, #f0f0f0 75%);
                        background-size: 20px 20px;
                        background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
                        background-color: white;
                      }
                    `}</style>
                    <img 
                      src={resizedUrl} 
                      alt="Resized" 
                      className="w-full h-full object-contain shadow-2xl rounded-none border border-slate-100"
                    />
                    <GuideOverlay 
                        width={settings.width} 
                        height={settings.height} 
                        active={settings.useSafeZone} 
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 text-slate-400">
                    <div className="w-10 h-10 border-4 border-slate-100 border-t-slate-900 rounded-full animate-spin"></div>
                    <p className="font-bold text-sm tracking-widest uppercase">안전 영역 계산 중</p>
                  </div>
                )
              ) : (
                <img 
                  src={originalUrl} 
                  alt="Original" 
                  className="max-w-full max-h-full object-contain shadow-2xl rounded-sm border border-slate-200" 
                />
              )}
            </div>
          )}
        </div>

        {originalUrl && activeTab === 'original' && (
          <div className="absolute bottom-6 left-6 flex gap-2 z-40">
              {/* Capsule removed as per request */}
          </div>
        )}
      </div>
      
      <div className="flex justify-center gap-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
        <div className="flex items-center gap-2">
           <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
           이미지 가이드
        </div>
        <div className="flex items-center gap-2">
           <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
           필수 여백
        </div>
      </div>
    </div>
  );
};

export default PreviewArea;
