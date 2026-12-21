import { useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Crown, LogOut, Receipt } from 'lucide-react';
import { auth } from './firebase';
import { loadPayInfo, loadPlans, loadProfile, type PayInfo, type Plan, type Profile } from './data';
import { PlansView } from './views/PlansView';
import { LoginView } from './views/LoginView';
import { PayView } from './views/PayView';
import { DoneView } from './views/DoneView';
import { OrdersView } from './views/OrdersView';
import { NoProfileView } from './views/NoProfileView';

/** Pages, kept in the address after "#" so a refresh stays on the same page. */
type Route = { page: 'plans' } | { page: 'login'; next?: string } | { page: 'pay'; planId: string } | { page: 'done' } | { page: 'orders' };

function readRoute(): Route {
  const [page, arg] = window.location.hash.replace(/^#\/?/, '').split('/');
  if (page === 'login') return { page: 'login', next: arg };
  if (page === 'pay' && arg) return { page: 'pay', planId: arg };
  if (page === 'done') return { page: 'done' };
  if (page === 'orders') return { page: 'orders' };
  return { page: 'plans' };
}

export function go(route: Route) {
  const hash =
    route.page === 'plans'
      ? '#/'
      : route.page === 'login'
        ? `#/login${route.next ? `/${route.next}` : ''}`
        : route.page === 'pay'
          ? `#/pay/${route.planId}`
          : `#/${route.page}`;
  if (window.location.hash !== hash) window.location.hash = hash;
  window.scrollTo(0, 0);
}

export function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [payInfo, setPayInfo] = useState<PayInfo | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        setUser(u);
        setProfile(undefined);
        if (u) setProfile(await loadProfile(u.uid).catch(() => null));
        else setProfile(null);
      }),
    []
  );

  useEffect(() => {
    Promise.all([loadPlans(), loadPayInfo()])
      .then(([p, i]) => {
        setPlans(p);
        setPayInfo(i);
      })
      .catch(() => setLoadError(true));
  }, []);

  const refreshProfile = async () => {
    if (user) setProfile(await loadProfile(user.uid).catch(() => null));
  };

  let body: ReactNode;
  if (loadError) {
    body = <Message title="তথ্য আনা যায়নি" text="ইন্টারনেট সংযোগ দেখে পাতাটি আবার খুলুন।" />;
  } else if (!plans || !payInfo || user === undefined || (user && profile === undefined)) {
    body = <Message title="একটু অপেক্ষা করুন..." />;
  } else if (route.page === 'login') {
    body = user ? <Redirect to={route.next ? { page: 'pay', planId: route.next } : { page: 'plans' }} /> : <LoginView />;
  } else if (route.page === 'pay') {
    const plan = plans.find((p) => p.id === route.planId);
    if (!plan) body = <Redirect to={{ page: 'plans' }} />;
    else if (!user) body = <Redirect to={{ page: 'login', next: plan.id }} />;
    else if (!profile) body = <NoProfileView onRetry={refreshProfile} />;
    else body = <PayView plan={plan} profile={profile} payInfo={payInfo} />;
  } else if (route.page === 'done') {
    body = <DoneView />;
  } else if (route.page === 'orders') {
    if (!user) body = <Redirect to={{ page: 'login' }} />;
    else body = <OrdersView uid={user.uid} profile={profile ?? null} />;
  } else {
    body = <PlansView plans={plans} profile={profile ?? null} signedIn={!!user} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-3">
          <a href="#/" className="flex items-center gap-2 min-w-0">
            <img src={`${import.meta.env.BASE_URL}logo-icon.png`} alt="" className="w-8 h-8 object-contain" />
            <span className="font-display-bn text-lg font-bold text-[color:var(--rs-primary)] truncate">
              রান্না <span className="text-[color:var(--rs-accent)]">শিখুন</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#9A7209] bg-[#FFF6DB] px-2 py-0.5 rounded-full">
              <Crown className="w-3.5 h-3.5" /> প্রিমিয়াম
            </span>
          </a>
          <div className="ml-auto flex items-center gap-1">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => go({ page: 'orders' })}
                  className="h-9 px-3 rounded-lg text-sm font-semibold text-gray-600 hover:text-[color:var(--rs-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Receipt className="w-4 h-4" /> আমার পেমেন্ট
                </button>
                <button
                  type="button"
                  onClick={() => signOut(auth).then(() => go({ page: 'plans' }))}
                  aria-label="লগআউট"
                  title="লগআউট"
                  className="w-9 h-9 rounded-lg text-gray-500 hover:text-[color:var(--rs-accent)] inline-flex items-center justify-center cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => go({ page: 'login' })}
                className="h-9 px-4 rounded-lg text-sm font-bold text-white bg-[color:var(--rs-primary)] hover:bg-[color:var(--rs-primary-dark)] cursor-pointer"
              >
                লগইন
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{body}</main>
      <footer className="py-6 text-center text-xs text-gray-400">© রান্না শিখুন</footer>
    </div>
  );
}

function Redirect({ to }: { to: Route }) {
  useEffect(() => go(to), []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export function Message({ title, text }: { title: string; text?: string }) {
  return (
    <section className="max-w-md mx-auto px-4 py-20 text-center space-y-2">
      <h1 className="font-display-bn text-xl font-bold">{title}</h1>
      {text && <p className="text-sm text-gray-600 leading-relaxed">{text}</p>}
    </section>
  );
}
