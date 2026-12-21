/**
 * The same Firebase project as the রান্না শিখুন app (ranna-shikhun-app), so
 * the app's accounts sign in here unchanged. These are public web settings,
 * not secrets; the database rules decide what each person may read or write.
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: 'ranna-shikhun-app',
  appId: '1:236481050131:web:746ceb2ab90f86ca7431e6',
  apiKey: 'AIzaSyB3iHrOF_5K7v-Wj440M7oAYhN5ZnEEAjI',
  authDomain: 'ranna-shikhun-app.firebaseapp.com',
  storageBucket: 'ranna-shikhun-app.firebasestorage.app',
  messagingSenderId: '236481050131',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/** Opens the Android app (its "rannashikhun" link). */
export const APP_LINK = 'rannashikhun://';
