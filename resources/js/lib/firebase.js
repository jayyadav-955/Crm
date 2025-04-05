import axios from "axios";
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
    apiKey: "AIzaSyC2kG-vuyQPUI352rzD8C5ZmAZrEsALZOU",
    authDomain: "alotcrm-5b55a.firebaseapp.com",
    projectId: "alotcrm-5b55a",
    storageBucket: "alotcrm-5b55a.firebasestorage.app",
    messagingSenderId: "964291755757",
    appId: "1:964291755757:web:a7f233a3280e736bd556e4",
    measurementId: "G-PF5X04NMMJ"
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const messaging = getMessaging(firebaseApp);

// Request permission for notifications
export const requestNotificationPermission = async () => {
    try {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
            const token = await getToken(messaging, { vapidKey: "BAgbgtN90g9jAsrtUG0OZeMwPeTaP9BCK31HMG3_qQvuQh-uJxvi_L9h4gcRcVcWAt38aWYqk16tkyqzBkSBONY" });
            const storedToken = localStorage.getItem('fcmToken');

            if (!storedToken || storedToken !== token) {
                try {
                    const response = await axios.post(route('savetoken'), {
                        device_token: token,
                    });
                    if (response.status === 200) {
                        console.log("Token saved successfully.");
                        localStorage.setItem('fcmToken', token);
                    } else {
                        console.error("Failed to save token:", response.statusText);
                    }
                } catch (error) {
                    console.error("An error occurred while saving the token:", error);
                }
            } else {
                // console.log("No registration token available. Request permission to generate one.");
            }
        } else {
            console.log("Notification permission denied.");
        }
    } catch (error) {
        console.error("An error occurred while retrieving token:", error);
    }
};

// Listen for foreground messages
onMessage(messaging, (payload) => {
    console.log("Message received:", payload);
});