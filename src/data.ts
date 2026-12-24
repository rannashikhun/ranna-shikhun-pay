import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const BN = '০১২৩৪৫৬৭৮৯';
export const bn = (v: number | string) => String(v).replace(/\d/g, (d) => BN[Number(d)]);

export type PlanTier = 'basic' | 'standard' | 'pro';

export interface Plan {
  id: string;
  name: string;
  tier: PlanTier;
  priceLabel: string;
  priceAmount: number;
  durationLabel: string;
  durationDays: number;
  recipeLimit: number;
  subtitle: string;
  features: string[];
  accentColor: 'green' | 'gold' | 'red';
  orderIndex: number;
}

export interface Profile {
  uid: string;
  displayName: string;
  email: string;
  subscriptionPlan?: PlanTier;
  subscriptionStatus?: string;
  subscriptionExpiresAt?: Timestamp;
}

export interface Order {
  id: string;
  planName: string;
  amount: number;
  paymentMethod: string;
  status: string;
  createdAt?: Timestamp;
}

export type MethodKey = 'bkash' | 'nagad' | 'rocket' | 'bank';
export type MethodName = 'বিকাশ' | 'নগদ' | 'রকেট' | 'ব্যাংক';

export interface PayInfo {
  /** Methods turned on, with the number (or bank details) to send money to. */
  methods: { key: MethodKey; name: MethodName; number: string }[];
  instructions: string;
}

const NAMES: Record<MethodKey, MethodName> = { bkash: 'বিকাশ', nagad: 'নগদ', rocket: 'রকেট', bank: 'ব্যাংক' };

const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** "১ মাস", "৩ মাস", "১ বছর" from a plan's length in days. */
export function durationText(days: number): string {
  if (days >= 360) {
    const y = Math.round(days / 365) || 1;
    return `${bn(y)} বছর`;
  }
  if (days >= 28) return `${bn(Math.round(days / 30) || 1)} মাস`;
  return `${bn(days)} দিন`;
}

/** Whole months in a plan (at least 1), for the price per month. */
export const planMonths = (days: number) => Math.max(1, Math.round(days / 30.4));

/** The plans shown when the plan list can't be read or holds no paid plan. Same ids as in subscriptionPlans. */
export const DEFAULT_PLANS: Plan[] = [
  { id: 'standard', name: 'মাসিক', tier: 'standard', priceAmount: 49, durationDays: 30, recipeLimit: 10, accentColor: 'green', orderIndex: 2 },
  { id: 'quarterly', name: '৩ মাসের', tier: 'standard', priceAmount: 129, durationDays: 90, recipeLimit: 30, accentColor: 'gold', orderIndex: 3 },
  { id: 'pro', name: '৬ মাসের', tier: 'pro', priceAmount: 239, durationDays: 180, recipeLimit: 60, accentColor: 'red', orderIndex: 4 },
  { id: 'yearly', name: 'বার্ষিক', tier: 'pro', priceAmount: 399, durationDays: 365, recipeLimit: 150, accentColor: 'gold', orderIndex: 5 },
].map((p) => ({
  ...(p as Omit<Plan, 'priceLabel' | 'durationLabel' | 'subtitle' | 'features'>),
  priceLabel: `${bn(p.priceAmount)} টাকা`,
  durationLabel: durationText(p.durationDays),
  subtitle: '',
  features: [],
}));

/** Paid plans only (the free plan needs nothing here), in their set order. */
export async function loadPlans(): Promise<Plan[]> {
  const snap = await getDocs(collection(db, 'subscriptionPlans')).catch(() => null);
  const plans = (snap?.docs || [])
    .map((d) => {
      const x = d.data();
      const priceAmount = num(x.priceAmount);
      const durationDays = num(x.durationDays, 30);
      return {
        id: d.id,
        name: str(x.name),
        tier: (['basic', 'standard', 'pro'].includes(x.tier) ? x.tier : 'standard') as PlanTier,
        // Worked out from the numbers, so a price or length changed in the admin app never shows an old label.
        priceLabel: `${bn(priceAmount)} টাকা`,
        priceAmount,
        durationLabel: durationText(durationDays),
        durationDays,
        recipeLimit: num(x.recipeLimit, x.tier === 'pro' ? 25 : 10),
        subtitle: str(x.subtitle),
        features: Array.isArray(x.features) ? x.features.map(str).filter(Boolean) : [],
        accentColor: (['green', 'gold', 'red'].includes(x.accentColor) ? x.accentColor : 'green') as Plan['accentColor'],
        orderIndex: num(x.orderIndex),
        isActive: x.isActive !== false,
      };
    })
    .filter((p) => p.isActive && p.tier !== 'basic' && p.priceAmount > 0)
    .sort((a, b) => a.orderIndex - b.orderIndex || a.durationDays - b.durationDays);
  return plans.length ? plans : DEFAULT_PLANS;
}

