import { BadgeCheck, BookOpen, Check, Crown, Smartphone, Sparkles, Tv } from 'lucide-react';
import { go } from '../App';
import { bn, dateBn, planMonths, premiumActive, type Plan, type Profile } from '../data';

const ACCENT: Record<Plan['accentColor'], { head: string; check: string; button: string; soft: string }> = {
  green: {
    head: 'bg-gradient-to-br from-[#143A1B] via-[#1B4D24] to-[#2E7A3A]',
    check: 'text-[color:var(--rs-primary)]',
    button: 'bg-[color:var(--rs-primary)] hover:bg-[color:var(--rs-primary-dark)]',
    soft: 'bg-[#F1F8F2] text-[color:var(--rs-primary)]',
  },
  gold: {
    head: 'bg-gradient-to-br from-[#A87908] via-[#C69214] to-[#E2B73B]',
    check: 'text-[#C69214]',
    button: 'bg-[#C69214] hover:bg-[#A97C0F]',
    soft: 'bg-[#FFF7E0] text-[#946A06]',
  },
  red: {
    head: 'bg-gradient-to-br from-[#8E1916] via-[#B92B27] to-[#D14E28]',
    check: 'text-[color:var(--rs-accent)]',
    button: 'bg-[color:var(--rs-accent)] hover:bg-[#9E1C19]',
    soft: 'bg-[#FDEEEC] text-[#9E1C19]',
  },
};

const perMonth = (p: Plan) => Math.round(p.priceAmount / planMonths(p.durationDays));

/** Extra lines from the admin app, minus the ones the card already says from the plan's numbers. */
function extraFeatures(p: Plan): string[] {
  return p.features.filter((f) => !/বিজ্ঞাপন|রেসিপি|মাস|বছর|দিন|মেয়াদ/.test(f)).slice(0, 2);
}

export function PlansView({ plans, profile, signedIn }: { plans: Plan[]; profile: Profile | null; signedIn: boolean }) {
  const active = premiumActive(profile);
  // The monthly price to compare savings against: the dearest price per month among the plans.
  const base = Math.max(...plans.map(perMonth));
  // The plan with the lowest price per month gets the "best value" ribbon, when there is more than one plan.
  const best = plans.length > 1 ? plans.reduce((a, b) => (perMonth(b) < perMonth(a) ? b : a)) : null;

  return (
    <section className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#FFF7E0] text-[#946A06]">
          <Sparkles className="w-3.5 h-3.5" /> রান্না শিখুন প্রিমিয়াম
        </p>
        <h1 className="font-display-bn text-2xl sm:text-4xl font-bold mt-3 leading-snug">
          বিজ্ঞাপন ছাড়া, মন দিয়ে রান্না শিখুন
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-3 leading-relaxed">
          রান্না শিখুন অ্যাপে যে অ্যাকাউন্টে লগইন করেন, সেটি দিয়েই এখানে লগইন করুন। পেমেন্ট যাচাই হলেই ওই অ্যাকাউন্টে বিজ্ঞাপন বন্ধ হবে আর প্রিমিয়াম রেসিপি খুলে যাবে।
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto mb-10">
        {[
          { icon: Tv, title: 'কোনো বিজ্ঞাপন নেই', text: 'রেসিপি পড়ার মাঝে আর বিজ্ঞাপন আসবে না' },
          { icon: BookOpen, title: 'প্রিমিয়াম রেসিপি', text: 'বিশেষ রেসিপিগুলো সরাসরি খুলবে' },
          { icon: BadgeCheck, title: 'একই অ্যাকাউন্টে', text: 'অ্যাপের অ্যাকাউন্টেই চালু হবে' },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-gray-100 shadow-[0_4px_16px_rgba(16,24,40,0.05)]">
            <span className="w-9 h-9 rounded-xl bg-[#F1F8F2] text-[color:var(--rs-primary)] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-gray-800">{title}</span>
              <span className="block text-xs text-gray-500 mt-0.5 leading-relaxed">{text}</span>
            </span>
          </div>
        ))}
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

      <div
        className={`grid grid-cols-1 gap-5 items-stretch mx-auto ${
          plans.length >= 4
            ? 'sm:grid-cols-2 lg:grid-cols-4'
            : plans.length === 3
              ? 'md:grid-cols-3 max-w-5xl'
              : plans.length === 2
                ? 'md:grid-cols-2 max-w-3xl'
                : 'max-w-sm'
        }`}
      >
        {plans.map((plan) => {
          const a = ACCENT[plan.accentColor];
          const isBest = best?.id === plan.id;
          const monthly = perMonth(plan);
          const months = planMonths(plan.durationDays);
          const save = base > 0 && months > 1 ? Math.round((1 - monthly / base) * 100) : 0;
          const lines = [
            'পুরো অ্যাপে কোনো বিজ্ঞাপন নেই',
            `${bn(plan.recipeLimit)}টি প্রিমিয়াম রেসিপি খোলার সুযোগ`,
            `${plan.durationLabel} মেয়াদ`,
            ...extraFeatures(plan),
          ];
          return (
            <article
              key={plan.id}
              className={`relative rounded-3xl overflow-hidden bg-white flex flex-col transition-transform ${
                isBest
                  ? 'ring-2 ring-[#C69214] shadow-[0_14px_40px_rgba(198,146,20,0.22)] lg:-translate-y-2'
                  : 'border border-gray-200 shadow-[0_8px_28px_rgba(16,24,40,0.07)]'
              }`}
            >
              <div className={`${a.head} text-white px-5 pt-5 pb-6`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display-bn text-lg font-bold flex items-center gap-2">
                    <Crown className="w-5 h-5 text-[#FFE9A8]" />
                    {plan.name}
                  </p>
                  {isBest ? (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-[#946A06] whitespace-nowrap">
                      সবচেয়ে সাশ্রয়ী
                    </span>
                  ) : save > 0 ? (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/20 whitespace-nowrap">
                      {bn(save)}% সাশ্রয়
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 flex items-end gap-1.5">
                  <span className="text-4xl font-bold leading-none">৳{bn(plan.priceAmount)}</span>
                  <span className="text-sm text-white/80 pb-0.5">/ {plan.durationLabel}</span>
                </p>
                <p className="text-sm text-white/85 mt-2">
                  {months > 1 ? `মাসে মাত্র ${bn(monthly)} টাকা` : 'প্রতি মাসে নবায়ন করুন'}
                  {isBest && save > 0 ? ` · ${bn(save)}% সাশ্রয়` : ''}
                </p>
              </div>
              <div className="p-5 flex-1 flex flex-col gap-4">
                {plan.subtitle && (
                  <p className={`text-xs font-semibold px-3 py-1.5 rounded-lg self-start ${a.soft}`}>{plan.subtitle}</p>
                )}
                <ul className="space-y-2.5 text-sm text-gray-700">
                  {lines.map((f) => (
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

      <p className="mt-8 text-center text-xs text-gray-500 leading-relaxed max-w-xl mx-auto">
        প্রতিটি প্ল্যান একবারের পেমেন্ট, নিজে থেকে আবার টাকা কাটা হয় না। মেয়াদ শেষ হলে অ্যাপ আগের মতো বিজ্ঞাপনসহ চলবে।
      </p>
      <p className="mt-3 text-center text-xs text-gray-500 flex items-center justify-center gap-1.5">
        <Smartphone className="w-4 h-4" /> রেসিপি পড়া যায় রান্না শিখুন অ্যাপে।
      </p>
    </section>
  );
}
