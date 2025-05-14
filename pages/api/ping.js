import { db } from '../../firebase';
import { getDocs, collection, doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';

export default async function GET() {
    try {
        const snapshot = await getDocs(collection(db, 'MONITORS'));

        for (const docSnap of snapshot.docs) {
            const monitor = docSnap.data();
            const ref = doc(db, 'MONITORS', docSnap.id);
            const logRef = doc(collection(db, 'monitorLogs'));

            const now = Date.now();
            const lastChecked = monitor.lastChecked?.toMillis?.() || 0;
            const interval = monitor.intervalMinutes || 5;
            const nextPingDue = lastChecked + interval * 60 * 1000;

            if (now < nextPingDue) {
                continue;
            }

            let isUp = false;
            let responseTime = null;
            const start = Date.now();

            try {
                const res = await fetch(monitor.url, { method: 'GET', timeout: 8000 });
                responseTime = Date.now() - start;
                isUp = res.ok;
            } catch (err) {
                isUp = false;
            }

            const statusChanged = monitor.isUp !== isUp;

            await updateDoc(ref, {
                isUp,
                lastChecked: new Date(),
                lastResponseTime: responseTime || null,
            });

            await setDoc(logRef, {
                monitorId: docSnap.id,
                isUp,
                responseTime,
                timestamp: serverTimestamp(),
            });

            if (statusChanged) {
                await setDoc(doc(collection(db, 'alerts')), {
                    monitorId: docSnap.id,
                    userId: monitor.uid,
                    status: isUp ? 'recovered' : 'down',
                    method: 'system',
                    sentAt: serverTimestamp(),
                });
            }
        }

        return new Response(JSON.stringify({ status: 'completed' }), { status: 200 });
    } catch (err) {
        console.error('Ping check failed:', err);
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}
