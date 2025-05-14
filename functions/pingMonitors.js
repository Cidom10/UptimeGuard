import { onSchedule } from 'firebase-functions/v2/scheduler';
import functions from 'firebase-functions';
import admin from 'firebase-admin';
import fetch from 'node-fetch';

if (!admin.apps.length) {
    admin.initializeApp();
}
const db = admin.firestore();

export const pingMonitors = onSchedule('every 5 minutes', async (event) => {
    const monitorsSnapshot = await db.collection('MONITORS').where('isPaused', '==', false).get();
    const updates = [];

    for (const doc of monitorsSnapshot.docs) {
        const monitor = doc.data();
        const url = monitor.url;
        const start = Date.now();
        let isUp = false;
        let responseTime = null;

        try {
            const res = await fetch(url, { method: 'GET', timeout: 10000 });
            responseTime = Date.now() - start;
            isUp = res.ok;
        } catch (err) {
            isUp = false;
        }

        const monitorRef = db.collection('MONITORS').doc(doc.id);
        const logRef = db.collection('MONITOR_LOGS').doc();

        updates.push(logRef.set({
            monitorId: doc.id,
            isUp,
            responseTime,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
        }));

        updates.push(monitorRef.update({
            isUp,
            lastChecked: admin.firestore.FieldValue.serverTimestamp(),
            lastResponseTime: responseTime || null,
        }));
    }

    await Promise.all(updates);
    console.log(`Checked ${monitorsSnapshot.size} monitors.`);
    return null;
});