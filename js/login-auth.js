// login.html için: giriş, kayıt, Google ve şifre sıfırlama. Arayüz kodu login.html içinde, burası sadece Firebase köprüsü.
import {
  auth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  updateProfile, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup
} from "./firebase-init.js";

let busy = false;   // işlem sürerken otomatik yönlendirme araya girmesin
const wrap = fn => async (...a) => { busy = true; try { return await fn(...a); } finally { busy = false; } };

window.GGAuth = {
  signIn: wrap((email, pw) => signInWithEmailAndPassword(auth, email, pw)),
  signUp: wrap(async (name, email, pw) => {
    const c = await createUserWithEmailAndPassword(auth, email, pw);
    if (name) { try { await updateProfile(c.user, { displayName: name }); } catch (e) {} }
  }),
  google: wrap(() => signInWithPopup(auth, new GoogleAuthProvider())),
  reset: wrap(email => sendPasswordResetEmail(auth, email))
};

// Zaten giriş yapmış biri login sayfasını açarsa doğrudan uygulamaya geç.
onAuthStateChanged(auth, u => { if (u && !busy) location.replace("index.html"); });
