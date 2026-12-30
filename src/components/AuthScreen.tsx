import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Globe, Headphones, ShieldCheck, Smartphone } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { AppLanguage } from '../types/helpdesk';
import { Translations } from '../i18n/translations';

interface AuthScreenProps {
  t: Translations;
  language: AppLanguage;
  onToggleLanguage: (lang: AppLanguage) => void;
}

export function AuthScreen({ t, language, onToggleLanguage }: AuthScreenProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setError(msg.includes('popup-closed') ? 'Sign-in window closed before completing.' : msg);
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <div className="flex-1 grid lg:grid-cols-12 items-stretch min-h-screen">
        {/* Left: Sign-in column */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:px-16">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-slate-900">
              <div className="w-9 h-9 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-lg font-bold tracking-tight whitespace-nowrap">{t.appName}</span>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0" role="group" aria-label="Language">
              <button
                type="button"
                onClick={() => onToggleLanguage('en')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage('ar')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'ar' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                العربية
              </button>
            </div>
          </div>

          <div className="max-w-md w-full mx-auto py-12 space-y-8">
            <div className="space-y-3">
              <h1
                className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {t.signInTitle}
              </h1>
              <p className="text-[15px] leading-relaxed text-slate-600">{t.signInSubtitle}</p>
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={signingIn}
                className="w-full flex items-center justify-center gap-3 px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                  />
                </svg>
                {signingIn ? t.signingIn : t.continueWithGoogle}
              </button>

              {error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5" role="alert">
                  {error}
                </p>
              )}

              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t.authNoteWeb}</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                  <Smartphone className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t.authNoteAndroid}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 gap-4 border-t border-slate-100 pt-5">
            <span>{t.appName}</span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              English · العربية (RTL)
            </span>
          </div>
        </div>

        {/* Right: Clean editorial workspace visual */}
        <div className="hidden lg:block lg:col-span-6 relative bg-slate-900 overflow-hidden">
          <img
            src="/src/assets/images/hero_helpdesk_banner_1798606420082.jpg"
            alt="Modern blue and white IT helpdesk workspace"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
          <div className="absolute bottom-10 inset-x-10 text-white space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight leading-snug max-w-md" style={{ textWrap: 'balance' }}>
              {language === 'ar'
                ? 'منصة دعم فني متكاملة مع تطبيق أندرويد أصلي'
                : 'Unified ticket workflows across web and native Android'}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-200">
              <span>Kotlin</span>
              <span aria-hidden="true">·</span>
              <span>Jetpack Compose</span>
              <span aria-hidden="true">·</span>
              <span>Material 3</span>
              <span aria-hidden="true">·</span>
              <span>Firebase Auth & Firestore</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
