import React, { useEffect, useRef } from 'react';
import { X, LucideIcon } from 'lucide-react';
import { cn } from '../../core/utils';
import { useInteractive } from '../../core/hooks/useInteractive';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full';
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  icon: Icon,
  title,
  description,
  children,
  footer,
  size = 'lg'
}) => {
  const sizeClasses = {
    sm: 384,    // 24rem
    md: 448,    // 28rem
    lg: 512,    // 32rem
    xl: 576,    // 36rem
    '2xl': 672,  // 42rem
    '3xl': 768,  // 48rem
    '4xl': 896,  // 56rem
    '5xl': 1024, // 64rem
    full: typeof window !== 'undefined' ? window.innerWidth * 0.95 : 1200
  };

  const {
    position,
    setPosition,
    width,
    setWidth,
    isDragging,
    isResizing,
    handleMouseDown,
    handleResizeStart
  } = useInteractive({
    initialWidth: sizeClasses[size],
    minWidth: 320,
    isDesktopOnly: true
  });

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reset positions and initialize width when modal opens
    if (isOpen && window.innerWidth >= 768) {
      const initialWidth = sizeClasses[size];
      setWidth(initialWidth);

      // Center the modal
      setPosition({
        x: (window.innerWidth - initialWidth) / 2,
        y: (window.innerHeight * 0.1), // Slightly down from top
      });
    }
  }, [isOpen, size]);

  if (!isOpen) return null;

  const currentWidth = width || sizeClasses[size];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-slate-950/70 backdrop-blur-sm p-0 md:p-4 transition-all duration-300 animate-in fade-in"
    >
      <div
        ref={modalRef}
        onClick={e => e.stopPropagation()}
        style={window.innerWidth >= 768 ? {
          transform: `translate(${position.x}px, ${position.y}px)`,
          width: `${currentWidth}px`,
          position: 'absolute',
          top: 0,
          left: 0,
          maxWidth: 'none',
          transition: isDragging || isResizing ? 'none' : 'transform 0.3s ease-out, width 0.3s ease-out'
        } : {}}
        className={cn(
          "bg-white dark:bg-slate-900 w-full shadow-2xl overflow-hidden flex flex-col border-t-2 border-blue-600 md:border-t-0 relative",
          // Mobile: Bottom sheet style (keeps current design as requested)
          "max-h-[95vh] rounded-t-2xl slide-in-from-bottom md:slide-in-from-none",
          // Desktop: Dialog style
          "md:rounded-2xl md:max-h-[90vh]",
          isDragging && "cursor-grabbing",
          isResizing && "cursor-ew-resize"
        )}
      >
        {/* Resize Handle (Left) */}
        <div
          className="hidden md:block absolute top-0 left-0 w-2 h-full cursor-ew-resize z-50 hover:bg-blue-600/10 transition-colors"
          onMouseDown={(e) => handleResizeStart(e, 'left')}
        />

        {/* Micro-Header Segment */}
        <div
          className="flex justify-between items-center p-3 border-b dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 cursor-grab active:cursor-grabbing select-none"
          onMouseDown={handleMouseDown}
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-600 text-white shadow-sm rounded-md">
              <Icon size={16} />
            </div>
            <div>
              <h2 className="text-[11px] font-black text-gray-800 dark:text-slate-100 leading-none">{title}</h2>
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-tighter mt-1 opacity-70">{description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-red-500 active:scale-90 transition-all rounded-full relative z-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Segment */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 bg-gray-50/30 dark:bg-slate-950/30">
          {children}
        </div>

        {/* Micro-Footer Segment */}
        <div className="p-2 border-t dark:border-slate-800 bg-gray-50 dark:bg-slate-950/50 flex gap-1 shrink-0">
          {footer}
        </div>

        {/* Resize Handle (Right) */}
        <div
          className="hidden md:block absolute top-0 right-0 w-2 h-full cursor-ew-resize z-50 hover:bg-blue-600/10 transition-colors"
          onMouseDown={(e) => handleResizeStart(e, 'right')}
        />
      </div>
    </div>
  );
};

export default Modal;