# রান্না শিখুন · প্রিমিয়াম পেমেন্ট সাইট

অ্যাপের বাইরে আলাদা ছোট সাইট। এখানে মানুষ রান্না শিখুন অ্যাপের একই অ্যাকাউন্টে লগইন করে প্ল্যান দেখে, বিকাশ/নগদ/রকেট/ব্যাংকে টাকা পাঠিয়ে নম্বর বা TxID জমা দেয়। জমা হলে "অ্যাপে ফিরে যান" বার্তা দেখায়।

- Firebase: অ্যাপের প্রজেক্ট `ranna-shikhun-app` (একই ইউজার)।
- প্ল্যান: `subscriptionPlans` (ফ্রি "বেসিক" প্ল্যান এখানে দেখায় না)।
- টাকা পাঠানোর নম্বর: `siteSettings/main` (বিকাশ, নগদ, নির্দেশনা) আর `siteSettings/siteExtras` (রকেট, ব্যাংক, কোনটা চালু)।
- জমা: `subscriptionOrders/{id}` (status `pending`) আর ব্যবহারকারীর নোটিফিকেশনে `payment_pending`। ডাটাবেসের বর্তমান রুলস এটা আগেই অনুমতি দেয়।
- যাচাই আর প্রিমিয়াম চালু করা অ্যাডমিন অ্যাপ থেকে: অর্ডার `active` করে `users/{uid}`-এ subscriptionPlan, subscriptionStatus `active`, subscriptionExpiresAt বসানো।
- যে অ্যাকাউন্ট দিয়ে অ্যাপে কখনো লগইন হয়নি, তাকে আগে অ্যাপে লগইন করতে বলে।

## চালু করা
1. GitHub Pages ফ্রিতে পেতে রিপো পাবলিক করতে হবে (অথবা অন্য হোস্ট, যেমন Cloudflare Pages / Netlify, `npm run build` → `dist`)।
2. Settings > Pages > Source: GitHub Actions। `main`-এ পুশ করলে `.github/workflows/pages.yml` সাইট বানিয়ে প্রকাশ করে।
3. নিজের সাবডোমেইন: Settings > Pages > Custom domain, DNS-এ CNAME, তারপর workflow-এ `BASE_PATH: /`।
4. Google লগইন চালাতে Firebase Console > Authentication > Settings > Authorized domains-এ সাইটের ডোমেইন যোগ করতে হবে। ইমেইল লগইন এটা ছাড়াই চলে।

## নিজের কম্পিউটারে
`npm install` তারপর `npm run dev`।
