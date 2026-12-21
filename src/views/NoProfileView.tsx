import { APP_LINK } from '../firebase';

export function NoProfileView({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
      <h1 className="font-display-bn text-xl font-bold">আগে অ্যাপে একবার লগইন করুন</h1>
      <p className="text-sm text-gray-600 leading-relaxed">
        এই অ্যাকাউন্ট দিয়ে রান্না শিখুন অ্যাপে এখনো লগইন করা হয়নি। অ্যাপে একবার লগইন করে এখানে ফিরে এসে আবার চেষ্টা করুন।
      </p>
      <div className="flex flex-col sm:flex-row gap-2 justify-center">
        <a href={APP_LINK} className="h-11 px-5 rounded-xl bg-[color:var(--rs-primary)] text-white text-sm font-bold inline-flex items-center justify-center">
          অ্যাপ খুলুন
        </a>
        <button type="button" onClick={onRetry} className="h-11 px-5 rounded-xl bg-white border border-gray-200 text-sm font-semibold cursor-pointer">
          আবার চেষ্টা করুন
        </button>
      </div>
    </section>
  );
}
