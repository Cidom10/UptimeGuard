import { db } from '../../firebase';
import { getDocs, collection, doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';

export default async function handler(req, res) {
    let monsPinged = [];
    try {
        const snapshot = await getDocs(collection(db, 'MONITORS'));
        const monitorDocs = snapshot.docs;

        await Promise.all(monitorDocs.map(async (docSnap) => {
            const monitor = docSnap.data();
            const ref = doc(db, 'MONITORS', docSnap.id);
            const logRef = doc(collection(db, 'MONITOR_LOGS'));

            const now = Date.now();
            const lastChecked = monitor.lastChecked?.toMillis?.() || 0;
            const interval = monitor.intervalMinutes || 5;
            const nextPingDue = lastChecked + interval * 60 * 1000;

            if (now < nextPingDue) return;

            let isUp = false;
            let responseTime = null;
            const start = Date.now();

            try {
                const res = await fetch(monitor.url, { method: 'GET', signal: AbortSignal.timeout?.(6000) });
                responseTime = Date.now() - start;
                isUp = res.ok;
            } catch {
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
                await setDoc(doc(collection(db, 'ALERTS')), {
                    monitorId: docSnap.id,
                    userId: monitor.uid,
                    status: isUp ? 'recovered' : 'down',
                    method: 'system',
                    sentAt: serverTimestamp(),
                });
            }

            monsPinged.push(monitor.name)
        }));

        res.status(200).json({ message: "completed", monitors: monsPinged });
    } catch (err) {
        console.error('Ping check failed:', err);
        res.status(500).json({ error: err.message });
    }
}
