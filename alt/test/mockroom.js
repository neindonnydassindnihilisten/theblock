/* Nachbau des Room-Dienstes für Tests: alle Seiten im selben Browser teilen sich die Räume über BroadcastChannel */
(()=>{
 const me=Math.random().toString(36).slice(2,12),bc=new BroadcastChannel('mockroom'),rooms={},LAT=+(localStorage.getItem('mockLat')||40),JIT=+(localStorage.getItem('mockJit')||0);let SEQ=0;const lastSeq={};
 const freeze=o=>{if(o&&typeof o==='object'){Object.freeze(o);for(const k in o)freeze(o[k])}return o};
 window.__mockStats={sent:0,bytes:0,max:0};
 function makeRoom(name){
  const peers=new Map();let mine={},handlers=[],snap=[];
  const fire=()=>{snap=Object.freeze([...peers.values()]);for(const h of handlers)try{h({peers:snap,joined:[],left:[],updated:[]})}catch(e){console.error(e)}};
  peers.set(me,Object.freeze({peer:me,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:Object.freeze({}),updatedAt:Date.now()}));snap=Object.freeze([...peers.values()]);
  const R={
   presence(patch){const next={...mine};for(const k in patch){if(patch[k]===null)delete next[k];else next[k]=patch[k]}const txt=JSON.stringify(next);
    if(new TextEncoder().encode(txt).length>4096)return Promise.reject({code:'invalid_argument',message:'presence over 4 KiB: '+txt.length});
    mine=next;const pr=JSON.parse(txt);__mockStats.sent++;__mockStats.bytes+=txt.length;__mockStats.max=Math.max(__mockStats.max,txt.length);
    peers.set(me,Object.freeze({...peers.get(me),presence:freeze(JSON.parse(txt)),updatedAt:Date.now()}));fire();bc.postMessage({room:name,peer:me,pr,q:++SEQ});return Promise.resolve()},
   peers(){return snap},
   onPeers(h){handlers.push(h);setTimeout(()=>h({peers:snap,joined:snap,left:[],updated:[]}),0);return()=>{handlers=handlers.filter(x=>x!==h)}},
   connected(){return true},onConnection(h){setTimeout(()=>h(true));return()=>{}},
   async join(n){return rooms[n]||(rooms[n]=makeRoom(n))},
   leave(){bc.postMessage({room:name,peer:me,bye:1});delete rooms[name]},
   emit(){return Promise.resolve()},on(){return()=>{}},
   _recv(m){if(m.bye){peers.delete(m.peer);fire();return}
    if(m.hello){if(Object.keys(mine).length)bc.postMessage({room:name,peer:me,pr:mine});return}
    const k=m.room+m.peer;if(m.q&&lastSeq[k]>m.q)return;if(m.q)lastSeq[k]=m.q;
    peers.set(m.peer,Object.freeze({peer:m.peer,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:freeze(m.pr),updatedAt:Date.now()}));fire()}};
  setTimeout(()=>bc.postMessage({room:name,peer:me,hello:1}),0);
  return R}
 bc.onmessage=e=>{const m=e.data;setTimeout(()=>{const r=rooms[m.room];if(r)r._recv(m)},LAT+Math.random()*JIT)};
 rooms._lobby=makeRoom('_lobby');
 window.claude={use:async n=>n==='room'?rooms._lobby:null};
 addEventListener('pagehide',()=>{for(const k in rooms)bc.postMessage({room:k,peer:me,bye:1})});
})();
