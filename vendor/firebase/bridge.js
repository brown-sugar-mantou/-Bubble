// 遊戲和 Firebase 之間唯一的接口（src/auth.js 用）。這段設定本來就會公開在網頁裡，資料安全靠 Firestore 規則
import {initializeApp} from './firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from './firebase-auth.js';
import {getFirestore,doc,getDoc,runTransaction} from './firebase-firestore-lite.js';
const app=initializeApp({apiKey:'AIzaSyBDdQ0GTJAmwnwc7s1xQJlen2A9n68Voj4',authDomain:'aquarium-dc184.firebaseapp.com',projectId:'aquarium-dc184',appId:'1:250029339775:web:f3b4ccecb668f799d7fb4a'},'jia-bubble');
const auth=getAuth(app),db=getFirestore(app),ref=uid=>doc(db,'jiaBubble',uid);auth.languageCode='zh-TW';
export const watch=cb=>onAuthStateChanged(auth,u=>cb(u?{uid:u.uid,name:u.displayName||''}:null));
export const signIn=()=>{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return signInWithPopup(auth,p);};
export const logOut=()=>signOut(auth);
export const load=async uid=>{const s=await getDoc(ref(uid));return s.exists()?s.data():null;};
// 只有雲端還停在 base 這一版才寫入；別台裝置先寫過就把那一份交回來，不蓋掉
export const save=(uid,json,t,base)=>runTransaction(db,async x=>{const s=await x.get(ref(uid)),c=s.exists()?s.data():null;if(c&&c.t!==base)return c;x.set(ref(uid),{json,t});return null;});
