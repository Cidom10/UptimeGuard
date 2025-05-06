// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import { doc, setDoc, serverTimestamp, getFirestore, query, collection, where, getDocs } from "firebase/firestore";
import { getAuth } from "@firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_APIKEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTHDOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECTID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGEBUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGINGSENDERID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

export let createUserDoc = async (user) => {
    const userRef = await doc(db, "USERS", user.uid);
    await setDoc(userRef, {
        email: user.email,
        createdAt: serverTimestamp(),
        plan: 'free'
    });
}

export let getUserDoc = async (user) => {
    const userRef = await doc(db, "USERS", user.uid);
    const userDoc = await getDoc(userRef);
    return userDoc.data();
}

export let createMonitorDoc = async (user, monitor) => {
    const monitorRef = await doc(db, "MONITORS", user.uid);
    await setDoc(monitorRef, {
        name: monitor.name,
        url: monitor.url,
        intervalMinutes: monitor.intervalMinutes,
        publicStatus: monitor.publicStatus,
        createdAt: serverTimestamp(),
        uid: user.uid,
        isUp: true
    });
}

export let getUserMonitors = async (user) => {
    let q = query(collection(db, "MONITORS"), where("uid", "==", user.uid));
    let snapshot = await getDocs(q);
    if (!snapshot.empty) {
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
        console.log(`No monitors found for user ${user.uid}`);
        return [];
    }
}