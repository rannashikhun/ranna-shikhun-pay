import { useState } from 'react';
import {
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { Lock, UserRound } from 'lucide-react';
import { looksLikePhone, resolveAuthIdentifier } from '../auth-id';
import { auth } from '../firebase';

const ERRORS: Record<string, string> = {
  'auth/invalid-credential': 'ইমেইল/মোবাইল নম্বর বা পাসওয়ার্ড মেলেনি।',
  'auth/wrong-password': 'ইমেইল/মোবাইল নম্বর বা পাসওয়ার্ড মেলেনি।',
  'auth/user-not-found': 'এই ইমেইল বা নম্বরে কোনো অ্যাকাউন্ট নেই। আগে অ্যাপে অ্যাকাউন্ট খুলুন।',
  'auth/invalid-email': 'সঠিক ইমেইল অথবা মোবাইল নম্বর লিখুন।',
  'auth/too-many-requests': 'অনেকবার চেষ্টা হয়েছে, একটু পরে আবার চেষ্টা করুন।',
  'auth/network-request-failed': 'ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
  'auth/popup-closed-by-user': 'Google লগইন বন্ধ করা হয়েছে।',
  'auth/unauthorized-domain': 'এই ঠিকানা থেকে Google লগইন এখনো চালু হয়নি। ইমেইল বা মোবাইল নম্বর দিয়ে লগইন করুন।',
};

const msg = (e: unknown) => ERRORS[(e as { code?: string })?.code || ''] || 'লগইন করা যায়নি, আবার চেষ্টা করুন।';

export function LoginView() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await fn();
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    'w-full h-11 pl-9 pr-3 text-base bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-[color:var(--rs-primary)] focus:ring-4 focus:ring-[color:var(--rs-primary)]/10';

  return (
    <section className="max-w-sm mx-auto px-4 py-10">
      <h1 className="font-display-bn text-2xl font-bold text-center">লগইন করুন</h1>
      <p className="text-sm text-gray-600 text-center mt-2 leading-relaxed">
        রান্না শিখুন অ্যাপের একই অ্যাকাউন্ট দিয়ে লগইন করুন। অ্যাকাউন্ট না থাকলে আগে অ্যাপে খুলে নিন।
      </p>

      <button
        type="button"
        disabled={busy}
        onClick={() => run(() => signInWithPopup(auth, new GoogleAuthProvider()))}
        className="mt-6 w-full h-12 rounded-xl bg-white border border-gray-200 text-base font-semibold flex items-center justify-center gap-2 hover:bg-gray-50 cursor-pointer disabled:opacity-60"
      >
        <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Google দিয়ে লগইন
      </button>

      <div className="flex items-center gap-3 my-5 text-xs text-gray-400">
        <span className="flex-1 h-px bg-gray-200" /> অথবা ইমেইল / মোবাইল নম্বর <span className="flex-1 h-px bg-gray-200" />
      </div>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const raw = email.trim();
          if (!raw.includes('@') && !looksLikePhone(raw)) {
            setError('সঠিক ইমেইল অথবা মোবাইল নম্বর লিখুন।');
            return;
          }
          run(() => signInWithEmailAndPassword(auth, resolveAuthIdentifier(raw).authEmail, password));
        }}
      >
        <div className="relative">
          <UserRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" inputMode="email" required autoComplete="username" placeholder="ইমেইল অথবা মোবাইল নম্বর" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="password" required autoComplete="current-password" placeholder="পাসওয়ার্ড" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
        </div>
        {error && <p className="px-3 py-2 rounded-xl bg-red-50 text-sm text-red-700">{error}</p>}
        {info && <p className="px-3 py-2 rounded-xl bg-[#F1F8F2] text-sm text-[color:var(--rs-primary)]">{info}</p>}
        <button type="submit" disabled={busy} className="w-full h-12 rounded-xl bg-[color:var(--rs-primary)] hover:bg-[color:var(--rs-primary-dark)] text-white text-base font-bold cursor-pointer disabled:opacity-60">
          {busy ? 'অপেক্ষা করুন...' : 'লগইন'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (!email.trim()) {
              setError('আগে আপনার ইমেইল লিখুন।');
              return;
            }
            if (!email.includes('@')) {
              setError('মোবাইল নম্বরের অ্যাকাউন্টের পাসওয়ার্ড ভুলে গেলে এডমিনের সাথে যোগাযোগ করুন।');
              return;
            }
            run(async () => {
              await sendPasswordResetEmail(auth, email.trim().toLowerCase());
              setInfo('পাসওয়ার্ড বদলানোর লিংক আপনার ইমেইলে পাঠানো হয়েছে।');
            });
          }}
          className="w-full text-sm text-gray-500 hover:text-[color:var(--rs-primary)] cursor-pointer"
        >
          পাসওয়ার্ড ভুলে গেছেন?
        </button>
      </form>
    </section>
  );
}
