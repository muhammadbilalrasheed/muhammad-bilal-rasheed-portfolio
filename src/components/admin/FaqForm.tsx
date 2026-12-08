import React, { useState } from 'react';
import { Faq } from '../../types';
import {
  ArrowLeft,
  ArrowRight,
  Trash2,
  HelpCircle,
  ChevronUp,
  AlertCircle,
} from 'lucide-react';

interface FaqFormProps {
  initialData?: Faq | null;
  onSave: (data: Omit<Faq, 'id'>, customId?: string) => Promise<void>;
  onCancel: () => void;
  onDeleteRequest?: (item: Faq) => void;
  isSaving: boolean;
}

export default function FaqForm({
  initialData,
  onSave,
  onCancel,
  onDeleteRequest,
  isSaving,
}: FaqFormProps) {
  const isEditing = Boolean(initialData && initialData.id);

  // Exact fields read by FAQ.tsx and seeded Firestore faqs collection
  const [question, setQuestion] = useState(initialData?.q || initialData?.question || '');
  const [answer, setAnswer] = useState(initialData?.a || initialData?.answer || '');
  const [status, setStatus] = useState<'published' | 'draft'>(initialData?.status || 'published');
  const [order, setOrder] = useState<number>(initialData?.order ?? 1);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!question.trim()) {
      newErrors.question = 'Question is required.';
    }
    if (!answer.trim()) {
      newErrors.answer = 'Answer is required.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const qText = question.trim();
    const aText = answer.trim();

    const cleanSlug = qText
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
      .slice(0, 48);

    const payload: Omit<Faq, 'id'> = {
      q: qText,
      question: qText,
      a: aText,
      answer: aText,
      status,
      order: Number(order) || 1,
    };

    const targetId = isEditing
      ? initialData!.id!
      : cleanSlug
        ? `faq-${cleanSlug}`
        : `faq-${Date.now()}`;

    await onSave(payload, targetId);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in" noValidate>
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2.5 rounded-full bg-white border border-slate-200 text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
            aria-label="Back to FAQs"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              {isEditing ? (
                <>
                  Edit{' '}
                  <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">
                    FAQ
                  </span>
                </>
              ) : (
                <>
                  New{' '}
                  <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">
                    FAQ
                  </span>
                </>
              )}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isEditing
                ? `Modifying #${initialData?.order ?? ''} · ${initialData?.q || initialData?.question}`
                : 'Add a frequently asked question and answer to the live FAQ accordion'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-full bg-black hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-md min-h-[44px] flex items-center gap-2.5 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>Save FAQ</span>
                <div className="w-5 h-5 rounded-full bg-[#C8F542] text-black flex items-center justify-center font-bold">
                  <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                </div>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Question & Answer */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Question &amp; Answer
            </h3>

            {/* Question */}
            <div>
              <label
                htmlFor="faq-question"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Question *
              </label>
              <input
                id="faq-question"
                type="text"
                required
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  if (errors.question) setErrors((prev) => ({ ...prev, question: '' }));
                }}
                placeholder="e.g. How does your 1-on-1 creative partner model work?"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
              />
              {errors.question && (
                <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.question}</span>
                </p>
              )}
            </div>

            {/* Answer */}
            <div>
              <label
                htmlFor="faq-answer"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Answer *
              </label>
              <textarea
                id="faq-answer"
                rows={6}
                required
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  if (errors.answer) setErrors((prev) => ({ ...prev, answer: '' }));
                }}
                placeholder="Write a clear, helpful response shown when visitors expand this FAQ..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y min-h-[150px]"
              />
              {errors.answer && (
                <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.answer}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Status, Order & Live FAQ Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-base font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Publishing Options
            </h3>

            {/* Status Toggle */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Status
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setStatus('published')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1.5 ${
                    status === 'published'
                      ? 'bg-[#C8F542] text-black shadow-xs'
                      : 'text-slate-600 hover:text-black'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-black" />
                  <span>Published</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatus('draft')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1.5 ${
                    status === 'draft'
                      ? 'bg-black text-white shadow-xs'
                      : 'text-slate-600 hover:text-black'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>Draft</span>
                </button>
              </div>
            </div>

            {/* Display Order */}
            <div>
              <label
                htmlFor="faq-order"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Display Order
              </label>
              <input
                id="faq-order"
                type="number"
                min={1}
                max={999}
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold focus:outline-none focus:border-black min-h-[44px]"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Lower numbers appear higher in the FAQ list
              </span>
            </div>
          </div>

          {/* Live FAQ Accordion Preview matching public FAQ.tsx */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-black" />
                <span>Live FAQ Preview</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black">
                {status === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
              <div className="w-full p-4 text-left flex items-center justify-between gap-3 font-bold text-slate-900">
                <span className="text-sm flex items-start gap-2.5 min-w-0">
                  <span className="text-xs font-black text-black pt-0.5 shrink-0">
                    {String(order).padStart(2, '0')}
                  </span>
                  <span className="leading-snug break-words">
                    {question.trim() || 'Your question will appear here...'}
                  </span>
                </span>
                <div className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <ChevronUp className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-200/60 pt-3">
                {answer.trim() || 'Your expanded answer preview will appear here.'}
              </div>
            </div>
          </div>

          {/* Delete button in edit mode */}
          {isEditing && onDeleteRequest && initialData && (
            <div className="bg-white rounded-3xl p-5 border border-red-200 shadow-xs text-center space-y-2">
              <span className="text-xs font-bold text-red-600 block uppercase tracking-wider">
                Danger Zone
              </span>
              <p className="text-xs text-slate-500">
                Permanently remove this FAQ from Firestore and the public FAQ section.
              </p>
              <button
                type="button"
                onClick={() => onDeleteRequest(initialData)}
                className="w-full mt-2 py-2.5 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors min-h-[44px] flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete FAQ</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
