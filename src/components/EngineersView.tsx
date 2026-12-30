import { FormEvent, useState } from 'react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { EngineerRecord, ID_PATTERN } from '../types/helpdesk';
import { Translations } from '../i18n/translations';
import { saveEngineerRecord } from '../lib/helpdeskService';

interface EngineersViewProps {
  engineers: EngineerRecord[];
  t: Translations;
}

export function EngineersView({ engineers, t }: EngineersViewProps) {
  const [uid, setUid] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [specialty, setSpecialty] = useState('Network & Security');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!ID_PATTERN.test(uid.trim())) {
      setError('Enter a valid Firebase User UID (alphanumeric, _ or -).');
      return;
    }
    setSaving(true);
    try {
      await saveEngineerRecord(
        {
          uid: uid.trim(),
          displayName: displayName.trim(),
          specialty: specialty.trim(),
          active: true,
        },
        false
      );
      setUid('');
      setDisplayName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save engineer.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (eng: EngineerRecord) => {
    await saveEngineerRecord(
      {
        uid: eng.uid,
        displayName: eng.displayName,
        specialty: eng.specialty,
        active: !eng.active,
      },
      true
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t.engineersTitle}</h1>
        <p className="text-sm text-slate-600">{t.engineersSubtitle}</p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-4 space-y-1.5">
          <label htmlFor="eng-uid" className="block text-xs font-medium text-slate-700">
            {t.engineerUid}
          </label>
          <input
            id="eng-uid"
            type="text"
            required
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            placeholder="e.g., 9xK2pL4mN8..."
            className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <label htmlFor="eng-name" className="block text-xs font-medium text-slate-700">
            {t.engineerName}
          </label>
          <input
            id="eng-name"
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Tariq Al-Mansoor"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <label htmlFor="eng-spec" className="block text-xs font-medium text-slate-700">
            {t.engineerSpecialty}
          </label>
          <input
            id="eng-spec"
            type="text"
            required
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            {t.addEngineer}
          </button>
        </div>

        {error && (
          <p className="md:col-span-12 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {engineers.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <ShieldCheck className="w-6 h-6 text-slate-400 mx-auto" aria-hidden="true" />
            <p className="text-sm text-slate-600">
              No additional engineers registered yet. Your Lead Engineer account has full access.
            </p>
          </div>
        ) : (
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 text-start">{t.engineerName}</th>
                <th className="py-3 px-4 text-start">{t.engineerSpecialty}</th>
                <th className="py-3 px-4 text-start">{t.engineerUid}</th>
                <th className="py-3 px-4 text-start">{t.ticketColStatus}</th>
                <th className="py-3 px-4 text-end"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {engineers.map((eng) => (
                <tr key={eng.uid} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-900">{eng.displayName}</td>
                  <td className="py-3 px-4 text-slate-600">{eng.specialty}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{eng.uid}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-medium ${
                        eng.active ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {eng.active ? t.active : t.inactive}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end">
                    <button
                      type="button"
                      onClick={() => handleToggle(eng)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 rounded-lg transition-colors cursor-pointer"
                    >
                      {eng.active ? t.deactivate : t.activate}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
