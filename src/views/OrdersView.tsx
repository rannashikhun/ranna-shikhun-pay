import { useEffect, useState } from 'react';
import { Crown } from 'lucide-react';
import { bn, dateBn, loadMyOrders, premiumActive, type Order, type Profile } from '../data';
import { Message } from '../App';

const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: 'যাচাই চলছে', cls: 'bg-[#FFF6DB] text-[#9A7209]' },
  active: { label: 'চালু হয়েছে', cls: 'bg-[#F1F8F2] text-[color:var(--rs-primary)]' },
  approved: { label: 'চালু হয়েছে', cls: 'bg-[#F1F8F2] text-[color:var(--rs-primary)]' },
  rejected: { label: 'বাতিল', cls: 'bg-red-50 text-red-700' },
  expired: { label: 'মেয়াদ শেষ', cls: 'bg-gray-100 text-gray-600' },
};

export function OrdersView({ uid, profile }: { uid: string; profile: Profile | null }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    loadMyOrders(uid).then(setOrders).catch(() => setFailed(true));
  }, [uid]);

  if (failed) return <Message title="তথ্য আনা যায়নি" text="একটু পরে আবার চেষ্টা করুন।" />;
  if (!orders) return <Message title="একটু অপেক্ষা করুন..." />;

  const active = premiumActive(profile);
  return (
    <section className="max-w-xl mx-auto px-4 py-8 space-y-4">
      <h1 className="font-display-bn text-2xl font-bold">আমার পেমেন্ট</h1>
      <div className={`p-4 rounded-2xl flex items-center gap-3 ${active ? 'bg-[#F1F8F2]' : 'bg-white border border-gray-100'}`}>
        <Crown className={`w-5 h-5 ${active ? 'text-[#C69214]' : 'text-gray-400'}`} />
        <p className="text-sm text-gray-700">
          {active
            ? `প্রিমিয়াম চালু আছে${profile?.subscriptionExpiresAt ? `, মেয়াদ ${dateBn(profile.subscriptionExpiresAt)} পর্যন্ত` : ''}।`
            : 'এই অ্যাকাউন্টে এখন প্রিমিয়াম চালু নেই।'}
        </p>
      </div>
      {orders.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">এখনো কোনো পেমেন্ট জমা দেননি।</p>
      ) : (
        <ul className="space-y-2">
          {orders.map((o) => {
            const s = STATUS[o.status] || { label: o.status, cls: 'bg-gray-100 text-gray-600' };
            return (
              <li key={o.id} className="p-4 rounded-2xl bg-white border border-gray-100 flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{o.planName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {bn(o.amount)} টাকা · {o.paymentMethod} · {dateBn(o.createdAt)}
                  </p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.cls}`}>{s.label}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
