import React, { useEffect, useRef } from 'react';
import { X, Zap, Maximize, Scan } from 'lucide-react';
import { useInteractive } from '../../core/hooks/useInteractive';
import { cn } from '../../core/utils'; // Assuming cn utility is located here

interface Props {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

const ScannerOverlay: React.FC<Props> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  const { position, setPosition, isDragging, handleMouseDown } = useInteractive({
    isDesktopOnly: true
  });

  useEffect(() => {
    // Center initially on desktop
    if (window.innerWidth >= 768) {
      setPosition({
        x: (window.innerWidth - 600) / 2,
        y: (window.innerHeight - 500) / 2
      });
    }

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error("Camera access denied", err);
        alert("فشل الوصول للكاميرا. يرجى منح الصلاحية من إعدادات المتصفح.");
        onClose();
      }
    };
    startCamera();

    // Cleanup function
    return () => {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
    };
  }, [onClose, setPosition]);

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center animate-in fade-in duration-500">
      <div
        style={window.innerWidth >= 768 ? {
          transform: `translate(${position.x}px, ${position.y}px)`,
          width: '600px',
          height: '500px',
          position: 'absolute',
          top: 0,
          left: 0,
          transition: isDragging ? 'none' : 'transform 0.3s ease-out'
        } : {}}
        className={cn(
          "bg-black flex flex-col overflow-hidden relative",
          "w-full h-full md:rounded-3xl md:shadow-2xl md:border md:border-white/10",
          isDragging && "cursor-grabbing"
        )}
      >
        <div
          className="p-6 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent text-white relative z-10 cursor-grab active:cursor-grabbing select-none"
          onMouseDown={handleMouseDown}
        >
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-xl"><Scan size={20} /></div>
            <span className="text-[10px] font-black uppercase tracking-widest">Vision Scanner Pro</span>
          </div>
          <button onClick={onClose} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors relative z-50"><X size={24} /></button>
        </div>

        <div className="flex-1 relative flex items-center justify-center overflow-hidden">
          <video ref={videoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover grayscale opacity-60" />

          <div className="relative w-64 h-48 border-2 border-blue-500/50 rounded-[2rem] shadow-[0_0_0_1000px_rgba(0,0,0,0.6)]">
            <div className="absolute inset-0 animate-pulse bg-blue-500/10"></div>
            <div className="absolute left-4 right-4 h-0.5 bg-blue-500 shadow-[0_0_15px_#3b82f6] animate-scan-line"></div>

            <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-blue-500 rounded-tl-xl"></div>
            <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-blue-500 rounded-tr-xl"></div>
            <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-blue-500 rounded-bl-xl"></div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-blue-500 rounded-br-xl"></div>
          </div>

          <p className="absolute bottom-10 text-white/60 text-[10px] font-bold text-center w-full px-10">ضع باركود القطعة داخل الإطار للمسح التلقائي</p>
        </div>

        <div className="p-6 flex justify-center gap-6 bg-gradient-to-t from-black/80 to-transparent relative z-10">
          <button className="p-4 bg-white/10 rounded-3xl text-white active:scale-90 transition-all"><Zap size={18} /></button>
          <button className="p-4 bg-white/10 rounded-3xl text-white active:scale-90 transition-all"><Maximize size={18} /></button>
        </div>
      </div>

      <style>{`
        @keyframes scan-line {
          0% { top: 10%; }
          100% { top: 90%; }
        }
        .animate-scan-line {
          animation: scan-line 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default ScannerOverlay;
