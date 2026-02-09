import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: 'AIzaSyDQK4iOQUaAOzl2uV9GJoVvJ0JTh6HUVKA',
  authDomain: 'a-plus-vid-test.firebaseapp.com',
  databaseURL: 'https://a-plus-vid-test-default-rtdb.firebaseio.com',
  projectId: 'a-plus-vid-test',
  storageBucket: 'a-plus-vid-test.firebasestorage.app',
  messagingSenderId: '132411061304',
  appId: '1:132411061304:web:a02a62fc736a96c21022cd',
  measurementId: 'G-BWQ0YH9BGC',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);
