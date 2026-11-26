// Same Firebase project as the customer site. Web config is public by design;
// security comes from Firestore rules, not from hiding this.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD01ng33Y5ASX1v7uhMDPN8qW6rxPqXIgk",
  authDomain: "hellofinebooking-b6be2.firebaseapp.com",
  projectId: "hellofinebooking-b6be2",
  storageBucket: "hellofinebooking-b6be2.firebasestorage.app",
  messagingSenderId: "1045074877373",
  appId: "1:1045074877373:web:6c0b65f80f26091f3590d4"
};
firebase.initializeApp(FIREBASE_CONFIG);
const fbAuth = firebase.auth();
const fbDb = firebase.firestore();
