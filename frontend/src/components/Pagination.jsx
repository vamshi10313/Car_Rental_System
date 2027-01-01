import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({ page = 0, totalPages = 0, totalElements = 0, onPageChange }) => {
  if (!totalPages || totalPages <= 1) {
    if (totalElements === 0) return null;
    return (
      <div className="flex items-center justify-end px-4 py-2.5 text-xs text-slate-400">
        Showing {totalElements} {totalElements === 1 ? 'record' : 'records'}
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-800/80 text-xs text-slate-400">
      <span>
        Page <strong className="text-slate-200">{page + 1}</strong> of{' '}
        <strong className="text-slate-200">{totalPages}</strong> &middot;{' '}
        <strong className="text-slate-200">{totalElements}</strong> total records
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(0, page - 1))}
          disabled={page <= 0}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages - 1, page + 1))}
          disabled={page + 1 >= totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