/** Where to send money: bKash and Nagad numbers from siteSettings/main, Rocket and bank from siteSettings/siteExtras. */
export async function loadPayInfo(): Promise<PayInfo> {
  const [mainSnap, extrasSnap] = await Promise.all([
    getDoc(doc(db, 'siteSettings', 'main')).catch(() => null),
    getDoc(doc(db, 'siteSettings', 'siteExtras')).catch(() => null),
  ]);
  const main = mainSnap?.data() || {};
  const extras = extrasSnap?.data() || {};
  let on: Record<string, unknown> = {};
  try {
    const packed = JSON.parse(str(extras.robotsTxtExtra) || '{}');
    if (packed && typeof packed.m === 'object') on = packed.m;
  } catch {
    on = {};
  }
  const isOn = (k: string) => !(on[k] === 0 || on[k] === false);
  const all: { key: MethodKey; flag: string; number: string }[] = [
    { key: 'bkash', flag: 'bk', number: str(main.paymentBkashNumber) },
    { key: 'nagad', flag: 'ng', number: str(main.paymentNagadNumber) },
    // siteExtras keeps the Rocket number in paymentBkashNumber and bank details in paymentInstructions.
    { key: 'rocket', flag: 'rk', number: str(extras.paymentBkashNumber) },
    { key: 'bank', flag: 'bn', number: str(extras.paymentInstructions) },
  ];
  return {
    methods: all
      .filter((m) => isOn(m.flag) && m.number.trim())
      .map((m) => ({ key: m.key, name: NAMES[m.key], number: m.number.trim() })),
    instructions: str(main.paymentInstructions),
  };
}

/** The account's profile. Null when the person has never opened the app with this account. */
export async function loadProfile(uid: string): Promise<Profile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const x = snap.data();
  return {
    uid,
    displayName: str(x.displayName) || 'ব্যবহারকারী',
    email: str(x.email),
    subscriptionPlan: x.subscriptionPlan,
    subscriptionStatus: x.subscriptionStatus,
    subscriptionExpiresAt: x.subscriptionExpiresAt,
  };
}

export async function loadMyOrders(uid: string): Promise<Order[]> {
  const snap = await getDocs(query(collection(db, 'subscriptionOrders'), where('userId', '==', uid)));
  return snap.docs
    .map((d) => {
      const x = d.data();
      return {
        id: d.id,
        planName: str(x.planName),
        amount: num(x.amount),
        paymentMethod: str(x.paymentMethod),
        status: str(x.status),
        createdAt: x.createdAt,
      };
    })
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

/**
 * Saves a payment for the admin to check (status "pending"), with a notice in
 * the account's notifications. The admin turns premium on after checking it.
 * Same fields as the old website's checkout, which the database rules expect.
 */
export async function submitOrder(params: {
  profile: Profile;
  plan: Plan;
  method: MethodName;
  senderNumber: string;
  transactionId: string;
}): Promise<string> {
  const { profile, plan, method } = params;
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const notifId = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const sender = params.senderNumber.trim();
  const tx = params.transactionId.trim();
  const proof = [sender && `প্রেরক: ${sender}`, tx && `TxID: ${tx}`].filter(Boolean).join(' · ');

  const batch = writeBatch(db);
  batch.set(doc(db, 'subscriptionOrders', orderId), {
    userId: profile.uid,
    userEmail: profile.email,
    userName: profile.displayName,
    planId: plan.id,
    planName: plan.name,
    planTier: plan.tier,
    durationDays: plan.durationDays,
    recipeLimit: plan.recipeLimit,
    amount: plan.priceAmount,
    paymentMethod: method,
    senderNumber: sender,
    transactionId: tx,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'users', profile.uid, 'notifications', notifId), {
    type: 'payment_pending',
    title: 'পেমেন্ট যাচাইয়ের জন্য জমা হয়েছে',
    message: `${plan.name} (${plan.priceAmount} টাকা) · ${proof || 'ভেরিফিকেশন তথ্য'} যাচাইয়ের অপেক্ষায় আছে।`,
    orderId,
    isRead: false,
    createdAt: serverTimestamp(),
  });
  await batch.commit();
  return orderId;
}


export function dateBn(t?: Timestamp): string {
  const d = t?.toDate?.();
  if (!d) return '';
  return bn(`${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`);
}

export function premiumActive(p: Profile | null): boolean {
  if (!p || (p.subscriptionPlan !== 'standard' && p.subscriptionPlan !== 'pro')) return false;
  if (p.subscriptionStatus !== 'active') return false;
  const exp = p.subscriptionExpiresAt?.toMillis?.();
  return !exp || exp > Date.now();
}
