import React, { useState, useEffect } from "react";
import { ref, push } from "firebase/database";
import { X, Loader2, CheckCircle2, AlertCircle, Send } from "lucide-react";
import { rtdb } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import StarRating from "./StarRating";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialReference?: string;
  initialRating?: number;
}

export default function FeedbackModal({
  isOpen,
  onClose,
  initialReference = "",
  initialRating = 0,
}: FeedbackModalProps) {
  const { user } = useAuth();
  const [rating, setRating] = useState<number>(initialRating);
  const [message, setMessage] = useState("");
  const [relatedReference, setRelatedReference] = useState(initialReference);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRating(initialRating >= 1 && initialRating <= 5 ? initialRating : 0);
      setRelatedReference(initialReference);
      setMessage("");
      setErrorMsg(null);
      setSubmitted(false);
    }
  }, [isOpen, initialReference, initialRating]);

  if (!isOpen || !user) return null;

  const userName =
    user.displayName?.trim() || user.email?.split("@")[0] || "Registered User";
  const userEmail = user.email || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (rating < 1 || rating > 5) {
      setErrorMsg(
        "Please select a 1 to 5 star rating before submitting your feedback."
      );
      return;
    }

    const trimmedMsg = message.trim();
    if (!trimmedMsg) {
      setErrorMsg("Please enter your feedback message or suggestion.");
      return;
    }

    if (trimmedMsg.length > 2000) {
      setErrorMsg("Feedback message must be 2000 characters or fewer.");
      return;
    }

    setSubmitting(true);
    try {
      const feedbackRef = ref(rtdb, "feedback");
      await push(feedbackRef, {
        userId: user.uid,
        userName: userName.slice(0, 120),
        userEmail,
        rating,
        message: trimmedMsg,
        relatedReference: relatedReference.trim().slice(0, 500),
        timestamp: Date.now(),
      });
      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      console.error("Failed to submit feedback:", err);
      const rawMsg =
        err instanceof Error ? err.message : "Failed to submit feedback.";
      if (rawMsg.toLowerCase().includes("permission")) {
        setErrorMsg(
          "Permission denied by Firebase Realtime Database rules. Please deploy database.rules.json in Firebase Console."
        );
      } else {
        setErrorMsg(
          "Could not submit feedback. Ensure Realtime Database is enabled in Firebase Console."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="feedback-modal-title"
              className="font-display text-xl font-bold text-slate-950 dark:text-white"
            >
              Submit Feedback
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Share your rating, suggestions, or report an AI response.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs sm:text-sm flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-green-100 dark:bg-green-950/50 text-green-600 dark:text-green-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Feedback Submitted
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Thank you! Your feedback has been saved.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Name
                </span>
                <span className="font-medium text-slate-900 dark:text-slate-100 truncate block mt-0.5">
                  {userName}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Email
                </span>
                <span className="font-medium text-slate-900 dark:text-slate-100 truncate block mt-0.5">
                  {userEmail}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Response rating
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Required
                </span>
              </div>
              <StarRating
                value={rating}
                onChange={setRating}
                size="md"
                showLabel
                label="Rate AI response from 1 to 5 stars"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="feedback-reference"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Related question or response reference (optional)
              </label>
              <input
                id="feedback-reference"
                type="text"
                maxLength={500}
                value={relatedReference}
                onChange={(e) => setRelatedReference(e.target.value)}
                placeholder="Brief snippet or topic reference"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="feedback-message"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Feedback or suggestion
              </label>
              <textarea
                id="feedback-message"
                rows={4}
                maxLength={2000}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe what worked well, what was inaccurate, or any feature suggestion..."
                className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-y"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 min-h-[42px] rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[42px] rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Feedback</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
