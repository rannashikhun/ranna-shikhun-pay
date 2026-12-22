import { formatContact } from '../auth-id';
import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, Crown, Phone, ShieldCheck } from 'lucide-react';
import { go } from '../App';
import { submitOrder, type MethodKey, type MethodName, type PayInfo, type Plan, type Profile } from '../data';
import bkashLogo from '../assets/bkash.png';
import nagadLogo from '../assets/nagad.png';
import rocketLogo from '../assets/rocket.png';
import bankLogo from '../assets/bank.png';

const LOGO: Record<MethodKey, string> = { bkash: bkashLogo, nagad: nagadLogo, rocket: rocketLogo, bank: bankLogo };
const COLOR: Record<MethodKey, string> = { bkash: '#E2136E', nagad: '#EC6A1C', rocket: '#8C3494', bank: '#1E3A8A' };
const LABEL: Record<MethodKey, string> = { bkash: 'বিকাশ (bKash)', nagad: 'নগদ (Nagad)', rocket: 'রকেট (Rocket)', bank: 'ব্যাংক ট্রান্সফার' };

export function PayView({ plan, profile, payInfo }: { plan: Plan; profile: Profile; payInfo: PayInfo }) {
  const methods = payInfo.methods;
  const [method, setMethod] = useState<MethodName>(methods[0]?.name || 'বিকাশ');
  const [sender, setSender] = useState('');
  const [txId, setTxId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (value: string) => {
    navigator.clipboard?.writeText(value.trim()).then(
      () => {
        setCopied(value);
        window.setTimeout(() => setCopied((c) => (c === value ? null : c)), 1500);
      },
      () => {}
    );
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const s = sender.trim();
    const t = txId.trim();
    if (!s && !t) return setError('প্রমাণ হিসেবে আপনার নম্বর অথবা ট্রানজেকশন আইডি (TxID), যেকোনো একটি লিখুন।');
    if (s && s.length < 6) return setError('সঠিক নম্বর লিখুন (কমপক্ষে ৬ অক্ষর)।');
    if (t && t.length < 3) return setError('সঠিক ট্রানজেকশন আইডি লিখুন।');
    if (s.length > 40 || t.length > 60) return setError('লেখাটি অনেক বড় হয়ে গেছে, আবার দেখে নিন।');
    setError(null);
    setBusy(true);
    try {
      await submitOrder({ profile, plan, method, senderNumber: s, transactionId: t });
      go({ page: 'done' });
    } catch {
      setError('জমা দেওয়া যায়নি। তথ্য দেখে আবার চেষ্টা করুন।');
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    'w-full h-11 pr-3 text-base bg-white border border-gray-200 rounded-xl placeholder:text-gray-400 placeholder:text-sm focus:outline-none focus:border-[color:var(--rs-primary)] focus:ring-4 focus:ring-[color:var(--rs-primary)]/10';

  const Step = ({ n, title, hint }: { n: string; title: string; hint?: string }) => (
    <div className="flex items-center gap-2.5 mb-3">
      <span className="w-7 h-7 rounded-full bg-white text-[color:var(--rs-primary)] text-sm font-bold flex items-center justify-center shadow-sm ring-1 ring-black/5 shrink-0">{n}</span>
      <div>
        <h2 className="text-sm sm:text-base font-bold leading-tight">{title}</h2>
        {hint && <p className="text-xs text-gray-500 mt-0.5">{hint}</p>}
      </div>
    </div>
  );

  return (
    <section className="max-w-[1000px] mx-auto px-4 sm:px-6 py-5 md:py-8">
      <div className="flex items-center gap-2 mb-4 md:mb-6">
        <button type="button" onClick={() => go({ page: 'plans' })} aria-label="সব প্ল্যানে ফিরুন" className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display-bn text-lg md:text-2xl font-bold leading-snug">{plan.name} প্ল্যান · পেমেন্ট</h1>
      </div>

      <div className="flex flex-col md:grid md:grid-cols-[300px_1fr] gap-4 md:gap-6 items-start">
        <aside className="w-full md:sticky md:top-20 rounded-2xl overflow-hidden bg-white shadow-[0_8px_28px_rgba(16,24,40,0.07)]">
          <div className="bg-gradient-to-br from-[color:var(--rs-primary)] to-[#2D6A3A] text-white px-5 py-5">
            <p className="flex items-center gap-1.5 font-display-bn text-xl font-bold">
              <Crown className="w-5 h-5 text-[#F4C430]" />
              {plan.name}
            </p>
            <p className="text-sm text-white/75">{plan.durationLabel}</p>
            <p className="text-3xl font-bold mt-3">{plan.priceLabel}</p>
          </div>
          <div className="px-5 py-4 text-sm space-y-2">
            <p className="text-gray-600">
              অ্যাকাউন্ট: <span className="font-semibold text-gray-900 break-all">{(profile.email && formatContact(profile.email)) || profile.displayName}</span>
            </p>
            <p className="flex items-start gap-2 text-xs text-gray-500 leading-relaxed pt-2 border-t border-dashed border-gray-200">
              <ShieldCheck className="w-4 h-4 text-[color:var(--rs-primary)] shrink-0" />
              তথ্য জমা দেওয়ার পর যাচাই শেষে এই অ্যাকাউন্টে প্রিমিয়াম চালু হবে।
            </p>
          </div>
        </aside>

        <div className="w-full space-y-3 md:space-y-4">
          <div className="rounded-2xl bg-[#FDF8FB] border border-dashed border-[#E9C9DA] p-3.5 sm:p-5">
            <Step n="১" title="এই নম্বরে টাকা পাঠান" hint="Send Money করুন" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {methods.length === 0 && (
                <p className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-white text-sm text-gray-600">টাকা পাঠানোর নম্বর এখনো দেওয়া হয়নি।</p>
              )}
              {methods.map((m) => (
                <div key={m.key} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${m.key === 'bank' ? 'sm:col-span-2 items-start' : ''}`}>
                  <img src={LOGO[m.key]} alt="" className="w-9 h-9 rounded-lg border border-gray-100 object-contain p-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold" style={{ color: COLOR[m.key] }}>{LABEL[m.key]}</p>
                    <p className={`${m.key === 'bank' ? 'text-sm whitespace-pre-line' : 'text-base tabular-nums'} font-bold break-words`}>{m.number}</p>
                  </div>
                  <button type="button" onClick={() => copy(m.number)} className="h-8 px-2.5 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-50 inline-flex items-center gap-1 shrink-0 cursor-pointer">
                    {copied === m.number ? <Check className="w-3.5 h-3.5 text-[color:var(--rs-primary)]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied === m.number ? 'কপি হয়েছে' : 'কপি'}
                  </button>
                </div>
              ))}
            </div>
            {payInfo.instructions && <p className="mt-2.5 text-xs text-gray-500 leading-relaxed">{payInfo.instructions}</p>}
          </div>

          <form onSubmit={submit} className="space-y-3 md:space-y-4">
            {methods.length > 0 && (
              <div className="rounded-2xl bg-[#F5F8FC] border border-dashed border-[#CFDCEB] p-3.5 sm:p-5">
                <Step n="২" title="যে মাধ্যমে টাকা পাঠিয়েছেন" />
                <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${methods.length}, minmax(0, 1fr))` }}>
                  {methods.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setMethod(m.name)}
                      className={`h-10 px-1 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        method === m.name ? 'bg-[color:var(--rs-primary)] text-white shadow-sm' : 'bg-white text-gray-700 shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                      }`}
                    >
                      <img src={LOGO[m.key]} alt="" className="w-5 h-5 rounded-[5px] bg-white object-contain" />
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-[#F4F9F5] border border-dashed border-[#C9DFCD] p-3.5 sm:p-5">
              <Step n="৩" title="টাকা পাঠানোর প্রমাণ" hint="নিচের যেকোনো একটি দিলেই হবে" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:gap-4">
                <label className="block min-w-0">
                  <span className="block text-xs sm:text-sm font-semibold text-gray-600 mb-1.5">আপনার {method} নম্বর</span>
                  <span className="relative block">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input type="tel" inputMode="tel" maxLength={40} value={sender} onChange={(e) => setSender(e.target.value)} placeholder="017XXXXXXXX" className={`${inputCls} pl-9`} />
                  </span>
                </label>
                <label className="block min-w-0">
                  <span className="block text-xs sm:text-sm font-semibold text-gray-600 mb-1.5">ট্রানজেকশন আইডি (TxID)</span>
                  <input type="text" maxLength={60} value={txId} onChange={(e) => setTxId(e.target.value)} placeholder="যেমন: BH89K2L01P" className={`${inputCls} pl-3`} />
                </label>
              </div>
            </div>

            {error && <div className="px-3.5 py-2.5 rounded-xl bg-red-50 text-sm text-red-700">{error}</div>}

            <button type="submit" disabled={busy} className="w-full h-12 rounded-xl bg-[color:var(--rs-primary)] hover:bg-[color:var(--rs-primary-dark)] text-white text-base font-bold flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(27,77,36,0.25)] cursor-pointer disabled:opacity-60">
              <CheckCircle2 className="w-5 h-5" />
              {busy ? 'জমা হচ্ছে...' : 'যাচাইয়ের জন্য জমা দিন'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
