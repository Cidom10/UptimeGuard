// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import { doc, addDoc, setDoc, serverTimestamp, getFirestore, query, collection, where, getDocs, orderBy, deleteDoc } from "firebase/firestore";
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
    const slug = monitor.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    const monitorRef = collection(db, "MONITORS");
    await addDoc(monitorRef, {
        name: monitor.name,
        url: monitor.url,
        intervalMinutes: monitor.intervalMinutes,
        publicStatus: monitor.publicStatus,
        createdAt: serverTimestamp(),
        uid: user.uid,
        isUp: true,
        isPaused: false,
        slug: slug,
    });
}

export let deleteMonitorDoc = async (id) => {
    const monitorRef = doc(db, "MONITORS", id);
    await deleteDoc(monitorRef);
}
export let updateMonitorDoc = async (id, monitor) => {
    const monitorRef = doc(db, "MONITORS", id);
    await setDoc(monitorRef, {
        name: monitor.name,
        url: monitor.url,
        intervalMinutes: monitor.intervalMinutes,
        publicStatus: monitor.publicStatus,
        isPaused: monitor.isPaused,
        updatedAt: serverTimestamp(),
    }, { merge: true });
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

export let getMonitorBySlug = async (slug) => {
    let q = query(collection(db, "MONITORS"), where("slug", "==", slug));
    let snapshot = await getDocs(q);
    if (!snapshot.empty) {
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))[0];
    } else {
        console.log(`No monitor found with slug ${slug}`);
        return null;
    }
}

export let getMonitorLogs = async (id) => {
    let q = query(collection(db, "MONITOR_LOGS"), where("monitorId", "==", id), orderBy("timestamp", "desc"));
    let snapshot = await getDocs(q);
    if (!snapshot.empty) {
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } else {
        console.log(`No logs found for monitor ${id}`);
        return [];
    }
}