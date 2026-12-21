import { Check, Crown, Smartphone } from 'lucide-react';
import { go } from '../App';
import { bn, dateBn, premiumActive, type Plan, type Profile } from '../data';

const ACCENT: Record<Plan['accentColor'], { head: string; border: string; check: string; button: string }> = {
  green: {
    head: 'bg-gradient-to-r from-[#143A1B] via-[#1B4D24] to-[#266832]',
    border: 'border-[color:var(--rs-primary)]',
    check: 'text-[color:var(--rs-primary)]',
    button: 'bg-[color:var(--rs-primary)] hover:bg-[color:var(--rs-primary-dark)]',
  },
  gold: {
    head: 'bg-gradient-to-r from-[#B8860B] via-[#CFA021] to-[#E2B73B]',
    border: 'border-[color:var(--rs-gold)]',
    check: 'text-[#C69214]',
    button: 'bg-[#C69214] hover:bg-[#A97C0F]',
  },
  red: {
    head: 'bg-gradient-to-r from-[#9E1C19] via-[#B92B27] to-[#D14E28]',
    border: 'border-[color:var(--rs-accent)]',
    check: 'text-[color:var(--rs-accent)]',
    button: 'bg-[color:var(--rs-accent)] hover:bg-[#9E1C19]',
  },
};

export function PlansView({ plans, profile, signedIn }: { plans: Plan[]; profile: Profile | null; signedIn: boolean }) {
  const active = premiumActive(profile);
  return (
    <section className="max-w-5xl mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-8">
        <h1 className="font-display-bn text-2xl sm:text-3xl font-bold">প্রিমিয়াম প্ল্যান</h1>
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">
          রান্না শিখুন অ্যাপের যে অ্যাকাউন্টে লগইন করেন, সেটি দিয়েই এখানে লগইন করুন। পেমেন্ট যাচাই হলে ওই অ্যাকাউন্টে প্রিমিয়াম রেসিপি খুলে যাবে আর বিজ্ঞাপন থাকবে না।
        </p>
      </div>

      {active && profile && (
        <div className="max-w-xl mx-auto mb-8 p-4 rounded-2xl bg-[#F1F8F2] border border-[color:var(--rs-primary)]/20 flex items-start gap-3">
          <Crown className="w-5 h-5 text-[#C69214] shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700 leading-relaxed">
            আপনার অ্যাকাউন্টে প্রিমিয়াম চালু আছে
            {profile.subscriptionExpiresAt ? `, মেয়াদ ${dateBn(profile.subscriptionExpiresAt)} পর্যন্ত` : ''}। মেয়াদ বাড়াতে নিচের যেকোনো প্ল্যান নিতে পারেন।
          </p>
        </div>
      )}

      <div className={`grid grid-cols-1 gap-6 items-stretch max-w-3xl mx-auto ${plans.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {plans.map((plan) => {
          const a = ACCENT[plan.accentColor];
          return (
            <article key={plan.id} className={`rounded-3xl overflow-hidden bg-white border-2 ${a.border} shadow-[0_8px_28px_rgba(16,24,40,0.07)] flex flex-col`}>
              <div className={`${a.head} text-white px-6 py-5`}>
                <p className="font-display-bn text-xl font-bold flex items-center gap-2">
                  <Crown className="w-5 h-5 text-[#FFE9A8]" />
                  {plan.name}
                </p>
                <p className="text-3xl font-bold mt-2">{plan.priceLabel}</p>
                <p className="text-sm text-white/80 mt-1">{plan.durationLabel}</p>
              </div>
              <div className="p-6 flex-1 flex flex-col gap-4">
                {plan.subtitle && <p className="text-sm font-semibold text-gray-700">{plan.subtitle}</p>}
                <ul className="space-y-2.5 text-sm text-gray-700">
                  {(plan.features.length
                    ? plan.features
                    : [`${bn(plan.recipeLimit)}টি প্রিমিয়াম রেসিপি`, 'কোনো বিজ্ঞাপন নেই', `${bn(plan.durationDays)} দিনের মেয়াদ`]
                  ).map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className={`w-4 h-4 mt-0.5 shrink-0 ${a.check}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => go(signedIn ? { page: 'pay', planId: plan.id } : { page: 'login', next: plan.id })}
                  className={`mt-auto h-12 rounded-xl text-white text-base font-bold cursor-pointer transition-colors ${a.button}`}
                >
                  এই প্ল্যানটি নিন
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-gray-500 flex items-center justify-center gap-1.5">
        <Smartphone className="w-4 h-4" /> রেসিপি পড়া যায় রান্না শিখুন অ্যাপে।
      </p>
    </section>
  );
}
