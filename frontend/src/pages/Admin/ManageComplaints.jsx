import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api';
import { Pagination } from '../../components/Pagination';
import { ReasonModal } from '../../components/ReasonModal';
import { ConfirmDialog } from '../../components/owner/ConfirmDialog';
import { MessageSquareWarning, Star, Search, Eye, EyeOff, Trash2, CheckCircle2 } from 'lucide-react';

export const ManageComplaints = () => {
  const [activeTab, setActiveTab] = useState('complaints');

  // Complaints state
  const [complaints, setComplaints] = useState([]);
  const [complaintPageInfo, setComplaintPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [complaintStatus, setComplaintStatus] = useState('');
  const [complaintSearch, setComplaintSearch] = useState('');
  const [complaintPage, setComplaintPage] = useState(0);
  const [resolveTarget, setResolveTarget] = useState(null);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewPageInfo, setReviewPageInfo] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [hiddenFilter, setHiddenFilter] = useState('');
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewPage, setReviewPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [deletingReview, setDeletingReview] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getComplaints({
        status: complaintStatus || undefined,
        search: complaintSearch.trim() || undefined,
        page: complaintPage,
        size: 10,
      });
      if (res.success && res.data) {
        setComplaints(res.data.content || []);
        setComplaintPageInfo({
          page: res.data.page ?? 0,
          totalPages: res.data.totalPages ?? 0,
          totalElements: res.data.totalElements ?? 0,
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load complaints');
    } finally {
      setLoading(false);
    }
  }, [complaintStatus, complaintSearch, complaintPage]);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getReviews({
        hidden: hiddenFilter === '' ? undefined : hiddenFilter === 'true',
        search: reviewSearch.trim() || undefined,
        page: reviewPage,
        size: 10,
      });
      if (res.success && res.data) {
        setReviews(res.data.content || []);
        setReviewPageInfo({
          page: res.data.page ?? 0,
          totalPages: res.data.totalPages ?? 0,
          totalElements: res.data.totalElements ?? 0,
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load customer reviews');
    } finally {
      setLoading(false);
    }
  }, [hiddenFilter, reviewSearch, reviewPage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeTab === 'complaints') {
        fetchComplaints();
      } else {
        fetchReviews();
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [activeTab, fetchComplaints, fetchReviews]);

  const handleConfirmResolve = async (adminResponse) => {
    if (!resolveTarget) return;
    await adminApi.resolveComplaint(resolveTarget.complaint.id, resolveTarget.status, adminResponse);
    setFeedback(`Complaint #${resolveTarget.complaint.id} marked ${resolveTarget.status}.`);
    fetchComplaints();
  };

  const handleToggleReviewVisibility = async (review) => {
    try {
      await adminApi.toggleReviewVisibility(review.id);
      setFeedback(`Review #${review.id} visibility updated.`);
      fetchReviews();
    } catch (err) {
      setError(err.message || 'Failed to update review visibility');
    }
  };

  const handleDeleteReview = (review) => {
    setReviewToDelete(review);
  };

  const confirmDeleteReview = async () => {
    if (!reviewToDelete) return;
    setDeletingReview(true);
    try {
      await adminApi.deleteReview(reviewToDelete.id);
      setFeedback(`Deleted review #${reviewToDelete.id}.`);
      setReviewToDelete(null);
      fetchReviews();
    } catch (err) {
      setError(err.message || 'Failed to delete review');
      setReviewToDelete(null);
    } finally {
      setDeletingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-1">
            <MessageSquareWarning className="w-4 h-4" />
            Trust, Safety & Customer Support
          </div>
          <h1 className="text-3xl font-extrabold text-white">Complaints & Review Moderation</h1>
          <p className="text-sm text-slate-400 mt-1">
            Resolve customer complaints with official responses and hide abusive or spam reviews from public car pages.
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-900 border border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('complaints')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'complaints'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Complaints
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'reviews'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Car Reviews
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-emerald-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {activeTab === 'complaints' ? (
        <>
          <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={complaintSearch}
                onChange={(e) => {
                  setComplaintPage(0);
                  setComplaintSearch(e.target.value);
                }}
            placeholder="Search complaints by customer, subject, or garage..."
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={complaintStatus}
              onChange={(e) => {
                setComplaintPage(0);
                setComplaintStatus(e.target.value);
              }}
              className="w-full sm:w-auto bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="">All Complaint Statuses</option>
              <option value="OPEN">Open</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="RESOLVED">Resolved</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>

          <div className="rounded-3xl glass-panel border border-slate-800 overflow-hidden">
            {loading ? (
              <div className="py-16 flex justify-center">
                <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4">ID / Booking</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Subject & Description</th>
                      <th className="py-3.5 px-4">Status & Admin Note</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {complaints.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="py-12 text-center text-slate-500">
                          No customer complaints found.
                        </td>
                      </tr>
                    ) : (
                      complaints.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-4 px-4 font-mono">
                            <p className="font-bold text-amber-400">#{c.id}</p>
                            {c.bookingId && <p className="text-[10px] text-sky-400">Booking #{c.bookingId}</p>}
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-bold text-white">{c.userName || `User #${c.userId}`}</p>
                            <p className="text-[11px] text-slate-400">{c.userEmail}</p>
                          </td>
                          <td className="py-4 px-4 max-w-md space-y-1">
                            <p className="font-bold text-white">{c.subject}</p>
                            <p className="text-[11px] text-slate-300">{c.description}</p>
                            {c.garageName && (
                              <p className="text-[10px] text-cyan-300">
                                {c.garageName}
                              </p>
                            )}
                          </td>
                          <td className="py-4 px-4 space-y-1">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                c.status === 'RESOLVED'
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : c.status === 'DISMISSED'
                                  ? 'bg-slate-800 text-slate-400 border-slate-700'
                                  : c.status === 'IN_REVIEW'
                                  ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                                  : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                              }`}
                            >
                              {c.status}
                            </span>
                            {c.adminResponse && (
                              <p className="text-[10px] text-emerald-300/80 max-w-xs">{c.adminResponse}</p>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right space-x-2">
                            {c.status === 'OPEN' && (
                              <button
                                type="button"
                                onClick={() => setResolveTarget({ complaint: c, status: 'IN_REVIEW' })}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 font-semibold text-xs"
                              >
                                In Review
                              </button>
                            )}
                            {c.status !== 'RESOLVED' && (
                              <button
                                type="button"
                                onClick={() => setResolveTarget({ complaint: c, status: 'RESOLVED' })}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-semibold text-xs"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Resolve
                              </button>
                            )}
                            {c.status !== 'DISMISSED' && (
                              <button
                                type="button"
                                onClick={() => setResolveTarget({ complaint: c, status: 'DISMISSED' })}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
                              >
                                Dismiss
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              page={complaintPageInfo.page}
              totalPages={complaintPageInfo.totalPages}
              totalElements={complaintPageInfo.totalElements}
              onPageChange={setComplaintPage}
            />
          </div>
        </>
      ) : (
        <>
          <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={reviewSearch}
                onChange={(e) => {
                  setReviewPage(0);
                  setReviewSearch(e.target.value);
                }}
                placeholder="Search reviews by customer, car, or comment..."
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={hiddenFilter}
              onChange={(e) => {
                setReviewPage(0);
                setHiddenFilter(e.target.value);
              }}
              className="w-full sm:w-auto bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="">All Reviews</option>
              <option value="false">Publicly Visible</option>
              <option value="true">Hidden by Admin</option>
            </select>
          </div>

          <div className="rounded-3xl glass-panel border border-slate-800 overflow-hidden">
            {loading ? (
              <div className="py-16 flex justify-center">
                <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4">Vehicle</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Rating & Comment</th>
                      <th className="py-3.5 px-4">Visibility</th>
                      <th className="py-3.5 px-4 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {reviews.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="py-12 text-center text-slate-500">
                          No customer reviews found.
                        </td>
                      </tr>
                    ) : (
                      reviews.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-4 px-4">
                            <p className="font-bold text-white">{r.carName || `Car #${r.carId}`}</p>
                            <p className="text-[10px] text-slate-500 font-mono">Booking #{r.bookingId}</p>
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-bold text-white">{r.userName || `User #${r.userId}`}</p>
                            <p className="text-[11px] text-slate-400 font-mono">UID #{r.userId}</p>
                          </td>
                          <td className="py-4 px-4 max-w-md space-y-1">
                            <div className="flex items-center gap-1 text-amber-400 font-bold">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <span>{r.rating} / 5</span>
                            </div>
                            <p className="text-slate-300">{r.comment}</p>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                r.hiddenByAdmin
                                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                  : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              }`}
                            >
                              {r.hiddenByAdmin ? 'HIDDEN' : 'PUBLIC'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleReviewVisibility(r)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs"
                              >
                                {r.hiddenByAdmin ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                {r.hiddenByAdmin ? 'Show' : 'Hide'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteReview(r)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                                title="Delete Review"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              page={reviewPageInfo.page}
              totalPages={reviewPageInfo.totalPages}
              totalElements={reviewPageInfo.totalElements}
              onPageChange={setReviewPage}
            />
          </div>
        </>
      )}

      <ReasonModal
        isOpen={Boolean(resolveTarget)}
        title={
          resolveTarget?.status === 'RESOLVED'
            ? `Resolve Complaint #${resolveTarget?.complaint?.id || ''}`
            : `Dismiss Complaint #${resolveTarget?.complaint?.id || ''}`
        }
        subtitle={resolveTarget?.complaint?.subject || ''}
        confirmLabel={resolveTarget?.status === 'RESOLVED' ? 'Mark Resolved' : 'Dismiss'}
        confirmTone={resolveTarget?.status === 'RESOLVED' ? 'emerald' : 'amber'}
        placeholder="Enter the administrative resolution note for the customer..."
        onClose={() => setResolveTarget(null)}
        onConfirm={handleConfirmResolve}
      />

      <ConfirmDialog
        isOpen={Boolean(reviewToDelete)}
        title="Delete Customer Review"
        message={`Permanently delete review #${reviewToDelete?.id || ''}? This action cannot be undone.`}
        confirmText="Delete Review"
        confirmVariant="danger"
        isLoading={deletingReview}
        onConfirm={confirmDeleteReview}
        onCancel={() => setReviewToDelete(null)}
      />
    </div>
  );
};
