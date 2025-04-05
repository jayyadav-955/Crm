importScripts('https://www.gstatic.com/firebasejs/9.14.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.14.0/firebase-messaging-compat.js');

// Initialize Firebase in the service worker
firebase.initializeApp({
    apiKey: "AIzaSyC2kG-vuyQPUI352rzD8C5ZmAZrEsALZOU",
    authDomain: "alotcrm-5b55a.firebaseapp.com",
    projectId: "alotcrm-5b55a",
    storageBucket: "alotcrm-5b55a.firebasestorage.app",
    messagingSenderId: "964291755757",
    appId: "1:964291755757:web:a7f233a3280e736bd556e4",
    measurementId: "G-PF5X04NMMJ"
});

// Retrieve Firebase Messaging object
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage(function (payload) {
    console.log('[firebase-messaging-sw.js] Received background message', payload);

    // Customize notification here
    const notificationTitle = payload.notification.title || 'Background Message Title';
    const notificationOptions = {
        body: payload.notification.body || 'Background Message body.',
    };

    // Show the notification
    return self.registration.showNotification(notificationTitle, notificationOptions);
});