import React, { useEffect, useState } from 'react';
import { AlertCircle, Link2, Loader2, UploadCloud, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const MODULE_NUMBERS = [1, 2, 3, 4, 5, 6];
const MATERIAL_TYPES = ['Notes', 'Slides', 'PYQ', 'Lab', 'Important Qs'];

export default function SubmitNoteModal({
  isOpen,
  onClose,
  subjects,
  user,
  profile,
  onSubmitted,
  onToast,
}) {
  const [subjectId, setSubjectId] = useState('');
  const [moduleNo, setModuleNo] = useState('1');
  const [title, setTitle] = useState('');
  const [materialType, setMaterialType] = useState('Notes');
  const [resourceUrl, setResourceUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!subjectId && subjects.length > 0) {
      setSubjectId(subjects[0].id);
    }
  }, [subjects, subjectId]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase || !user) return;
    setErrorMsg('');
    setSubmitting(true);

    try {
      const uploaderName =
        profile?.full_name ||
        user?.user_metadata?.full_name ||
        user?.email ||
        'Student';

      const { error } = await supabase.from('notes').insert({
        subject_id: subjectId,
        module_no: Number(moduleNo),
        title: title.trim(),
        material_type: materialType,
        resource_url: resourceUrl.trim(),
        uploaded_by: user.id,
        uploader_name: uploaderName,
        status: 'pending',
      });

      if (error) throw error;

      setTitle('');
      setResourceUrl('');
      setModuleNo('1');
      setMaterialType('Notes');

      if (onSubmitted) {
        await onSubmitted();
      }

      onToast({
        type: 'success',
        title: 'Submitted!',
        message: 'Your note will appear publicly once approved by an Admin/CR.',
      });
      onClose();
    } catch (err) {
      const msg = err?.message || 'Could not submit note. Please try again.';
      setErrorMsg(msg);
      onToast({
        type: 'error',
        title: 'Submission failed',
        message: msg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-note-modal-title"
    >
      <div className="glass-card relative w-full max-w-lg rounded-2xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close submit note modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/25 to-cyan-500/25 text-cyan-300 ring-1 ring-cyan-500/30">
            <UploadCloud className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="submit-note-modal-title"
              className="text-lg font-bold text-white"
            >
              Submit a Note
            </h2>
            <p className="text-xs text-slate-400">
              Reviewed by an Admin/CR before appearing in the Notes Vault
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {subjects.length === 0 ? (
          <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            No subjects have been added yet. An Admin/CR needs to add at least one subject before notes can be submitted.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="note-subject"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Subject *
              </label>
              <select
                id="note-subject"
                required
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#090D16] px-3 py-2.5 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} — {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="note-module"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Module (1–6) *
                </label>
                <select
                  id="note-module"
                  required
                  value={moduleNo}
                  onChange={(e) => setModuleNo(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#090D16] px-3 py-2.5 font-mono text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                >
                  {MODULE_NUMBERS.map((num) => (
                    <option key={num} value={String(num)}>
                      Module {num}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="note-type"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Material Type *
                </label>
                <select
                  id="note-type"
                  required
                  value={materialType}
                  onChange={(e) => setMaterialType(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#090D16] px-3 py-2.5 text-sm text-white focus:border-indigo-500/60 focus:outline-none"
                >
                  {MATERIAL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="note-title"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Title *
              </label>
              <input
                id="note-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Module 2 Quantum Mechanics Handwritten Notes"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090D16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="note-url"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Google Drive / Resource URL *
              </label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="note-url"
                  type="url"
                  required
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#090D16] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/[0.1] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/[0.05]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 hover:brightness-110 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{submitting ? 'Submitting...' : 'Submit for Approval'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
