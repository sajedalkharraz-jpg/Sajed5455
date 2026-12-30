import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Check, Copy, Download, FileCode2, FolderOpen } from 'lucide-react';
import { ANDROID_PROJECT_FILES, ProjectFile } from '../androidProject';
import { Translations } from '../i18n/translations';

interface AndroidProjectViewProps {
  t: Translations;
}

const GROUP_ORDER: ProjectFile['group'][] = [
  'Gradle & Config',
  'Core & Data',
  'Compose UI',
  'Resources (EN / AR)',
  'Firebase & Security',
];

const SETUP_STEPS = [
  'Extract DeskFlowHelpdesk-Android.zip and open the folder in Android Studio Ladybug (2024.2.1+).',
  'Add your Android app (package com.deskflow.helpdesk) in Firebase Console and place google-services.json in app/.',
  'Enable Authentication (Email/Password), Cloud Firestore, Firebase Storage, and Cloud Messaging.',
  'Deploy firestore.rules and storage.rules via Firebase CLI: firebase deploy --only firestore:rules,storage.',
  'Build app-debug.apk via Android Studio (Build → Build APK(s)) or push to GitHub to run the included Build Android APK workflow.',
];

export function AndroidProjectView({ t }: AndroidProjectViewProps) {
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/deskflow/helpdesk/data/FirebaseRepository.kt'
  );
  const [copied, setCopied] = useState(false);
  const [packaging, setPackaging] = useState(false);

  const selectedFile = useMemo(
    () => ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) || ANDROID_PROJECT_FILES[0],
    [selectedPath]
  );

  const groupedFiles = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      files: ANDROID_PROJECT_FILES.filter((f) => f.group === group),
    }));
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadZip = async () => {
    setPackaging(true);
    try {
      const zip = new JSZip();
      const root = zip.folder('DeskFlowHelpdesk');
      if (!root) return;
      for (const file of ANDROID_PROJECT_FILES) {
        root.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'DeskFlowHelpdesk-Android.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } finally {
      setPackaging(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t.androidTitle}</h1>
          <p className="text-sm text-slate-600">
            {t.androidSubtitle}{' '}
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              ({ANDROID_PROJECT_FILES.length} {t.filesCount})
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={packaging}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          {packaging ? t.downloadingZip : t.downloadZip}
        </button>
      </div>

      {/* Setup steps strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">{t.setupChecklistTitle}</h2>
        <ol className="grid grid-cols-1 md:grid-cols-5 gap-4 text-xs text-slate-600 leading-relaxed">
          {SETUP_STEPS.map((step, idx) => (
            <li key={step} className="space-y-1">
              <span className="font-mono font-semibold text-blue-700 tabular-nums">0{idx + 1}.</span>
              <p>{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Explorer & code viewer */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-e border-slate-200 max-h-[580px] overflow-y-auto p-3 space-y-4 bg-slate-50/60">
          {groupedFiles.map(({ group, files }) => (
            <div key={group} className="space-y-1">
              <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-500">
                <FolderOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{group}</span>
              </div>
              <div className="space-y-0.5">
                {files.map((file) => {
                  const shortName = file.path.split('/').pop() || file.path;
                  const active = file.path === selectedFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-start text-xs rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-700 text-white font-medium'
                          : 'text-slate-700 hover:bg-slate-200/70'
                      }`}
                      title={file.path}
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
                      <span className="truncate font-mono">{shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        <div className="lg:col-span-8 flex flex-col min-w-0">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-white">
            <span className="font-mono text-xs text-slate-600 truncate" dir="ltr">
              {selectedFile.path}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
          <div className="overflow-auto max-h-[532px] bg-[#0F172A] text-slate-100 p-4" dir="ltr">
            <pre className="text-xs leading-relaxed font-mono whitespace-pre">{selectedFile.content}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
