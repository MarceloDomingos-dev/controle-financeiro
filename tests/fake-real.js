(function(){
const store={}, listeners=[];
function mk(p){const n=p.split('/').length;const docs=Object.keys(store).filter(k=>k.startsWith(p+'/')&&k.split('/').length===n+1).map(k=>({id:k.split('/').pop(),data:()=>JSON.parse(JSON.stringify(store[k]))}));return{docs,metadata:{fromCache:false,hasPendingWrites:false}}}
function emit(){listeners.forEach(l=>l.cb(mk(l.p)))}
const A={currentUser:null,_cbs:[],getRedirectResult:async()=>null,
  onAuthStateChanged(cb){this._cbs.push(cb);setTimeout(()=>cb(this.currentUser),30);return()=>{}},
  async signInWithPopup(){this.currentUser={uid:'u1',email:'mmarcelodomingoss@gmail.com',getIdToken:async()=>'tok'};this._cbs.forEach(c=>c(this.currentUser))},
  async signInWithRedirect(){},async signOut(){this.currentUser=null;this._cbs.forEach(c=>c(null))}};
const F={enablePersistence:async()=>{},
  doc(p){return{set:async d=>{store[p]=JSON.parse(JSON.stringify(d));emit()},delete:async()=>{delete store[p];emit()}}},
  collection(p){return{onSnapshot(a,b,c){const meta=a&&typeof a==='object'&&a.includeMetadataChanges;const cb=typeof a==='function'?a:b;const l={p,cb};listeners.push(l);setTimeout(()=>{const s=mk(p);s.metadata={fromCache:true,hasPendingWrites:false};cb(s)},30);if(meta)setTimeout(()=>cb(mk(p)),300);return()=>{const i=listeners.indexOf(l);if(i>=0)listeners.splice(i,1)}}}}};
const auth=function(){return A};auth.GoogleAuthProvider=function(){};
window.firebase={initializeApp(){},auth,firestore(){return F},__store:store};
})();
