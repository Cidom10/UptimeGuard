const functions = require('firebase-functions');
import { functions }
const admin = require('firebase-admin');
const fetch = require('node-fetch');

admin.initializeApp();
const db = admin.firestore();

exports.pingMonitors = functions.pubsub.schedule('every 5 minutes').onRun(async (context) => {
    const monitorsSnapshot = await db.collection('monitors').where('isPaused', '==', false).get();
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

        const monitorRef = db.collection('monitors').doc(doc.id);

        // Log the check
        const logRef = db.collection('monitorLogs').doc();
        updates.push(logRef.set({
            monitorId: doc.id,
            isUp,
            responseTime,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
        }));

        // Update the monitor doc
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
