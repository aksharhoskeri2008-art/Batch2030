import React from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';

function toEmbedUrl(rawUrl) {
  if (!rawUrl || rawUrl === '#') return null;
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('drive.google.com')) {
      const fileMatch = u.pathname.match(/\/file\/d\/([^/]+)/);
      if (fileMatch?.[1]) {
        return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
      }
      const idParam = u.searchParams.get('id');
      if (idParam) {
        return `https://drive.google.com/file/d/${idParam}/preview`;
      }
      if (u.pathname.includes('/drive/folders/')) {
        return null;
      }
    }
    if (u.hostname.includes('docs.google.com')) {
      return rawUrl.replace(/\/(edit|view).*$/, '/preview');
    }
    return rawUrl;
  } catch {
    return null;
  }
}

export default function PreviewModal({ resource, onClose }) {
  if (!resource) return null;

  const embedUrl = toEmbedUrl(resource.url);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#131313]/40 p-3 backdrop-blur-[2px] dark:bg-black/70 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div className="bento-card flex h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#EFECE6] bg-white px-5 py-3.5 dark:border-[#2C2A24] dark:bg-[#1C1B18]">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF7E8] text-[#734A00] ring-1 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22]">
              <FileText className="h-4 w-4 text-[#F5A623]" />
            </div>
            <div className="min-w-0">
              <h2
                id="preview-modal-title"
                className="truncate text-sm font-bold text-[#131313] dark:text-[#F5F4F0] sm:text-base"
              >
                {resource.title || 'Resource Preview'}
              </h2>
              {resource.subtitle && (
                <p className="truncate font-mono text-[11px] text-[#737373] dark:text-[#A19E95]">
                  {resource.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {resource.url && resource.url !== '#' && (
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF7E8] px-3 py-1.5 text-xs font-semibold text-[#734A00] ring-1 ring-[#FFCD71]/70 transition-colors hover:bg-[#FEEBC8] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22] dark:hover:bg-[#382D1C]"
              >
                <span className="hidden sm:inline">Open in New Tab</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview modal"
              className="rounded-xl p-1.5 text-[#737373] transition-colors hover:bg-[#F6F6F3] hover:text-[#131313] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Preview Body */}
        <div className="relative flex-1 bg-[#F6F6F3] dark:bg-[#121210]">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={resource.title || 'Document Preview'}
              className="h-full w-full border-0 bg-white dark:bg-[#1C1B18]"
              allow="autoplay"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7E8] text-[#734A00] ring-1 ring-[#FFCD71] dark:bg-[#2B2316] dark:text-[#FFCD71] dark:ring-[#4A3B22]">
                <FileText className="h-6 w-6 text-[#F5A623]" />
              </div>
              <p className="mt-3 text-sm font-bold text-[#131313] dark:text-[#F5F4F0]">
                Folder or external link cannot be embedded directly
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#737373] dark:text-[#A19E95]">
                Use the button below to open this resource directly in Google Drive or a new browser tab.
              </p>
              {resource.url && resource.url !== '#' && (
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#131313] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2A2A] dark:bg-[#FFCD71] dark:text-[#131313] dark:hover:bg-[#F5A623]"
                >
                  <span>Open External Resource</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#FFCD71] dark:text-[#131313]" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
