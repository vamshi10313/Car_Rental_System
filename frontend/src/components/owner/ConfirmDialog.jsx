import React from 'react';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

export const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'primary', // 'primary', 'danger', 'success'
  onConfirm,
  onCancel,
  loading = false,
  isLoading = false,
}) => {
  const isBusy = loading || isLoading;
  if (!isOpen) return null;

  const getConfirmButtonClasses = () => {
    switch (confirmVariant) {
      case 'danger':
        return 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/25';
      case 'success':
        return 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25';
      default:
        return 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-600/25';
    }
  };

  const getIcon = () => {
    switch (confirmVariant) {
      case 'danger':
        return <XCircle className="w-8 h-8 text-rose-400" />;
      case 'success':
        return <CheckCircle className="w-8 h-8 text-emerald-400" />;
      default:
        return <AlertCircle className="w-8 h-8 text-purple-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel max-w-md w-full p-6 sm:p-7 rounded-3xl border border-slate-700/80 shadow-2xl space-y-5 bg-slate-900/95">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex-shrink-0">
            {getIcon()}
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-white">{title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onConfirm}
            className={`px-5 py-2 rounded-xl text-xs font-bold shadow-lg transition-all flex items-center gap-1.5 ${getConfirmButtonClasses()}`}
          >
            {isBusy && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
