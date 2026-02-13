import React, { useState } from 'react';
import { useFeedbackStore, ToastType } from '../../features/feedback/store';
import { CheckCircle, AlertCircle, Info, X, AlertTriangle, ChevronDown, Terminal } from 'lucide-react';
import { cn } from '../../core/utils';
import { useInteractive } from '../../core/hooks/useInteractive';

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle size={18} className="text-emerald-500" />,
  error: <AlertCircle size={18} className="text-rose-500" />,
  warning: <AlertTriangle size={18} className="text-amber-500" />,
  info: <Info size={18} className="text-blue-500" />,
};

interface ToastItemProps {
  toast: any;
  hideToast: (id: string) => void;
  isExpanded: boolean;
  setExpanded: (id: string | null) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, hideToast, isExpanded, setExpanded }) => {
  const { position, isDragging, handleMouseDown } = useInteractive({
    isDesktopOnly: true
  });

  return (
    <div
      onMouseDown={handleMouseDown}
      style={window.innerWidth >= 768 ? {
        transform: `translate(${position.x}px, ${position.y}px)`,
        transition: isDragging ? 'none' : 'transform 0.4s ease-out'
      } : {}}
      className={cn(
        "group flex flex-col bg-white dark:bg-slate-900 rounded-lg shadow-2xl border active:scale-[0.98] relative",
        isDragging ? "cursor-grabbing z-[110]" : "cursor-grab",
        "backdrop-blur-xl bg-white/95 dark:bg-slate-900/95",
        toast.type === 'error' ? "border-rose-100 dark:border-rose-900/30 shadow-rose-500/10" : "border-gray-100 dark:border-slate-800"
      )}
    >
      <div className="flex items-center gap-3 p-4">
        <div className="flex-shrink-0">{icons[toast.type as ToastType]}</div>
        <p className="flex-1 text-[11px] font-black text-gray-700 dark:text-slate-100 leading-tight">
          {toast.message}
        </p>

        <div className="flex items-center gap-1">
          {toast.details && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(isExpanded ? null : toast.id);
              }}
              className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg text-gray-400 transition-all relative z-50"
            >
              <ChevronDown size={14} className={cn("transition-transform", isExpanded ? "rotate-180" : "")} />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              hideToast(toast.id);
            }}
            className="p-1 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg text-gray-400 hover:text-rose-500 transition-colors relative z-50"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Expanded Tech Details */}
      {isExpanded && toast.details && (
        <div className="px-4 pb-4 animate-in slide-in-from-top-2 duration-300">
          <div className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border dark:border-slate-700 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[8px] font-black text-blue-500 uppercase">
                <Terminal size={10} /> التفاصيل التقنية
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(JSON.stringify(toast.details, null, 2));
                  alert('تم نسخ كود الخطأ');
                }}
                className="text-[8px] flex items-center gap-1 bg-white dark:bg-slate-700 px-2 py-1 rounded border shadow-sm hover:bg-gray-50 transition-colors relative z-50"
              >
                <span className="font-bold">COPY JSON</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[7px] font-black text-gray-400 uppercase block">Error Code</span>
                <span className="text-[9px] font-mono font-bold dark:text-slate-300">{toast.details.code || 'UNKNOWN'}</span>
              </div>
              <div>
                <span className="text-[7px] font-black text-gray-400 uppercase block">Severity</span>
                <span className={cn(
                  "text-[9px] font-black uppercase",
                  toast.details.severity === 'critical' ? "text-rose-500" : "text-amber-500"
                )}>{toast.details.severity || 'warning'}</span>
              </div>
            </div>
            {toast.details.message && (
              <div className="mt-1 pt-1 border-t dark:border-slate-700">
                <p className="text-[9px] font-mono text-gray-600 dark:text-slate-400 break-all">
                  {toast.details.message}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Progress Bar for Auto-hide */}
      <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={cn("h-full animate-toast-progress",
            toast.type === 'error' ? "bg-rose-500" : "bg-emerald-500"
          )}
        ></div>
      </div>
    </div>
  );
};

const FeedbackToast: React.FC = () => {
  const { toasts, hideToast } = useFeedbackStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-3 w-full max-w-sm px-4">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          hideToast={hideToast}
          isExpanded={expandedId === toast.id}
          setExpanded={setExpandedId}
        />
      ))}

      <style>{`
        @keyframes toast-progress {
          from { width: 100%; }
          to { width: 0%; }
        }
        .animate-toast-progress {
          animation: toast-progress 5s linear forwards;
        }
      `}</style>
    </div>
  );
};

export default FeedbackToast;
