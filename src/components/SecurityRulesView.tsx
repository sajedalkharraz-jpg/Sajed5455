import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { FIRESTORE_RULES_CONTENT, STORAGE_RULES_CONTENT } from '../androidProject';
import { Translations } from '../i18n/translations';

interface SecurityRulesViewProps {
  t: Translations;
}

const RBAC_ROWS = [
  {
    resource: 'Tickets (/tickets/{id})',
    customer: 'Create own (open) · Read own only',
    engineer: 'Read & update assigned tickets (not closed)',
    admin: 'Full read, assign, reopen & manage',
  },
  {
    resource: 'Feedback (/feedback/{id})',
    customer: 'Read public · Post customer reply',
    engineer: 'Read all · Post public or internal note',
    admin: 'Read all · Post & moderate',
  },
  {
    resource: 'Audit History (/history/{id})',
    customer: 'Read own · Append created/reply',
    engineer: 'Read assigned · Append changes (immutable)',
    admin: 'Read all · Append only (no delete)',
  },
  {
    resource: 'Notifications (/notifications/{id})',
    customer: 'Read & mark own read only',
    engineer: 'Create for assigned ticket customers',
    admin: 'Create & oversee',
  },
  {
    resource: 'User PII (/users/{id}/private/info)',
    customer: 'Read & update own only',
    engineer: 'No access to other users',
    admin: 'Read & audit',
  },
  {
    resource: 'Engineer Registry (/engineers/{uid})',
    customer: 'No write access (no self-promotion)',
    engineer: 'Read own active flag',
    admin: 'Create, activate & deactivate',
  },
];

export function SecurityRulesView({ t }: SecurityRulesViewProps) {
  const [tab, setTab] = useState<'firestore' | 'storage'>('firestore');
  const [copied, setCopied] = useState(false);

  const activeContent = tab === 'firestore' ? FIRESTORE_RULES_CONTENT : STORAGE_RULES_CONTENT;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t.securityTitle}</h1>
        <p className="text-sm text-slate-600">{t.securitySubtitle}</p>
      </div>

      {/* RBAC Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">{t.rbacMatrixTitle}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-3 px-4 text-start">Collection</th>
                <th className="py-3 px-4 text-start">{t.roleCustomer}</th>
                <th className="py-3 px-4 text-start">{t.roleEngineer}</th>
                <th className="py-3 px-4 text-start">{t.roleAdmin}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {RBAC_ROWS.map((row) => (
                <tr key={row.resource}>
                  <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap" dir="ltr">
                    {row.resource}
                  </td>
                  <td className="py-3 px-4">{row.customer}</td>
                  <td className="py-3 px-4">{row.engineer}</td>
                  <td className="py-3 px-4">{row.admin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rules viewer */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setTab('firestore')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'firestore' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.firestoreRulesLabel}
            </button>
            <button
              type="button"
              onClick={() => setTab('storage')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'storage' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.storageRulesLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                {t.copied}
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                {t.copyFile}
              </>
            )}
          </button>
        </div>

        <div className="overflow-auto max-h-[520px] bg-[#0F172A] text-slate-100 p-4" dir="ltr">
          <pre className="text-xs leading-relaxed font-mono whitespace-pre">{activeContent}</pre>
        </div>
      </section>
    </div>
  );
}
