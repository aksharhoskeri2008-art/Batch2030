import React, { useEffect, useState } from 'react';
import { AlertCircle, Link2, Loader2, UploadCloud, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const MODULE_NUMBERS = [1, 2, 3, 4, 5, 6];
const MATERIAL_TYPES = ['Notes', 'Slides', 'PYQ', 'Lab', 'Important Qs'];

const fieldClass =
  'w-full rounded-xl border border-[#E8E5DF] bg-[#FBFBF9] px-3 py-2.5 text-sm text-[#131313] placeholder-[#737373] focus:border-[#F5A623] focus:bg-white focus:outline-none dark:border-[#322F28] dark:bg-[#161512] dark:text-[#F5F4F0] dark:placeholder-[#8A877F] dark:focus:bg-[#161512]';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#131313]/35 p-4 backdrop-blur-[2px] dark:bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-note-modal-title"
    >
      <div className="bento-card relative w-full max-w-lg rounded-2xl p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close submit note modal"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-[#737373] transition-colors hover:bg-[#F6F6F3] hover:text-[#131313] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFCD71] to-[#F5A623] text-[#734A00]">
            <UploadCloud className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="submit-note-modal-title"
              className="text-lg font-bold text-[#131313] dark:text-[#F5F4F0]"
            >
              Submit a Note
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A19E95]">
              Reviewed by an Admin/CR before appearing in the Notes Vault
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-[#B01212] dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {subjects.length === 0 ? (
          <div className="mt-5 rounded-xl border border-[#FDE6BD] bg-[#FFF7E8] p-4 text-xs text-[#734A00] dark:border-[#4A3B22] dark:bg-[#2B2316] dark:text-[#FFCD71]">
            No subjects have been added to Supabase yet. An Admin/CR needs to add at least one subject in Admin Studio before notes can be submitted.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="note-subject"
                className="mb-1.5 block text-xs font-semibold text-[#131313] dark:text-[#F5F4F0]"
              >
                Subject *
              </label>
              <select
                id="note-subject"
                required
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className={fieldClass}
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
                  className="mb-1.5 block text-xs font-semibold text-[#131313] dark:text-[#F5F4F0]"
                >
                  Module (1–6) *
                </label>
                <select
                  id="note-module"
                  required
                  value={moduleNo}
                  onChange={(e) => setModuleNo(e.target.value)}
                  className={`${fieldClass} font-mono`}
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
                  className="mb-1.5 block text-xs font-semibold text-[#131313] dark:text-[#F5F4F0]"
                >
                  Material Type *
                </label>
                <select
                  id="note-type"
                  required
                  value={materialType}
                  onChange={(e) => setMaterialType(e.target.value)}
                  className={fieldClass}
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
                className="mb-1.5 block text-xs font-semibold text-[#131313] dark:text-[#F5F4F0]"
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
                className={fieldClass}
              />
            </div>

            <div>
              <label
                htmlFor="note-url"
                className="mb-1.5 block text-xs font-semibold text-[#131313] dark:text-[#F5F4F0]"
              >
                Google Drive / Resource URL *
              </label>
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373] dark:text-[#8A877F]" />
                <input
                  id="note-url"
                  type="url"
                  required
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className={`${fieldClass} pl-9`}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#EFECE6] pt-4 dark:border-[#2C2A24]">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#EFECE6] px-4 py-2 text-xs font-semibold text-[#737373] hover:bg-[#F6F6F3] hover:text-[#131313] dark:border-[#2C2A24] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#131313] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2A2A] disabled:opacity-60 dark:bg-[#FFCD71] dark:text-[#131313] dark:hover:bg-[#F5A623]"
              >
                {submitting && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFCD71] dark:text-[#131313]" />
                )}
                <span>{submitting ? 'Submitting...' : 'Submit for Approval'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
