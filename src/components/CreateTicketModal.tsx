import { FormEvent, useEffect, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  FIELD_LIMITS,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TicketCategory,
  TicketPriority,
} from '../types/helpdesk';
import { Translations } from '../i18n/translations';
import { createSupportTicket } from '../lib/helpdeskService';

interface CreateTicketModalProps {
  open: boolean;
  onClose: () => void;
  user: User;
  displayName: string;
  t: Translations;
  onCreated: (ticketId: string, storageFallbackUsed: boolean) => void;
}

export function CreateTicketModal({
  open,
  onClose,
  user,
  displayName,
  t,
  onCreated,
}: CreateTicketModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TicketCategory>('hardware');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  if (!open) return null;

  const handleFilePick = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming = Array.from(fileList).filter(
      (f) => /^image\/(jpeg|png|webp|gif)$/.test(f.type) && f.size < 5 * 1024 * 1024
    );
    setFiles((prev) => [...prev, ...incoming].slice(0, FIELD_LIMITS.maxAttachments));
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < FIELD_LIMITS.titleMin) {
      setError(t.validationTitleMin);
      return;
    }
    if (description.trim().length < FIELD_LIMITS.descriptionMin) {
      setError(t.validationDescMin);
      return;
    }

    setSubmitting(true);
    try {
      const result = await createSupportTicket({
        user,
        displayName,
        title,
        description,
        category,
        priority,
        files,
      });
      setTitle('');
      setDescription('');
      setCategory('hardware');
      setPriority('medium');
      setFiles([]);
      onCreated(result.ticketId, result.storageFallbackUsed);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-ticket-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div className="space-y-1">
            <h2 id="create-ticket-title" className="text-lg font-semibold text-slate-900">
              {t.newTicketTitle}
            </h2>
            <p className="text-sm text-slate-600">{t.newTicketSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label={t.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="tkt-title" className="block text-sm font-medium text-slate-900">
              {t.fieldTitle}
            </label>
            <input
              id="tkt-title"
              type="text"
              required
              maxLength={FIELD_LIMITS.titleMax}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.fieldTitlePlaceholder}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="tkt-category" className="block text-sm font-medium text-slate-900">
                {t.fieldCategory}
              </label>
              <select
                id="tkt-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as TicketCategory)}
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              >
                {TICKET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.category[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tkt-priority" className="block text-sm font-medium text-slate-900">
                {t.fieldPriority}
              </label>
              <select
                id="tkt-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
              >
                {TICKET_PRIORITIES.map((pri) => (
                  <option key={pri} value={pri}>
                    {t.priority[pri]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tkt-desc" className="block text-sm font-medium text-slate-900">
              {t.fieldDescription}
            </label>
            <textarea
              id="tkt-desc"
              rows={4}
              required
              maxLength={FIELD_LIMITS.descriptionMax}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.fieldDescriptionPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none resize-y"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-900">{t.fieldAttachments}</span>
            <label className="flex flex-col items-center justify-center gap-2 px-4 py-5 border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/40 rounded-lg cursor-pointer transition-colors text-center">
              <ImagePlus className="w-5 h-5 text-blue-700" aria-hidden="true" />
              <span className="text-xs text-slate-600">{t.attachPhotoHint}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                onChange={(e) => handleFilePick(e.target.files)}
                className="sr-only"
              />
            </label>

            {previews.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {previews.map((url, idx) => (
                  <div key={url} className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200">
                    <img src={url} alt={`Attachment ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="absolute top-1 end-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center cursor-pointer"
                      aria-label={t.remove}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {submitting ? t.submitting : t.submitTicket}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
