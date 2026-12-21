import { Clock, Smartphone } from 'lucide-react';
import { go } from '../App';
import { APP_LINK } from '../firebase';

export function DoneView() {
  return (
    <section className="max-w-md mx-auto px-4 py-14">
      <div className="p-6 rounded-3xl bg-white shadow-[0_8px_28px_rgba(16,24,40,0.07)] text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#FFF6DB] text-[#9A7209] flex items-center justify-center">
          <Clock className="w-7 h-7" />
        </div>
        <h1 className="font-display-bn text-xl font-bold">পেমেন্টের তথ্য জমা হয়েছে</h1>
        <p className="text-sm text-gray-700 leading-relaxed">
          যাচাই শেষ হলেই আপনার অ্যাকাউন্টে প্রিমিয়াম চালু হয়ে যাবে, অ্যাপের নোটিফিকেশনেও জানতে পারবেন। এই পাতার কাজ শেষ, এখন অ্যাপে ফিরে যান।
        </p>
        <a href={APP_LINK} className="h-12 w-full rounded-xl bg-[color:var(--rs-primary)] hover:bg-[color:var(--rs-primary-dark)] text-white text-base font-bold inline-flex items-center justify-center gap-2">
          <Smartphone className="w-5 h-5" /> অ্যাপে ফিরে যান
        </a>
        <button type="button" onClick={() => go({ page: 'orders' })} className="text-sm text-gray-500 hover:text-[color:var(--rs-primary)] cursor-pointer">
          আমার পেমেন্টগুলো দেখুন
        </button>
      </div>
    </section>
  );
}
