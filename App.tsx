
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ImageData, ResizeSettings } from './types';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import PreviewArea from './components/PreviewArea';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ImageData | null>(null);
  const [resizedImageUrl, setResizedImageUrl] = useState<string | null>(null);
  const [resizedFileSize, setResizedFileSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [customFileName, setCustomFileName] = useState('');
  const [saveLocation, setSaveLocation] = useState('Downloads');
  const [settings, setSettings] = useState<ResizeSettings>({
    width: 0,
    height: 0,
    maintainAspectRatio: true,
    useSafeZone: true,
    format: 'png',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setOriginalImage({
          url: e.target?.result as string,
          name: file.name,
          type: file.type,
          width: img.width,
          height: img.height,
        });
        setSettings(prev => ({ ...prev, width: img.width, height: img.height }));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const processResize = useCallback(async () => {
    if (!originalImage || !canvasRef.current) return;

    setIsProcessing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = originalImage.url;
    
    await new Promise((resolve) => {
      img.onload = resolve;
    });

    canvas.width = settings.width;
    canvas.height = settings.height;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // JPEG background
    if (settings.format === 'jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    let targetX = 0;
    let targetY = 0;
    let targetWidth = settings.width;
    let targetHeight = settings.height;

    // Always apply 10% margin (Safe Zone)
    const minDim = Math.min(settings.width, settings.height);
    const margin = minDim * 0.1;
    
    const safeW = settings.width - (margin * 2);
    const safeH = settings.height - (margin * 2);

    const imgRatio = originalImage.width / originalImage.height;
    const safeRatio = safeW / safeH;

    if (imgRatio > safeRatio) {
      targetWidth = safeW;
      targetHeight = safeW / imgRatio;
    } else {
      targetHeight = safeH;
      targetWidth = safeH * imgRatio;
    }

    targetX = (settings.width - targetWidth) / 2;
    targetY = (settings.height - targetHeight) / 2;

    ctx.drawImage(img, targetX, targetY, targetWidth, targetHeight);
    
    const mimeType = `image/${settings.format}`;
    const dataUrl = canvas.toDataURL(mimeType);
    setResizedImageUrl(dataUrl);
    
    // Calculate file size
    const base64Length = dataUrl.split(',')[1].length;
    const sizeInBytes = Math.floor(base64Length * (3 / 4));
    setResizedFileSize(sizeInBytes);
    
    setIsProcessing(false);
  }, [originalImage, settings]);

  useEffect(() => {
    if (originalImage) {
      processResize();
    }
  }, [originalImage, settings, processResize]);

  const handleDownloadClick = () => {
    if (!resizedImageUrl || !originalImage) return;
    const baseName = originalImage.name.split('.').slice(0, -1).join('.');
    setCustomFileName(`${baseName}_resized`);
    setShowSaveModal(true);
  };

  const handleSelectDirectory = async () => {
    try {
      if ('showSaveFilePicker' in window) {
        const extension = settings.format;
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: `${customFileName}.${extension}`,
          types: [{
            description: 'Image File',
            accept: { [`image/${extension}`]: [`.${extension}`] },
          }],
        });
        
        const writable = await handle.createWritable();
        const response = await fetch(resizedImageUrl!);
        const blob = await response.blob();
        await writable.write(blob);
        await writable.close();
        
        setShowSaveModal(false);
      } else {
        alert('이 브라우저는 직접 저장 위치 선택 기능을 지원하지 않습니다. 확인 버튼을 눌러 기본 폴더에 저장하세요.');
      }
    } catch (err) {
      console.error('Save selection cancelled or failed:', err);
    }
  };

  const confirmDownload = () => {
    if (!resizedImageUrl) return;
    const link = document.createElement('a');
    const extension = settings.format;
    // Browsers handle the actual folder selection, but we can include it in the filename hint
    const finalName = saveLocation && saveLocation !== 'Downloads' 
      ? `${saveLocation}/${customFileName}` 
      : customFileName;
    link.download = `${finalName}.${extension}`;
    link.href = resizedImageUrl;
    link.click();
    setShowSaveModal(false);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const reset = () => {
    setOriginalImage(null);
    setResizedImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-hidden h-screen font-sans">
      <Header />
      
      <main className="flex-1 overflow-hidden relative">
        <div className="flex flex-col lg:flex-row h-full">
          <div className="flex-1 bg-slate-100/50 p-6 overflow-auto">
            <PreviewArea 
              originalUrl={originalImage?.url || null} 
              originalWidth={originalImage?.width || 0}
              originalHeight={originalImage?.height || 0}
              resizedUrl={resizedImageUrl} 
              isProcessing={isProcessing}
              settings={settings}
              onFileSelect={handleFileSelect}
            />
          </div>

          <div className="w-full lg:w-96 bg-white border-l border-slate-200 p-6 flex flex-col shadow-2xl overflow-y-auto">
            <ControlPanel 
              settings={settings} 
              setSettings={setSettings} 
              originalWidth={originalImage?.width || 0}
              originalHeight={originalImage?.height || 0}
              handleDownload={handleDownloadClick}
              onReset={reset}
              onTriggerFileSelect={triggerFileSelect}
              isProcessing={isProcessing}
              isDownloadDisabled={!resizedImageUrl || !originalImage}
              resizedFileSize={resizedFileSize}
              originalInfo={originalImage ? {
                name: originalImage.name,
                width: originalImage.width,
                height: originalImage.height,
                type: originalImage.type
              } : null}
            />
          </div>
        </div>

        {/* Save Modal */}
        {showSaveModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md p-8 animate-in fade-in zoom-in duration-200">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">다운로드 설정</h3>
              
              <div className="space-y-6 mb-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 ml-1">저장 위치</label>
                  <div className="relative flex gap-2">
                    <input 
                      type="text" 
                      value={saveLocation}
                      readOnly
                      className="flex-1 px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none text-lg font-medium text-slate-500"
                      placeholder="저장 폴더"
                    />
                    <button 
                      onClick={handleSelectDirectory}
                      className="w-16 h-16 flex items-center justify-center bg-slate-100 border border-slate-200 rounded-2xl hover:bg-slate-200 transition-all text-slate-600"
                      title="폴더 선택"
                    >
                      <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current">
                        <path d="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 ml-1">다른 이름으로 저장</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={customFileName}
                      onChange={(e) => setCustomFileName(e.target.value)}
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none focus:bg-white transition-all text-lg font-medium"
                      placeholder="파일명을 입력하세요"
                    />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">.{settings.format}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowSaveModal(false)}
                  className="flex-1 py-4 px-6 rounded-2xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-all"
                >
                  취소
                </button>
                <button 
                  onClick={confirmDownload}
                  className="flex-[2] py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                >
                  확인 및 다운로드
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <canvas ref={canvasRef} className="hidden" />
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileSelect(file);
        }}
      />
    </div>
  );
};

export default App;
