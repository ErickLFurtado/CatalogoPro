// ═════════════════════════════════════════════════════════════=
//  FIREBASE CONFIG
// ═════════════════════════════════════════════════════════════=
// Configuration object used by the dynamic imports below.
const FB_CONFIG = {
  apiKey: "AIzaSyAkkuVgC9jEulYHqbqKF89cJ96iiXfOlXM",
  authDomain: "catalog-pro12.firebaseapp.com",
  projectId: "catalog-pro12",
  storageBucket: "catalog-pro12.firebasestorage.app",
  messagingSenderId: "411094427411",
  appId: "1:411094427411:web:54ae4f6ece2b319fa9dce6",
  measurementId: "G-MM6LMEKL6W"
};
let _db;
async function fbInit(){if(_db)return;const{initializeApp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");const{getFirestore}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");const app=initializeApp(FB_CONFIG);_db=getFirestore(app)}
const DB={
  listProd: async()=>{await fbInit();const{collection,getDocs,query,orderBy,where}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");const prods=(await getDocs(query(collection(_db,"produtos"),where("userId","==",_currentUid),orderBy("createdAt","desc")))).docs.map(d=>({id:d.id,...d.data()}));const imgSnap=await getDocs(query(collection(_db,"img"),where("userId","==",_currentUid)));const imgs={};imgSnap.forEach(d=>imgs[d.id]=d.data().base64);return prods.map(p=>({...p,imageUrl:imgs[p.id]||null}))},
  saveProd: async(d)=>{await fbInit();const{collection,addDoc,getDocs,doc,setDoc,serverTimestamp,query,where}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");const s=await getDocs(query(collection(_db,"produtos"),where("userId","==",_currentUid)));const code="PRD-"+String(s.size+1).padStart(3,"0");const{imageBase64,...prodData}=d;const ref=await addDoc(collection(_db,"produtos"),{...prodData,code,userId:_currentUid,createdAt:serverTimestamp()});if(imageBase64){await setDoc(doc(_db,"img",ref.id),{base64:imageBase64,userId:_currentUid})}return{id:ref.id,code,...prodData,imageUrl:imageBase64||null}},
  updateProd: async(id,d)=>{await fbInit();const{doc,setDoc,serverTimestamp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");const {imageBase64,...prodData}=d;await setDoc(doc(_db,"produtos",id),{...prodData,updatedAt:serverTimestamp()},{merge:true});if(imageBase64){const {doc:setDocRef}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await setDoc(doc(_db,"img",id),{base64:imageBase64,userId:_currentUid})}return {id,...prodData};},
  delProd:  async(id)=>{await fbInit();const{doc,deleteDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await deleteDoc(doc(_db,"produtos",id));try{await deleteDoc(doc(_db,"img",id))}catch(_){}},
  upload:   async(file)=>new Promise((res,rej)=>{const r=new FileReader();r.onload=e=>res({base64:e.target.result});r.onerror=rej;r.readAsDataURL(file)}),
  listCli:  async()=>{await fbInit();const{collection,getDocs,query,orderBy,where}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");return(await getDocs(query(collection(_db,"clientes"),where("userId","==",_currentUid),orderBy("name")))).docs.map(d=>({id:d.id,...d.data()}))},
  saveCli:  async(d)=>{await fbInit();const{collection,addDoc,doc,setDoc,serverTimestamp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");if(d.id){const ref=doc(_db,"clientes",d.id);await setDoc(ref,{...d},{ merge:true });return d;}const ref=await addDoc(collection(_db,"clientes"),{...d,userId:_currentUid,createdAt:serverTimestamp()});return{id:ref.id,...d}},
  delCli:   async(id)=>{await fbInit();const{doc,deleteDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await deleteDoc(doc(_db,"clientes",id))},
  getUsuario:   async(uid)=>{await fbInit();const{doc,getDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");const s=await getDoc(doc(_db,"usuarios",uid));return s.exists()?{id:s.id,...s.data()}:null},
  listUsuarios: async()=>{await fbInit();const{collection,getDocs,query,orderBy}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");return(await getDocs(query(collection(_db,"usuarios"),orderBy("createdAt","desc")))).docs.map(d=>({id:d.id,...d.data()}))},
  saveUsuario:  async(uid,data)=>{await fbInit();const{doc,setDoc,serverTimestamp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await setDoc(doc(_db,"usuarios",uid),{...data,createdAt:serverTimestamp()})},
  updateUsuario:async(uid,data)=>{await fbInit();const{doc,updateDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await updateDoc(doc(_db,"usuarios",uid),data)},
  // Orders persistence
  saveOrder: async(order)=>{
    if(!_currentUid) throw new Error('not-authenticated');
    await fbInit();
    const { collection, addDoc, serverTimestamp, Timestamp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    // expiresAt = 30 days from now (used for TTL queries / cleanup)
    const expiresAt = new Date(); expiresAt.setDate(expiresAt.getDate() + 30);
    const docRef = await addDoc(collection(_db,'orders'),{
      ...order,
      userId: _currentUid,
      createdAt: serverTimestamp(),
      expiresAt: Timestamp.fromDate(expiresAt)
    });
    return { id: docRef.id };
  },
  updateOrder: async(orderId, order)=>{
    if(!_currentUid) throw new Error('not-authenticated');
    await fbInit();
    const { doc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    await setDoc(doc(_db,'orders',orderId),{...order,userId:_currentUid},{merge:true});
  },
  listOrdersPage: async({pageSize=20, startAfterDoc=null, dateFrom=null, dateTo=null}={})=>{
    await fbInit();
    const { collection, query, where, orderBy, limit, getDocs, startAfter, Timestamp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const col = collection(_db,'orders');
    // Default: only show orders from the last 30 days when no filter is set
    let effectiveDateFrom = dateFrom;
    if(!effectiveDateFrom && !dateTo){
      const d30 = new Date(); d30.setDate(d30.getDate() - 29); d30.setHours(0,0,0,0);
      effectiveDateFrom = d30;
    }
    const constraints = [where('userId','==',_currentUid), orderBy('createdAt','desc')];
    if(effectiveDateFrom){ constraints.push(where('createdAt','>=', Timestamp.fromDate(effectiveDateFrom))); }
    if(dateTo){
      const endOfDay = new Date(dateTo); endOfDay.setHours(23,59,59,999);
      constraints.push(where('createdAt','<=', Timestamp.fromDate(endOfDay)));
    }
    if(startAfterDoc){ constraints.push(startAfter(startAfterDoc)); }
    constraints.push(limit(pageSize));
    try{
      const snap = await getDocs(query(col, ...constraints));
      const docs = []; snap.forEach(d=>docs.push({ id:d.id, ...d.data() }));
      const lastDoc = snap.docs.length? snap.docs[snap.docs.length-1] : null;
      return { orders: docs, lastDoc };
    }catch(err){
      console.warn('listOrdersPage query error, falling back to client-side sort',err);
      try{
        const fallbackConstraints = [where('userId','==',_currentUid), limit(pageSize)];
        const snap2 = await getDocs(query(col, ...fallbackConstraints));
        const docs = [];
        snap2.forEach(d=>docs.push({ id:d.id, ...d.data() }));
        docs.sort((a,b)=>{
          const ta = a.createdAt && a.createdAt.toDate ? a.createdAt.toDate().getTime() : (a.createdAt? new Date(a.createdAt).getTime() : 0);
          const tb = b.createdAt && b.createdAt.toDate ? b.createdAt.toDate().getTime() : (b.createdAt? new Date(b.createdAt).getTime() : 0);
          return tb - ta;
        });
        // apply client-side date filter as fallback
        const filtered = docs.filter(o=>{
          const t = o.createdAt && o.createdAt.toDate ? o.createdAt.toDate() : (o.createdAt? new Date(o.createdAt) : null);
          if(!t) return true;
          if(dateFrom && t < dateFrom) return false;
          if(dateTo){ const end = new Date(dateTo); end.setHours(23,59,59,999); if(t > end) return false; }
          return true;
        });
        return { orders: filtered, lastDoc: null };
      }catch(e){ throw err; }
    }
  },
  deleteOrderById: async(id)=>{ await fbInit(); const{doc,deleteDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"); await deleteDoc(doc(_db,'orders',id)); },
  clearOrdersForUser: async()=>{
    await fbInit(); const { collection, query, where, getDocs, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const q = query(collection(_db,'orders'), where('userId','==',_currentUid));
    const snap = await getDocs(q);
    const promises = snap.docs.map(d=>deleteDoc(d.ref));
    await Promise.all(promises);
  },
};

// ══════════════════════════════════════════════════════════════
//  STATE
// ══════════════════════════════════════════════════════════════
let all=[],filtered=[],cart=[],clients=[],selectedClient=null;
let uploadFile=null,selEmoji="📦";
let userRole=null,_registering=false,_currentUid=null;
let _adminUsers=[],_adminTab='pendente';
let _editingOrderId = null;
const EMOJIS=["📦","🪑","🖥","⌨️","🎧","📷","🖱","🔌","💾","💡","🗄","🔧","📱","🖨","📺","🛋","🪴","🔑","🧰","🎒"];

// ══════════════════════════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════════════════════════
const fmtPrice=v=>Number(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const fmtDate=v=>{if(!v)return"—";const d=v.toDate?v.toDate():new Date(v);return d.toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"})};
const initials=name=>name.trim().split(/\s+/).slice(0,2).map(w=>w[0].toUpperCase()).join("");

// Parse a user-entered currency string (e.g. "12,34" or "R$ 12,34") to number
function parseCurrency(str){
  if(str==null) return null;
  const s = String(str).trim();
  if(s.length===0) return null;
  // Remove currency symbol and spaces
  let cleaned = s.replace(/[^\d,.-]/g, "");
  // If contains comma and dot, assume dot thousand, comma decimals -> remove dots
  if(cleaned.indexOf(',')>-1 && cleaned.indexOf('.')>-1){
    cleaned = cleaned.replace(/\./g,'');
    cleaned = cleaned.replace(/,/g,'.');
  } else {
    // Replace comma with dot for decimal
    cleaned = cleaned.replace(/,/g,'.');
  }
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : null;
}

function togglePwd(inputId,btn){
  const inp=document.getElementById(inputId);
  const show=inp.type==="password";
  inp.type=show?"text":"password";
  btn.querySelector(".eye-icon").style.display=show?"none":"";
  btn.querySelector(".eye-off-icon").style.display=show?"":"none";
}

function toast(msg,type=""){
  const el=document.createElement("div");el.className="toast "+type;el.textContent=msg;
  document.getElementById("toasts").appendChild(el);
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add("show")));
  setTimeout(()=>{el.classList.remove("show");el.addEventListener("transitionend",()=>el.remove())},2800);
}
function openModal(id){document.getElementById(id).classList.add("open");document.body.style.overflow="hidden"}
function closeModal(id){document.getElementById(id).classList.remove("open");document.body.style.overflow=""}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){["modal-reg","modal-clients","modal-client-form","modal-register","modal-admin"].forEach(closeModal);closeCart();if(authToken)closeModal("modal-login");}});
document.querySelectorAll(".backdrop").forEach(b=>{b.addEventListener("click",e=>{if(e.target===b)closeModal(b.id)})});
 
// ═════════════════════════════════════════════════════════════════════=
//  ORDER HISTORY (client-side, up to 50 pedidos)
//  Stored in localStorage under key `orderHistoryV1` as an array (most-recent-first)
// ═════════════════════════════════════════════════════════════════════=
const ORDER_HISTORY_KEY = 'orderHistoryV1';

function getOrderHistory(){
  try{
    const s = localStorage.getItem(ORDER_HISTORY_KEY);
    return s? JSON.parse(s) : [];
  }catch(e){ console.error('getOrderHistory error',e); return []; }
}

async function saveOrderToHistory(order){
  if(!order) return;
  if(_currentUid){
    try{
      const res = await DB.saveOrder(order);
      try{ order.id = res.id; }catch(_){}
    }catch(err){
      console.error('saveOrderToHistory firestore error',err);
      // fallback to localStorage
      try{ const hist = getOrderHistory(); hist.unshift(order); if(hist.length>50) hist.length=50; localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(hist)); }catch(e){console.error(e)}
    }
    return;
  }
  try{
    const hist = getOrderHistory();
    hist.unshift(order);
    if(hist.length>50) hist.length = 50;
    localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(hist));
  }catch(e){ console.error('saveOrderToHistory error',e); }
}

function clearOrderHistory(){ localStorage.removeItem(ORDER_HISTORY_KEY); }

function buildOrderObject(){
  const cfg = typeof loadCfg === 'function' ? loadCfg() : {};
  return {
    id: 'ORD-'+Date.now(),
    createdAt: (new Date()).toISOString(),
    proposalNumber: cfg.proposalCount || null,
    client: selectedClient?{ id:selectedClient.id, name:selectedClient.name, contact:selectedClient.contact, doc:selectedClient.doc, phone:selectedClient.phone, email:selectedClient.email, address:selectedClient.address } : null,
    items: cart.map(i=>({ productId: i.product && i.product.id || null, name: i.product && i.product.name || '', qty: i.qty, price: i.product && i.product.price || 0, overrideTotal: (typeof i.overrideTotal === 'number')? i.overrideTotal : null, imageUrl: i.product && i.product.imageUrl || null })),
    total: typeof cartTotal === 'function' ? cartTotal() : null,
    totalQty: typeof cartQty === 'function' ? cartQty() : null,
    cfg: { company: cfg.company||null, seller: cfg.seller||null, validity: cfg.validity||null },
  };
}

// ═════════════════════════════════════════════════════════════════════=
//  ORDER HISTORY UI helpers
// ═════════════════════════════════════════════════════════════════════=
function openHistoryModal(){
  // default to last 30 days on first open
  const fromEl = document.getElementById('history-filter-from');
  const toEl   = document.getElementById('history-filter-to');
  if(fromEl && !fromEl.value && toEl && !toEl.value){
    const today = new Date();
    const from  = new Date(); from.setDate(today.getDate() - 29);
    toEl.value   = today.toISOString().slice(0,10);
    fromEl.value = from.toISOString().slice(0,10);
    historyFilterDateFrom = new Date(fromEl.value + 'T00:00:00');
    historyFilterDateTo   = new Date(toEl.value   + 'T23:59:59');
  }
  renderOrderHistory();
  openModal('modal-history');
}

function renderOrderHistory(){
  const el = document.getElementById('history-list');
  if(!el) return;
  // If authenticated, use Firestore paginated listing
  if(_currentUid){
    historyCurrentPage = 0;
    historyCursors = [null];
    historyLastDocs = [];
    fetchOrdersPage(0);
    return;
  }
  const hist = getOrderHistory();
  if(!hist.length){ el.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--hint);font-size:.875rem">Nenhum pedido salvo</div>'; return; }
  const rows = hist.map(o=>{
    const date = new Date(o.createdAt).toLocaleString('pt-BR');
    const client = o.client && o.client.name ? o.client.name : '—';
    const total = typeof o.total === 'number' ? fmtPrice(o.total) : (o.total||'—');
    return `
      <div class="history-row" data-id="${o.id}" style="display:flex;gap:.6rem;align-items:center;padding:.6rem;border-bottom:1px solid var(--border)">
        <div style="flex:0 0 36px;font-weight:700;color:var(--muted)">${(hist.indexOf(o)+1)}</div>
        <div style="flex:1">
          <div style="font-weight:700">${o.proposalNumber?('Proposta Nº '+o.proposalNumber):'Pedido'}</div>
          <div style="font-size:.85rem;color:var(--muted)">${client} • ${date}</div>
        </div>
        <div style="flex:0 0 120px;text-align:right;font-weight:700">${total}</div>
          <div style="flex:0 0 200px;display:flex;gap:.5rem;justify-content:flex-end">
          <button class="btn btn-ghost" onclick="(function(id){editOrderFromHistory(id)})('${o.id}')">Editar</button>
          <button class="btn btn-ghost" onclick="(function(id){generatePDFFromOrder(id)})('${o.id}')">Visualizar / Imprimir</button>
          <button class="btn btn-outline" onclick="(function(id){deleteOrderFromHistory(id)})('${o.id}')">Excluir</button>
        </div>
      </div>`;
  }).join('');
  el.innerHTML = rows;
}

// Pagination state for Firestore-backed history
let historyPageSize = 20;
let historyCursors = [null];
let historyLastDocs = [];
let historyCurrentPage = 0;
let historyCurrentOrders = [];
let historyFilterDateFrom = null;
let historyFilterDateTo = null;

function getHistoryFilters(){
  const fromEl = document.getElementById('history-filter-from');
  const toEl   = document.getElementById('history-filter-to');
  const from = fromEl && fromEl.value ? new Date(fromEl.value + 'T00:00:00') : null;
  const to   = toEl   && toEl.value   ? new Date(toEl.value   + 'T23:59:59') : null;
  return { dateFrom: from, dateTo: to };
}

function applyHistoryFilters(){
  historyCurrentPage = 0;
  historyCursors = [null];
  historyLastDocs = [];
  const { dateFrom, dateTo } = getHistoryFilters();
  historyFilterDateFrom = dateFrom;
  historyFilterDateTo   = dateTo;
  fetchOrdersPage(0);
}

function clearHistoryFilters(){
  const fromEl = document.getElementById('history-filter-from');
  const toEl   = document.getElementById('history-filter-to');
  if(fromEl) fromEl.value = '';
  if(toEl)   toEl.value   = '';
  historyFilterDateFrom = null;
  historyFilterDateTo   = null;
  historyCurrentPage = 0;
  historyCursors = [null];
  historyLastDocs = [];
  fetchOrdersPage(0);
}

function setLast30Days(){
  const today = new Date();
  const from  = new Date(); from.setDate(today.getDate() - 29);
  const toStr   = today.toISOString().slice(0,10);
  const fromStr = from.toISOString().slice(0,10);
  const fromEl  = document.getElementById('history-filter-from');
  const toEl    = document.getElementById('history-filter-to');
  if(fromEl) fromEl.value = fromStr;
  if(toEl)   toEl.value   = toStr;
  applyHistoryFilters();
}

async function fetchOrdersPage(pageIndex){
  const el = document.getElementById('history-list');
  const info = document.getElementById('history-pager-info');
  const prevBtn = document.getElementById('history-prev');
  const nextBtn = document.getElementById('history-next');
  if(!el) return;
  el.innerHTML = '<div style="text-align:center;padding:1.25rem;color:var(--muted)">Carregando…</div>';
  try{
    const startAfterDoc = historyCursors[pageIndex] || null;
    const res = await DB.listOrdersPage({ pageSize: historyPageSize, startAfterDoc, dateFrom: historyFilterDateFrom, dateTo: historyFilterDateTo });
    const orders = res.orders || [];
    historyCurrentOrders = orders;
    historyLastDocs[pageIndex] = res.lastDoc || null;
    if(orders.length === historyPageSize){
      historyCursors[pageIndex+1] = historyLastDocs[pageIndex];
    } else {
      historyCursors[pageIndex+1] = null;
    }
    if(!orders.length){
      const hasFilter = historyFilterDateFrom || historyFilterDateTo;
      el.innerHTML = `<div style="text-align:center;padding:2rem;color:var(--hint);font-size:.875rem">${hasFilter ? 'Nenhum pedido encontrado no período selecionado' : 'Nenhum pedido salvo'}</div>`;
    } else {
      const rows = orders.map((o, idx)=>{
        const date = o.createdAt && o.createdAt.toDate ? o.createdAt.toDate().toLocaleString('pt-BR') : (o.createdAt? new Date(o.createdAt).toLocaleString('pt-BR') : '—');
        const client = o.client && o.client.name ? o.client.name : '—';
        const total = typeof o.total === 'number' ? fmtPrice(o.total) : (o.total||'—');
        const itemCount = (o.items||[]).length;
        return `
          <div class="history-row" data-id="${o.id}">
            <div class="history-row-num">${pageIndex*historyPageSize + idx + 1}</div>
            <div class="history-row-info">
              <div class="history-row-title">${o.proposalNumber?('Proposta Nº '+o.proposalNumber):'Pedido'}</div>
              <div class="history-row-meta">${client} • ${date} • ${itemCount} ${itemCount===1?'item':'itens'}</div>
            </div>
            <div class="history-row-total">${total}</div>
            <div class="history-row-actions">
              <button class="btn btn-ghost btn-sm" onclick="(function(id){editOrderFromHistory(id)})('${o.id}')">Editar</button>
              <button class="btn btn-ghost btn-sm" onclick="(function(id){generatePDFFromOrder(id)})('${o.id}')">PDF</button>
              <button class="btn btn-outline btn-sm btn-danger" onclick="(function(id){deleteOrderFromHistory(id)})('${o.id}')">✕</button>
            </div>
          </div>`;
      }).join('');
      el.innerHTML = rows;
    }
    historyCurrentPage = pageIndex;
    const start = pageIndex * historyPageSize + 1;
    const end   = pageIndex * historyPageSize + orders.length;
    if(info){
      if(orders.length){
        info.textContent = `Exibindo ${start}–${end} pedidos · Página ${historyCurrentPage+1}`;
      } else {
        info.textContent = '';
      }
    }
    if(prevBtn) prevBtn.disabled = (historyCurrentPage===0);
    if(nextBtn) nextBtn.disabled = !(historyCursors[historyCurrentPage+1]);
  }catch(err){
    console.error('fetchOrdersPage error',err);
    el.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--danger);font-size:.875rem">Erro ao carregar histórico. Verifique o console.</div>';
  }
}

function historyNext(){ if(historyCursors[historyCurrentPage+1]) fetchOrdersPage(historyCurrentPage+1); }
function historyPrev(){ if(historyCurrentPage>0) fetchOrdersPage(historyCurrentPage-1); }

function deleteOrderFromHistory(id){
  try{
    if(_currentUid){
      DB.deleteOrderById(id).then(()=>{ fetchOrdersPage(historyCurrentPage); toast('Pedido excluído','ok'); }).catch(err=>{ console.error(err); toast('Erro ao excluir pedido','err'); });
      return;
    }
    const hist = getOrderHistory().filter(h=>h.id!==id);
    localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(hist));
    renderOrderHistory();
  }catch(e){ console.error(e); }
}

function generatePDFFromOrder(orderId){
  let order = null;
  if(_currentUid){
    order = historyCurrentOrders.find(h=>h.id===orderId) || null;
    if(!order){
      // attempt to fetch directly from firestore
      try{
        // lazy fetch
        (async ()=>{
          await fbInit();
          const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
          const d = await getDoc(doc(_db,'orders',orderId));
          if(d.exists()){ generatePDFFromOrderRender({ id:d.id, ...d.data() }); }
          else toast('Pedido não encontrado','err');
        })();
      }catch(e){ console.error(e); toast('Erro ao recuperar pedido','err'); }
      return;
    }
  } else {
    const hist = getOrderHistory();
    order = hist.find(h=>h.id===orderId);
    if(!order) { toast('Pedido não encontrado','err'); return; }
  }
  // Build a simple printable HTML from order object
  const now = new Date(order.createdAt && order.createdAt.toDate ? order.createdAt.toDate() : (order.createdAt? new Date(order.createdAt) : Date.now()));
  const fmtD = d=> new Date(d).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});
  const companyHtml = '';
  const itemRows = (order.items||[]).map((item,idx)=>{
    const price = typeof item.price==='number'? fmtPrice(item.price) : item.price||'—';
    const lineTotal = (typeof item.overrideTotal==='number')? fmtPrice(item.overrideTotal) : fmtPrice((item.qty||0)*(item.price||0));
    const imgCell = item.imageUrl?`<img src="${item.imageUrl}" style="width:100px;height:100px;object-fit:cover;border-radius:4px">`:'<div style="width:100px;height:100px;background:#f0f0f0;display:flex;align-items:center;justify-content:center">📦</div>';
    return `<tr style="border-top:1px solid #bbb"><td style="padding:.6rem;text-align:center;width:32px">${idx+1}</td><td style="padding:.6rem;text-align:center;width:120px">${imgCell}</td><td style="padding:.6rem">${item.name}</td><td style="padding:.6rem;text-align:center;width:50px">${item.qty}</td><td style="padding:.6rem;text-align:right;width:80px">${price}</td><td style="padding:.6rem;text-align:right;width:85px">${lineTotal}</td></tr>`;
  }).join('');

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Pedido ${order.proposalNumber||order.id}</title><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,Helvetica,sans-serif;color:#000;padding:12px}table{width:100%;border-collapse:collapse}thead th{background:#f0f0f0;padding:.5rem;border-right:1px solid #bbb}td,th{font-size:.86rem}</style></head><body><div style="max-width:820px;margin:0 auto"><h2>Pedido ${order.proposalNumber?('Proposta Nº '+order.proposalNumber):''}</h2><div style="margin:.5rem 0 1rem">Cliente: <strong>${order.client?order.client.name:'—'}</strong></div><table><thead><tr><th></th><th>Imagem</th><th>Descrição</th><th>Qtd.</th><th>Preço un.</th><th>Preço total</th></tr></thead><tbody>${itemRows}</tbody></table><div style="margin-top:1rem;text-align:right;font-weight:700">Total: ${typeof order.total==='number'?fmtPrice(order.total):order.total||'—'}</div><div style="margin-top:1.5rem;font-size:.85rem;color:#666">Gerado em: ${fmtD(now)}</div><div style="margin-top:1rem"><button onclick="window.print()">Imprimir / Salvar PDF</button></div></div></body></html>`;
  generatePDFFromOrderRender(order, html);
}

// Load an order object (from local history or Firestore) and return it
async function loadOrderObject(orderId){
  if(_currentUid){
    // try current page cache first
    let order = historyCurrentOrders.find(h=>h.id===orderId) || null;
    if(order) return order;
    // fetch directly
    try{
      await fbInit();
      const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
      const d = await getDoc(doc(_db,'orders',orderId));
      if(d.exists()) return { id:d.id, ...d.data() };
      return null;
    }catch(e){ console.error('loadOrderObject firestore fetch error',e); return null; }
  } else {
    const hist = getOrderHistory();
    return hist.find(h=>h.id===orderId) || null;
  }
}

// Edit order from history: load into cart for manual edits before printing
async function editOrderFromHistory(orderId){
  try{
    const order = await loadOrderObject(orderId);
    if(!order){ toast('Pedido não encontrado','err'); return; }
    // Map order items to cart items
    cart = (order.items||[]).map(it=>{
      const prod = all.find(p=>p.id===it.productId) || { id: it.productId || null, name: it.name || '', price: (typeof it.price==='number'?it.price: (parseFloat(it.price)||0)), imageUrl: it.imageUrl||null, code: '' };
      const item = { product: prod, qty: Number(it.qty)||1 };
      if(typeof it.overrideTotal==='number') item.overrideTotal = it.overrideTotal;
      return item;
    });
    // Set selected client if available
    if(order.client && order.client.id){
      const c = clients.find(x=>x.id===order.client.id);
      if(c) setSelectedClient(c);
      else { selectedClient = order.client; updateClientDropdown(); }
    } else if(order.client){ selectedClient = order.client; updateClientDropdown(); }
    updateCartUI(); updateCardStates();
    closeModal('modal-history');
    openCart();
    _editingOrderId = orderId;
    toast('Pedido carregado para edição','ok');
  }catch(e){ console.error('editOrderFromHistory error',e); toast('Erro ao carregar pedido','err'); }
}

// Update the currently edited order with the current cart state
async function updateOrderFromCart(){
  if(!_editingOrderId){ toast('Nenhum pedido em edição','err'); return; }
  const order = buildOrderObject();
  // preserve original id
  order.id = _editingOrderId;
  try{
    if(_currentUid){
      await DB.updateOrder(_editingOrderId, order);
      // refresh current page
      fetchOrdersPage(historyCurrentPage);
      toast('Pedido atualizado no servidor','ok');
    } else {
      // update localStorage history
      const hist = getOrderHistory();
      const idx = hist.findIndex(h=>h.id===_editingOrderId);
      if(idx>=0){ hist[idx] = order; localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(hist)); }
      renderOrderHistory();
      toast('Pedido atualizado no histórico local','ok');
    }
    _editingOrderId = null;
    updateCartUI();
  }catch(e){ console.error('updateOrderFromCart error',e); toast('Erro ao atualizar pedido','err'); }
}

function generatePDFFromOrderRender(order, html){
  const w = window.open('','_blank','width=980,height=760'); w.document.write(html); w.document.close(); w.focus(); setTimeout(()=>w.print(),600);
}

// Wire history button and clear handler (elements exist since script loaded at end)
try{
  const hb = document.getElementById('btn-history'); if(hb) hb.onclick = openHistoryModal;
  const hc = document.getElementById('history-clear-btn'); if(hc) hc.onclick = ()=>{
    if(!confirm('Limpar todo o histórico de pedidos?')) return;
    if(_currentUid){
      DB.clearOrdersForUser().then(()=>{ fetchOrdersPage(0); toast('Histórico limpo','ok'); }).catch(err=>{ console.error(err); toast('Erro ao limpar histórico','err'); });
    } else { clearOrderHistory(); renderOrderHistory(); toast('Histórico local limpo','ok'); }
  };
  const hp = document.getElementById('history-prev'); if(hp) hp.onclick = historyPrev;
  const hn = document.getElementById('history-next'); if(hn) hn.onclick = historyNext;
}catch(e){/* ignore */}

// ══════════════════════════════════════════════════════════════
//  AUTH / LOGIN
// ══════════════════════════════════════════════════════════════
let authToken = null;

function updateAuthUI(){
  const btn=document.getElementById("btn-login");
  if(!btn) return;
  btn.textContent = authToken?"Sair":"Entrar";
}

function loadAuth(){
  authToken = localStorage.getItem("auth_token");
  updateAuthUI();
}

document.getElementById("btn-login").onclick = async()=>{
  if(authToken){
    await fbInit();
    const{getAuth,signOut}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    await signOut(getAuth());
    localStorage.removeItem("auth_token");authToken=null;userRole=null;_currentUid=null;updateAuthUI();updateAdminBtn();_contentLoaded=false;toast("Desconectado","ok");
  } else openModal("modal-login");
};

document.getElementById("login-btn").onclick = async ()=>{
  const email = document.getElementById("login-email").value.trim();
  const pwd = document.getElementById("login-password").value;
  if(!email||!pwd){toast('Preencha e-mail e senha','err');return}
  const btn=document.getElementById("login-btn");btn.disabled=true;btn.textContent='Entrando…';
  try{
    await fbInit();
    const { getAuth, signInWithEmailAndPassword } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    await signInWithEmailAndPassword(getAuth(),email,pwd);
    // onAuthStateChanged verifica status e cuida do restante
  }catch(err){
    console.error(err);
    const c=err.code;
    if(c==='auth/user-not-found'||c==='auth/wrong-password'||c==='auth/invalid-credential'){toast('E-mail ou senha incorretos','err')}
    else{toast('Erro ao autenticar','err')}
  }
  finally{btn.disabled=false;btn.textContent='Entrar'}
};


// ── Registro de nova conta ─────────────────────────────────────
document.getElementById("link-register").onclick=(e)=>{
  e.preventDefault();closeModal("modal-login");openModal("modal-register");
};

document.getElementById("reg-btn").onclick=async()=>{
  const name=document.getElementById("reg-name").value.trim();
  const email=document.getElementById("reg-email").value.trim();
  const pwd=document.getElementById("reg-password").value;
  const pwd2=document.getElementById("reg-confirm").value;
  let ok=true;
  const chk=(fid,val,msg)=>{const f=document.getElementById(fid);if(!val){f.classList.add("bad");f.querySelector(".err").textContent=msg;ok=false}else f.classList.remove("bad")};
  chk("freg-name",name,"Nome é obrigatório");
  chk("freg-email",email&&/\S+@\S+\.\S+/.test(email),"E-mail inválido");
  chk("freg-pwd",pwd.length>=6,"Mínimo 6 caracteres");
  chk("freg-pwd2",pwd===pwd2,"Senhas não coincidem");
  if(!ok)return;
  const btn=document.getElementById("reg-btn");btn.disabled=true;btn.textContent="Solicitando…";
  _registering=true;
  try{
    await fbInit();
    const{getAuth,createUserWithEmailAndPassword,signOut}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    const cred=await createUserWithEmailAndPassword(getAuth(),email,pwd);
    await DB.saveUsuario(cred.user.uid,{name,email,status:"pendente",role:"user"});
    await signOut(getAuth());
    closeModal("modal-register");openModal("modal-login");
    toast("Solicitação enviada! Aguarde a aprovação de um administrador.","ok");
  }catch(err){
    console.error(err);
    if(err.code==="auth/email-already-in-use"){toast("Este e-mail já está em uso","err")}
    else{toast("Erro ao criar conta","err")}
  }finally{btn.disabled=false;btn.textContent="Solicitar acesso";_registering=false}
};

// ── Admin Panel ────────────────────────────────────────────────
function updateAdminBtn(){
  const btn=document.getElementById("btn-admin");
  if(btn)btn.classList.toggle("hidden",userRole!=="admin");
}

document.getElementById("btn-admin").onclick=async()=>{openModal("modal-admin");await loadAdminUsers()};

async function loadAdminUsers(){
  document.getElementById("admin-users-list").innerHTML=`<div class="loader"><div class="spinner"></div></div>`;
  try{
    _adminUsers=await DB.listUsuarios();
    renderAdminUsers();updateAdminCounts();
  }catch(e){
    console.error(e);
    document.getElementById("admin-users-list").innerHTML=`<p style="color:var(--danger);padding:1rem">Erro ao carregar usuários</p>`;
  }
}

function updateAdminCounts(){
  ["pendente","aprovado","rejeitado"].forEach(s=>{
    const el=document.getElementById(`admin-count-${s}`);
    const n=_adminUsers.filter(u=>u.status===s).length;
    if(el)el.textContent=n||"";
  });
}

function switchAdminTab(tab){
  _adminTab=tab;
  document.querySelectorAll(".admin-tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===tab));
  renderAdminUsers();
}

function renderAdminUsers(){
  const list=document.getElementById("admin-users-list");
  const users=_adminUsers.filter(u=>u.status===_adminTab);
  if(!users.length){list.innerHTML=`<div style="text-align:center;padding:2rem;color:var(--hint);font-size:.875rem">Nenhum usuário nesta categoria</div>`;return}
  list.innerHTML=users.map(u=>{
    const date=u.createdAt?fmtDate(u.createdAt):"—";
    const isSelf=u.id===_currentUid;
    const roleSelect=_adminTab==="aprovado"
      ?`<div class="auc-role-wrap">
          <label class="auc-role-label">Nível</label>
          <select class="auc-role-select" data-uid="${u.id}" onchange="changeUserRole('${u.id}',this.value)" ${isSelf?"disabled title='Você não pode alterar seu próprio nível'":""}>
            <option value="user" ${(u.role||"user")==="user"?"selected":""}>Usuário comum</option>
            <option value="admin" ${u.role==="admin"?"selected":""}>Administrador</option>
          </select>
          ${isSelf?`<span class="auc-self-tag">você</span>`:""}
        </div>`
      :"";
    const actions=_adminTab==="pendente"
      ?`<button class="btn btn-primary" style="font-size:.78rem;padding:.4rem .8rem" onclick="approveUser('${u.id}')">Aprovar</button><button class="btn btn-outline" style="font-size:.78rem;padding:.4rem .8rem;color:var(--danger);border-color:var(--danger)" onclick="rejectUser('${u.id}')">Rejeitar</button>`
      :_adminTab==="aprovado"
      ?`<button class="btn btn-outline" style="font-size:.78rem;padding:.4rem .8rem;color:var(--danger);border-color:var(--danger)" onclick="rejectUser('${u.id}')">Revogar</button>`
      :`<button class="btn btn-primary" style="font-size:.78rem;padding:.4rem .8rem" onclick="approveUser('${u.id}')">Aprovar</button>`;
    return`<div class="admin-user-card">
      <div class="auc-avatar">${initials(u.name||u.email||"?")}</div>
      <div class="auc-info">
        <div class="auc-name">${u.name||"(sem nome)"}</div>
        <div class="auc-email">${u.email||""}</div>
        <div class="auc-date">${date}</div>
      </div>
      ${roleSelect}
      <div class="auc-actions">${actions}</div>
    </div>`;
  }).join("");
}

async function approveUser(uid){
  try{
    await DB.updateUsuario(uid,{status:"aprovado"});
    const u=_adminUsers.find(x=>x.id===uid);if(u)u.status="aprovado";
    renderAdminUsers();updateAdminCounts();toast("Usuário aprovado!","ok");
  }catch(e){console.error(e);toast("Erro ao aprovar","err")}
}

async function rejectUser(uid){
  try{
    await DB.updateUsuario(uid,{status:"rejeitado"});
    const u=_adminUsers.find(x=>x.id===uid);if(u)u.status="rejeitado";
    renderAdminUsers();updateAdminCounts();toast("Usuário rejeitado","ok");
  }catch(e){console.error(e);toast("Erro ao rejeitar","err")}
}

async function toggleAdmin(uid,currentRole){
  const isNowAdmin=currentRole==="admin";
  const newRole=isNowAdmin?"user":"admin";
  const msg=isNowAdmin?"Remover privilégios de administrador deste usuário?":"Tornar este usuário administrador?";
  if(!confirm(msg))return;
  try{
    await DB.updateUsuario(uid,{role:newRole});
    const u=_adminUsers.find(x=>x.id===uid);if(u)u.role=newRole;
    renderAdminUsers();updateAdminCounts();
    toast(isNowAdmin?"Admin removido":"Usuário promovido a admin!","ok");
  }catch(e){console.error(e);toast("Erro ao alterar função","err")}
}

async function changeUserRole(uid,newRole){
  if(uid===_currentUid){toast("Você não pode alterar seu próprio nível","err");renderAdminUsers();return}
  const u=_adminUsers.find(x=>x.id===uid);if(!u)return;
  const label=newRole==="admin"?"Administrador":"Usuário comum";
  if(!confirm(`Alterar nível de "${u.name||u.email}" para ${label}?`)){renderAdminUsers();return}
  try{
    await DB.updateUsuario(uid,{role:newRole});
    u.role=newRole;
    renderAdminUsers();updateAdminCounts();
    toast(`Nível alterado para ${label}`,"ok");
  }catch(e){console.error(e);toast("Erro ao alterar nível","err");renderAdminUsers()}
}

// Input masks
function maskDoc(el){
  let v=el.value.replace(/\D/g,"");
  if(v.length<=11){v=v.replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d{1,2})$/,"$1-$2")}
  else{v=v.replace(/^(\d{2})(\d)/,"$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/,"$1.$2.$3").replace(/\.(\d{3})(\d)/,".$1/$2").replace(/(\d{4})(\d)/,"$1-$2")}
  el.value=v.slice(0,18);
}
function maskPhone(el){
  let v=el.value.replace(/\D/g,"");
  v=v.replace(/^(\d{2})(\d)/,"($1) $2").replace(/(\d{5})(\d{4})$/,"$1-$2");
  el.value=v.slice(0,15);
}

// ══════════════════════════════════════════════════════════════
//  CLIENTS
// ══════════════════════════════════════════════════════════════
async function loadClients(){
  clients=await DB.listCli();
  renderClientsModal();
  updateClientDropdown();
}

function updateClientDropdown(){
  const sel=document.getElementById("client-select");
  const cur=sel.value;
  sel.innerHTML=`<option value="">— Selecionar cliente —</option>`+
    clients.map(c=>`<option value="${c.id}">${c.name}${c.doc?" — "+c.doc:""}</option>`).join("");
  if(cur)sel.value=cur;
}

function renderClientsModal(){
  const list=document.getElementById("clients-list");
  if(!clients.length){list.innerHTML=`<div style="text-align:center;padding:2rem;color:var(--hint);font-size:.875rem">Nenhum cliente cadastrado</div>`;return}
  list.innerHTML=clients.map(c=>`
    <div class="client-card" data-id="${c.id}" onclick="pickClientFromModal('${c.id}')">
      <div class="cc-avatar">${initials(c.name)}</div>
      <div class="cc-info">
        <div class="cc-name">${c.name}</div>
        <div class="cc-meta">${[c.doc,c.phone,c.email].filter(Boolean).join(" · ")}</div>
      </div>
      <div class="cc-actions">
        <button class="cc-btn" onclick="editClient(event,'${c.id}')" title="Editar">✏️</button>
        <button class="cc-btn del" onclick="deleteClient(event,'${c.id}')" title="Excluir">🗑</button>
      </div>
    </div>`).join("");
}

function pickClientFromModal(id){
  const c=clients.find(x=>x.id===id);if(!c)return;
  setSelectedClient(c);
  closeModal("modal-clients");
  openCart();
  toast(`${c.name} selecionado`, "ok");
}

function selectClientFromDropdown(id){
  if(!id){clearSelectedClient();return}
  const c=clients.find(x=>x.id===id);
  if(c)setSelectedClient(c);
}

function setSelectedClient(c){
  selectedClient=c;
  // show card, hide select
  document.getElementById("client-select").parentElement.classList.add("hidden");
  const card=document.getElementById("client-selected-card");
  card.classList.remove("hidden");
  document.getElementById("csc-avatar").textContent=initials(c.name);
  document.getElementById("csc-name").textContent=c.name;
  document.getElementById("csc-doc").textContent=c.doc||"";
  // sync dropdown
  document.getElementById("client-select").value=c.id;
  updateCartWarn();
}

function clearSelectedClient(){
  selectedClient=null;
  document.getElementById("client-selected-card").classList.add("hidden");
  document.getElementById("client-select").parentElement.classList.remove("hidden");
  document.getElementById("client-select").value="";
  updateCartWarn();
}

function updateCartWarn(){
  const warn=document.getElementById("no-client-warn");
  warn.classList.toggle("hidden",!!selectedClient);
}

function openNewClientModal(prefill=null){
  // reset form
  ["cf-id","cf-name","cf-doc","cf-phone","cf-email","cf-address","cf-notes","cf-contact"].forEach(id=>document.getElementById(id).value="");
  document.querySelectorAll("#modal-client-form .field").forEach(f=>f.classList.remove("bad"));
  document.getElementById("client-form-title").textContent="Novo cliente";
  if(prefill){
    document.getElementById("cf-id").value=prefill.id||"";
    document.getElementById("cf-name").value=prefill.name||"";
    document.getElementById("cf-doc").value=prefill.doc||"";
    document.getElementById("cf-phone").value=prefill.phone||"";
    document.getElementById("cf-email").value=prefill.email||"";
    document.getElementById("cf-address").value=prefill.address||"";
    document.getElementById("cf-contact").value=prefill.contact||"";
    document.getElementById("client-form-title").textContent="Editar cliente";
  }
  openModal("modal-client-form");
}

function editClient(e,id){
  e.stopPropagation();
  const c=clients.find(x=>x.id===id);
  if(c)openNewClientModal(c);
}

async function deleteClient(e,id){
  e.stopPropagation();
  const c=clients.find(x=>x.id===id);if(!c)return;
  if(!confirm(`Excluir o cliente "${c.name}"?`))return;
  await DB.delCli(id);
  clients=clients.filter(x=>x.id!==id);
  if(selectedClient?.id===id)clearSelectedClient();
  renderClientsModal();updateClientDropdown();
  toast("Cliente excluído","err");
}

document.getElementById("client-save-btn").onclick=async()=>{
  const id=document.getElementById("cf-id").value;
  const name=document.getElementById("cf-name").value.trim();
  const doc_=document.getElementById("cf-doc").value.trim();
  let ok=true;
  const chk=(fid,val,msg)=>{const f=document.getElementById(fid);if(!val){f.classList.add("bad");f.querySelector(".err").textContent=msg;ok=false}else f.classList.remove("bad")};
  chk("fcf-name",name,"Nome é obrigatório");
  chk("fcf-doc",doc_,"CPF/CNPJ é obrigatório");
  if(!ok)return;
  const btn=document.getElementById("client-save-btn");btn.disabled=true;btn.textContent="Salvando…";
  try{
    const data={name,doc:doc_,contact:document.getElementById("cf-contact").value.trim(),phone:document.getElementById("cf-phone").value.trim(),email:document.getElementById("cf-email").value.trim(),address:document.getElementById("cf-address").value.trim(),notes:document.getElementById("cf-notes").value.trim()};
    if(id)data.id=id;
    const saved=await DB.saveCli(data);
    if(id){const i=clients.findIndex(c=>c.id===id);if(i>=0)clients[i]=saved;else clients.push(saved);} 
    else{clients.push(saved);clients.sort((a,b)=>a.name.localeCompare(b.name))}
    renderClientsModal();updateClientDropdown();
    // auto-select if editing current
    if(selectedClient?.id===id)setSelectedClient(saved);
    closeModal("modal-client-form");
    toast(id?"Cliente atualizado!":"Cliente cadastrado!","ok");
  }catch(err){console.error(err);toast("Erro ao salvar cliente","err")}
  finally{btn.disabled=false;btn.textContent="Salvar cliente"}
};

document.getElementById("btn-clients").onclick=()=>{openModal("modal-clients")};

// ══════════════════════════════════════════════════════════════
//  CART
// ══════════════════════════════════════════════════════════════
const lineTotal = item => (typeof item.overrideTotal === 'number' ? item.overrideTotal : item.product.price * item.qty);
const cartTotal=()=>cart.reduce((s,i)=>s+lineTotal(i),0);
const cartQty=()=>cart.reduce((s,i)=>s+i.qty,0);
const cartFind=id=>cart.find(i=>i.product.id===id);

function addToCart(product){
  const ex=cartFind(product.id);
  if(ex){
    ex.qty++;
  }else{
    cart.push({product,qty:1,overrideTotal:undefined});
  }
  updateCartUI();updateCardStates();
  toast(`${product.name} adicionado`, "ok");
}
function changeQty(pid,delta){
  const item=cartFind(pid);if(!item)return;
  item.qty+=delta;
  if(item.qty<=0)cart=cart.filter(i=>i.product.id!==pid);
  updateCartUI();updateCardStates();
}
function clearCart(){if(!cart.length)return;if(!confirm("Limpar toda a lista?"))return;cart=[];updateCartUI();updateCardStates()}
function openCart(){document.getElementById("cart-backdrop").classList.add("open");document.body.style.overflow="hidden";renderCartItems()}
function closeCart(){document.getElementById("cart-backdrop").classList.remove("open");document.body.style.overflow=""}
function handleBackdropClick(e){if(e.target===document.getElementById("cart-backdrop"))closeCart()}

function updateCartUI(){
  const qty=cartQty(),total=cartTotal();
  const navBtn=document.getElementById("cart-nav-btn");
  navBtn.querySelector(".badge").textContent=qty;
  navBtn.classList.toggle("empty",qty===0);
  const floater=document.getElementById("cart-floater");
  floater.classList.toggle("show",qty>0);
  document.getElementById("cf-items").textContent=qty+" "+(qty===1?"item":"itens");
  document.getElementById("cf-badge").textContent=qty;
  document.getElementById("cf-total").textContent="· "+fmtPrice(total);
  document.getElementById("cart-ft").style.display=qty>0?"block":"none";
  if(qty>0){
    document.getElementById("cart-summary").innerHTML=
      `<div class="cart-summary-row total"><span>Total (${qty} ${qty===1?'item':'itens'})</span><span>${fmtPrice(total)}</span></div>`;
    // ensure cart footer actions reflect edit state
    const actions = document.querySelector('#cart-ft .cart-ft-actions');
    if(actions){
      // build inner content: no-client warn + update button (if editing) + generate PDF
      const noClientHtml = `<div class="no-client-warn ${selectedClient? 'hidden':''}" id="no-client-warn">⚠️ Selecione um cliente para gerar o PDF</div>`;
      const updateBtnHtml = _editingOrderId ? `<button class="btn btn-primary" id="btn-update-order">Atualizar pedido</button>` : '';
      const pdfBtnHtml = `<button class="btn btn-success btn-lg" id="btn-generate-pdf">Gerar PDF da lista</button>`;
      actions.innerHTML = noClientHtml + updateBtnHtml + pdfBtnHtml;
      const btnPdf = document.getElementById('btn-generate-pdf'); if(btnPdf) btnPdf.onclick = generatePDF;
      const btnUpdate = document.getElementById('btn-update-order'); if(btnUpdate) btnUpdate.onclick = updateOrderFromCart;
    }
  }
  updateCartWarn();
  if(document.getElementById("cart-backdrop").classList.contains("open"))renderCartItems();
}

function renderCartItems(){
  const list=document.getElementById("cart-list");
  if(!cart.length){list.innerHTML=`<div class="cart-empty"><div class="ce">🛒</div><p>Sua lista está vazia.<br>Adicione produtos do catálogo.</p></div>`;return}
  list.innerHTML=cart.map(({product:p,qty,overrideTotal})=>{
    const img=p.imageUrl?`<img src="${p.imageUrl}" alt="">`:`<span>${p.emoji||"📦"}</span>`;
    const lt = (typeof overrideTotal === 'number') ? overrideTotal : p.price*qty;
    const overrideVal = (typeof overrideTotal === 'number') ? fmtPrice(overrideTotal) : '';
    return`<div class="cart-item">
      <div class="ci-img">${img}</div>
      <div class="ci-info">
        <div class="ci-code">${p.code}</div>
        <div class="ci-name">${p.name}</div>
        <div class="ci-price">${fmtPrice(p.price)} × ${qty} = <strong>${fmtPrice(lt)}</strong></div>
        <div class="ci-override-row">
          <label>Valor final:</label>
          <input class="ci-override" data-id="${p.id}" placeholder="${fmtPrice(p.price*qty)}" value="${overrideVal}">
          <button class="ci-clear-override" data-id="${p.id}" title="Limpar">✕</button>
        </div>
      </div>
      <div class="ci-controls">
        <button class="ci-edit" data-id="${p.id}" title="Editar">✎</button>
        <button class="ci-dup" data-id="${p.id}" title="Duplicar">⧉</button>
        <button class="ci-del" data-id="${p.id}" title="Remover">🗑</button>
        <div class="qty-wrap">
          <button class="ci-qty-btn remove" data-id="${p.id}" data-d="-1">−</button>
          <span class="ci-qty" data-id="${p.id}">${qty}</span>
          <button class="ci-qty-btn" data-id="${p.id}" data-d="1">+</button>
        </div>
      </div>
    </div>`;
  }).join("");
  list.querySelectorAll(".ci-qty-btn").forEach(b=>b.onclick=()=>changeQty(b.dataset.id,Number(b.dataset.d)));
  // edit / delete handlers
  list.querySelectorAll('.ci-edit').forEach(b=>b.onclick=(e)=>{e.stopPropagation(); openEditModal(b.dataset.id)});
  list.querySelectorAll('.ci-dup').forEach(b=>b.onclick=(e)=>{e.stopPropagation(); const id=b.dataset.id; const item=cartFind(id); if(!item) return; const prodClone=JSON.parse(JSON.stringify(item.product)); prodClone.id = prodClone.id + '::' + Date.now(); const newItem={product:prodClone, qty:item.qty, overrideTotal:(typeof item.overrideTotal==='number')?item.overrideTotal:undefined}; cart.push(newItem); updateCartUI(); updateCardStates(); });
  list.querySelectorAll('.ci-del').forEach(b=>b.onclick=(e)=>{e.stopPropagation(); if(confirm('Remover item da lista?')){ cart = cart.filter(i=>i.product.id!==b.dataset.id); updateCartUI(); updateCardStates(); }});
  // override handlers
  list.querySelectorAll('.ci-override').forEach(inp=>{
    inp.onkeydown = (e)=>{ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } };
    inp.onblur = ()=>{
      const id = inp.dataset.id;
      const item = cartFind(id);
      if(!item) return;
      const val = parseCurrency(inp.value);
      if(val===null){ delete item.overrideTotal; }
      else{ item.overrideTotal = val; }
      updateCartUI();
    };
  });
  list.querySelectorAll('.ci-clear-override').forEach(b=>b.onclick=()=>{
    const id = b.dataset.id; const item = cartFind(id); if(!item) return; delete item.overrideTotal; updateCartUI();
  });
  // allow manual edit of quantity by clicking the qty span
  list.querySelectorAll('.ci-qty').forEach(span=>{
    span.onclick = ()=>{
      const id = span.dataset.id;
      const item = cartFind(id);
      if(!item) return;
      // prevent creating multiple inputs
      if(span.querySelector('input')) return;
      const inp = document.createElement('input');
      inp.type = 'number'; inp.min = 1; inp.value = item.qty; inp.className = 'ci-qty-input';
      inp.onkeydown = (e)=>{ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } };
      inp.onblur = ()=>{
        const v = parseInt(inp.value);
        if(isNaN(v) || v<=0){ cart = cart.filter(i=>i.product.id!==id); }
        else { item.qty = v; }
        updateCartUI(); updateCardStates();
      };
      span.textContent = '';
      span.appendChild(inp);
      inp.focus(); inp.select();
    };
  });
}

function openEditModal(id){
  const item = cartFind(id);
  if(!item) return;
  const p = item.product;
  document.getElementById('edit-item-id').value = id;
  document.getElementById('edit-name').value = p.name || '';
  document.getElementById('edit-code').value = p.code || '';
  document.getElementById('edit-price').value = (typeof p.price === 'number')? p.price : '';
  document.getElementById('edit-qty').value = item.qty || 1;
  document.getElementById('edit-override').value = (typeof item.overrideTotal === 'number')? fmtPrice(item.overrideTotal) : '';
  document.getElementById('modal-edit-item').classList.add('open');
}

// save edit modal
const editSaveBtn = document.getElementById('edit-save-btn');
if(editSaveBtn) editSaveBtn.onclick = ()=>{
  const id = document.getElementById('edit-item-id').value;
  const item = cartFind(id);
  if(!item) return;
  const p = item.product;
  const name = document.getElementById('edit-name').value.trim();
  const code = document.getElementById('edit-code').value.trim();
  const price = parseFloat(document.getElementById('edit-price').value) || 0;
  const qty = parseInt(document.getElementById('edit-qty').value) || 1;
  const overrideRaw = document.getElementById('edit-override').value.trim();
  // apply changes locally to cart item (does not overwrite global product list)
  if(name) p.name = name;
  if(code) p.code = code;
  p.price = price;
  item.qty = qty;
  const parsed = parseCurrency(overrideRaw);
  if(parsed===null) delete item.overrideTotal; else item.overrideTotal = parsed;
  document.getElementById('modal-edit-item').classList.remove('open');
  updateCartUI(); updateCardStates();
};

// Open product edit in catalog (reuse product modal)
function openEditProduct(id){
  const p = all.find(x=>x.id===id); if(!p) return;
  resetProductForm();
  document.getElementById('reg-id').value = id;
  document.getElementById('i-name').value = p.name || '';
  document.getElementById('i-desc').value = p.description || '';
  document.getElementById('i-price').value = (typeof p.price==='number')? p.price : '';
  selEmoji = p.emoji || '📦';
  buildEmojis();
  // show existing image if available
  if(p.imageUrl){ const prev = document.getElementById('upload-preview'); prev.src = p.imageUrl; prev.classList.add('show'); document.getElementById('upload-label').textContent = 'Imagem atual'; }
  const saveBtn = document.getElementById('save-btn'); if(saveBtn) saveBtn.textContent = 'Salvar alterações';
  openModal('modal-reg');
}

// ══════════════════════════════════════════════════════════════
//  GRID
// ══════════════════════════════════════════════════════════════
const grid=document.getElementById("grid"),label=document.getElementById("section-label");

function renderGrid(){
  if(!filtered.length){
    const q=document.getElementById("hero-input").value.trim();
    grid.innerHTML=`<div class="empty-state"><div class="ei">${q?"🔍":"📭"}</div><h3>${q?"Nenhum resultado":"Nenhum produto"}</h3><p>${q?"Tente outro termo":"Clique em \"+ Produto\" para começar"}</p></div>`;
    return;
  }
  grid.innerHTML=filtered.map(p=>{
    const inCart=!!cartFind(p.id),qty=inCart?cartFind(p.id).qty:0;
    const img=p.imageUrl?`<img src="${p.imageUrl}" alt="${p.name}" loading="lazy">`:`<span>${p.emoji||"📦"}</span>`;
    return`<div class="card${inCart?" in-cart":""}" data-id="${p.id}">
      <div class="card-img">${img}
        <span class="card-badge">${p.code}</span>
        <span class="in-cart-tag">✓ Na lista</span>
        <button class="btn-edit-card" data-id="${p.id}" title="Editar produto">✎</button>
        <button class="btn-del-card" data-id="${p.id}" title="Excluir produto">🗑</button>
      </div>
      <div class="card-body">
        <div class="card-name">${p.name}</div>
        <div class="card-desc">${p.description}</div>
        <div class="card-footer">
          <span class="card-price">${fmtPrice(p.price)}</span>
          ${inCart
            ?`<div class="qty-ctrl"><button data-id="${p.id}" data-d="-1">−</button><span>${qty}</span><button data-id="${p.id}" data-d="1">+</button></div>`
            :`<button class="btn-add" data-id="${p.id}"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>Adicionar</button>`
          }
        </div>
      </div>
    </div>`;
  }).join("");
  grid.querySelectorAll(".btn-add").forEach(b=>b.onclick=e=>{e.stopPropagation();addToCart(all.find(x=>x.id===b.dataset.id))});
  grid.querySelectorAll(".qty-ctrl button").forEach(b=>b.onclick=e=>{e.stopPropagation();changeQty(b.dataset.id,Number(b.dataset.d))});
  grid.querySelectorAll(".btn-del-card").forEach(b=>b.onclick=e=>{e.stopPropagation();deleteProduct(b.dataset.id)});
  grid.querySelectorAll(".btn-edit-card").forEach(b=>b.onclick=e=>{e.stopPropagation(); openEditProduct(b.dataset.id) });
}
function updateCardStates(){renderGrid()}

async function deleteProduct(id){
  const p=all.find(x=>x.id===id);if(!p)return;
  if(!confirm(`Excluir o produto "${p.name}"?`))return;
  try{
    await DB.delProd(id);
    all=all.filter(x=>x.id!==id);
    filtered=filtered.filter(x=>x.id!==id);
    cart=cart.filter(i=>i.product.id!==id);
    renderGrid();updateLabel();updateNextCode();updateCartUI();
    toast("Produto excluído","ok");
  }catch(e){console.error(e);toast("Erro ao excluir produto","err")}
}
function updateLabel(){const q=document.getElementById("hero-input").value.trim(),n=filtered.length;label.textContent=q?`Resultados para "${q}" — ${n} produto${n!==1?"s":""}`:`Todos os produtos — ${n}`}
function updateNextCode(){
  const el = document.getElementById("next-code");
  if(el) el.textContent = "PRD-" + String(all.length + 1).padStart(3, "0");
}

// ══════════════════════════════════════════════════════════════
//  SEARCH
// ══════════════════════════════════════════════════════════════
function doSearch(q){
  document.getElementById("hero-input").value=q;document.getElementById("nav-input").value=q;
  document.getElementById("hero-clear").classList.toggle("show",q.length>0);
  document.getElementById("nav-clear").classList.toggle("show",q.length>0);
  filtered=q.trim()?all.filter(p=>(p.name+p.code+p.description).toLowerCase().includes(q.toLowerCase())):[...all];
  renderGrid();updateLabel();
}
document.getElementById("hero-input").addEventListener("input",e=>doSearch(e.target.value));
document.getElementById("nav-input").addEventListener("input",e=>doSearch(e.target.value));
document.getElementById("hero-clear").addEventListener("click",()=>doSearch(""));
document.getElementById("nav-clear").addEventListener("click",()=>doSearch(""));
window.addEventListener("scroll",()=>{const s=window.scrollY>140;document.getElementById("nav-search").classList.toggle("visible",s);document.getElementById("hero").classList.toggle("faded",s)},{passive:true});

// ══════════════════════════════════════════════════════════════
//  PRODUTO — cadastro
// ══════════════════════════════════════════════════════════════
function buildEmojis(){
  document.getElementById("emoji-grid").innerHTML=EMOJIS.map(e=>`<button class="emoji-btn${e===selEmoji?" sel":""}" type="button" data-e="${e}">${e}</button>`).join("");
  document.getElementById("emoji-grid").querySelectorAll(".emoji-btn").forEach(b=>{b.onclick=()=>{document.querySelectorAll(".emoji-btn").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");selEmoji=b.dataset.e}});
}
function resetProductForm(){
  ["i-name","i-desc","i-price"].forEach(id=>document.getElementById(id).value="");
  document.querySelectorAll("#modal-reg .field").forEach(f=>f.classList.remove("bad"));
  uploadFile=null;selEmoji="📦";
  document.getElementById("upload-input").value="";
  document.getElementById("upload-preview").classList.remove("show");
  document.getElementById("upload-label").textContent="Clique para enviar uma imagem";
  // clear edit id and reset save button text
  const regIdEl = document.getElementById('reg-id'); if(regIdEl) regIdEl.value = '';
  const saveBtn = document.getElementById('save-btn'); if(saveBtn){ saveBtn.textContent = 'Cadastrar produto'; saveBtn.disabled = false }
  buildEmojis();
}
document.getElementById("btn-register").onclick=()=>{resetProductForm();updateNextCode();openModal("modal-reg")};
document.getElementById("upload-input").addEventListener("change",e=>{
  const f=e.target.files?.[0];if(!f)return;uploadFile=f;
  const prev=document.getElementById("upload-preview");prev.src=URL.createObjectURL(f);prev.classList.add("show");
  document.getElementById("upload-label").textContent=f.name;
});
document.getElementById("save-btn").onclick=async()=>{
  const name=document.getElementById("i-name").value.trim();
  const desc=document.getElementById("i-desc").value.trim();
  const priceRaw=parseFloat(document.getElementById("i-price").value.toString().replace(",","."));
  let ok=true;
  const chk=(fid,val,msg)=>{const f=document.getElementById(fid);if(!val){f.classList.add("bad");f.querySelector(".err").textContent=msg;ok=false}else f.classList.remove("bad")};
  chk("f-name",name,"Nome é obrigatório");chk("f-desc",desc,"Descrição é obrigatória");
  const fp=document.getElementById("f-price");
  if(!priceRaw||isNaN(priceRaw)||priceRaw<=0){fp.classList.add("bad");document.getElementById("price-err").textContent="Valor inválido";ok=false}else fp.classList.remove("bad");
  if(!ok)return;
  const btn=document.getElementById("save-btn");btn.disabled=true;btn.textContent="Salvando…";
  try{
    let imageBase64=null;
    if(uploadFile){const r=await DB.upload(uploadFile);imageBase64=r.base64}
    const regId = document.getElementById('reg-id').value;
    if(regId){
      // update existing product
      const updated = await DB.updateProd(regId,{name,description:desc,price:priceRaw,emoji:selEmoji,imageBase64});
      // update in-memory arrays
      const idx = all.findIndex(x=>x.id===regId);
      if(idx>-1){
        all[idx] = {...all[idx], name, description:desc, price:priceRaw, emoji:selEmoji};
        if(imageBase64) all[idx].imageUrl = imageBase64;
      }
      filtered = filtered.map(x=> x.id===regId ? {...x, name, description:desc, price:priceRaw, emoji:selEmoji, ...(imageBase64?{imageUrl:imageBase64}:{})} : x);
      renderGrid();updateLabel();updateNextCode();
      closeModal("modal-reg");toast("Produto atualizado!","ok");
    }else{
      const p=await DB.saveProd({name,description:desc,price:priceRaw,emoji:selEmoji,imageBase64});
      all.unshift(p);filtered=[...all];renderGrid();updateLabel();updateNextCode();
      closeModal("modal-reg");toast("Produto cadastrado!","ok");
    }
  }catch(e){console.error(e);toast("Erro ao salvar","err")}
  finally{btn.disabled=false;btn.textContent="Cadastrar produto"; uploadFile = null}
};

// ══════════════════════════════════════════════════════════════
//  CONFIGURAÇÕES DA EMPRESA
// ══════════════════════════════════════════════════════════════
const LS_CFG = "catalogo_cfg_v1";
const DEFAULT_CFG = {
  company:"",cnpj:"",phone:"",email:"",address:"",seller:"",logoUrl:"",
  validity:10,payment:"A combinar",freight:"No recebimento",
  customText:"Criamos produtos únicos com muito carinho!\nTrabalhamos com gravação a laser, sublimação, silk, tampografia, UV digital, DTF, gravação 360°, entre outras técnicas, personalizando com nomes, logotipos, datas e muito mais.\nNossa equipe está pronta para transformar sua ideia em algo especial.",
  delivery:"Os prazos de entrega variam de acordo com o tipo de produto. Prazo a combinar com o vendedor.",
  sellerTitle:"Especialista em Brindes Personalizados",
  proposalCount:148
};

function loadCfg(){try{const r=localStorage.getItem(LS_CFG);if(r)return{...DEFAULT_CFG,...JSON.parse(r)}}catch(_){}return{...DEFAULT_CFG}}
function saveCfg(cfg){localStorage.setItem(LS_CFG,JSON.stringify(cfg))}

function openSettings(){
  const cfg=loadCfg();
  document.getElementById("s-company").value=cfg.company||"";
  document.getElementById("s-cnpj").value=cfg.cnpj||"";
  document.getElementById("s-phone").value=cfg.phone||"";
  document.getElementById("s-email").value=cfg.email||"";
  document.getElementById("s-address").value=cfg.address||"";
  document.getElementById("s-seller").value=cfg.seller||"";
  document.getElementById("s-validity").value=cfg.validity||10;
  document.getElementById("s-payment").value=cfg.payment||"";
  document.getElementById("s-freight").value=cfg.freight||"";
  document.getElementById("s-custom-text").value=cfg.customText||"";
  document.getElementById("s-delivery").value=cfg.delivery||"";
  document.getElementById("s-title").value=cfg.sellerTitle||"";
  if(cfg.logoUrl){
    document.getElementById("logo-preview").src=cfg.logoUrl;
    document.getElementById("logo-preview").style.display="block";
    document.getElementById("logo-placeholder").style.display="none";
  }else{
    document.getElementById("logo-preview").style.display="none";
    document.getElementById("logo-placeholder").style.display="block";
  }
  openModal("modal-settings");
}
document.getElementById("btn-settings").onclick=openSettings;

document.getElementById("logo-input").addEventListener("change",e=>{
  const f=e.target.files?.[0];if(!f)return;
  const r=new FileReader();
  r.onload=ev=>{
    document.getElementById("logo-preview").src=ev.target.result;
    document.getElementById("logo-preview").style.display="block";
    document.getElementById("logo-placeholder").style.display="none";
  };
  r.readAsDataURL(f);
});

document.getElementById("settings-save-btn").onclick=()=>{
  const cfg=loadCfg();
  cfg.company=document.getElementById("s-company").value.trim();
  cfg.cnpj=document.getElementById("s-cnpj").value.trim();
  cfg.phone=document.getElementById("s-phone").value.trim();
  cfg.email=document.getElementById("s-email").value.trim();
  cfg.address=document.getElementById("s-address").value.trim();
  cfg.seller=document.getElementById("s-seller").value.trim();
  cfg.validity=parseInt(document.getElementById("s-validity").value)||10;
  cfg.payment=document.getElementById("s-payment").value.trim();
  cfg.freight=document.getElementById("s-freight").value.trim();
  cfg.customText=document.getElementById("s-custom-text").value.trim();
  cfg.delivery=document.getElementById("s-delivery").value.trim();
  cfg.sellerTitle=document.getElementById("s-title").value.trim();
  const logoSrc=document.getElementById("logo-preview").src;
  if(logoSrc&&!logoSrc.endsWith("undefined"))cfg.logoUrl=logoSrc;
  saveCfg(cfg);
  closeModal("modal-settings");
  toast("Configurações salvas!","ok");
};

// ══════════════════════════════════════════════════════════════
//  PDF — MODELO PROPOSTA COMERCIAL
// ══════════════════════════════════════════════════════════════
async function generatePDF(){
  if(!cart.length)return;
  if(!selectedClient){
    document.getElementById("no-client-warn").classList.remove("hidden");
    toast("Selecione um cliente antes de gerar o PDF","err");
    return;
  }

  const cfg=loadCfg();
  // increment proposal number
  cfg.proposalCount=(cfg.proposalCount||148)+1;
  saveCfg(cfg);
  // Save order metadata to history before opening PDF window
  try{
    const order = buildOrderObject();
    // ensure proposalNumber is current
    order.proposalNumber = cfg.proposalCount;
    await saveOrderToHistory(order);
  }catch(e){ console.error('error saving order to history',e); }

  const c=selectedClient;
  const total=cartTotal();
  const totalQty=cartQty();
  const now=new Date();
  const fmtD=d=>d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"});
  const validUntil=new Date(now);validUntil.setDate(validUntil.getDate()+(cfg.validity||10));

  // ── Cabeçalho da empresa ─────────────────────────────────────
  const logoHtml=cfg.logoUrl
    ?`<img src="${cfg.logoUrl}" style="max-height:90px;max-width:180px;object-fit:contain;margin:0 auto 8px;display:block" alt="Logo">`
    :`<div style="font-size:2.5rem;text-align:center">🏢</div>`;

  const companyHtml=`
    <div style="text-align:center;padding:1.25rem 1rem .75rem;border-bottom:2px solid #222">
      ${logoHtml}
      ${cfg.company?`<div style="font-weight:700;font-size:1rem;margin-bottom:.2rem">${cfg.company}</div>`:""}
      ${cfg.cnpj?`<div style="font-size:.82rem">CNPJ: ${cfg.cnpj}${cfg.phone?" &nbsp;|&nbsp; FONE: "+cfg.phone:""}</div>`:""}
      ${cfg.address?`<div style="font-size:.78rem;margin-top:.15rem">${cfg.address}</div>`:""}
      ${cfg.seller?`<div style="font-size:.8rem;margin-top:.2rem">Especialista em vendas: <strong>${cfg.seller}</strong></div>`:""}
      ${cfg.email?`<div style="font-size:.78rem"><a href="mailto:${cfg.email}" style="color:#000">${cfg.email}</a></div>`:""}
    </div>`;

  // ── Número da proposta ───────────────────────────────────────
  const proposalHtml=`
    <div style="text-align:center;padding:.6rem 1rem .5rem">
      <div style="font-size:1.2rem;font-weight:700">Proposta Nº ${cfg.proposalCount}</div>
    </div>`;

  // ── Bloco Para (cliente) + tabela número/data ────────────────
  const clientHtml=`
    <div style="display:flex;gap:0;margin:0 0 0;border:1px solid #999;border-radius:4px;overflow:hidden">
      <div style="flex:1;padding:.75rem 1rem;border-right:1px solid #999">
        <div style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.3px;margin-bottom:.4rem">Para</div>
        <div style="font-weight:700;font-size:.9rem">Aos Cuidados de: ${c.contact||c.name}</div>
        <div style="font-weight:700;font-size:.85rem">Empresa: ${c.name}</div>
        ${c.doc?`<div style="font-size:.82rem">CNPJ: ${c.doc}</div>`:""}
        ${c.address?`<div style="font-size:.8rem">${c.address}</div>`:""}
        ${c.phone?`<div style="font-size:.8rem">Tel: ${c.phone}</div>`:""}
        ${c.email?`<div style="font-size:.8rem">${c.email}</div>`:""}
      </div>
      <div style="min-width:180px">
        <table style="width:100%;height:100%;border-collapse:collapse;font-size:.82rem">
          <tr style="border-bottom:1px solid #999">
            <td style="padding:.5rem .75rem;border-right:1px solid #999;font-weight:600">Número da Proposta</td>
            <td style="padding:.5rem .75rem;text-align:center;font-weight:700">${cfg.proposalCount}</td>
          </tr>
          <tr>
            <td style="padding:.5rem .75rem;border-right:1px solid #999;font-weight:600">Data</td>
            <td style="padding:.5rem .75rem;text-align:center">${fmtD(now)}</td>
          </tr>
        </table>
      </div>
    </div>`;

  // ── Condições ────────────────────────────────────────────────
  const condHtml=`
    <div style="font-size:.82rem;line-height:1.7;margin-top:.75rem">
      <p><strong>Validade da Proposta:</strong> Esta proposta é válida até o dia ${fmtD(validUntil)}</p>
      <p><strong>Condições de Pagamento:</strong> ${cfg.payment||"A combinar"}</p>
      <p><strong>Frete:</strong> <span style="background:#ff0;padding:0 3px">${(cfg.freight||"A combinar").toUpperCase()}</span></p>
      ${cfg.customText?`<div style="margin-top:.5rem"><p><strong>Personalização de Produtos:</strong></p><p style="white-space:pre-line">${cfg.customText}</p></div>`:""}
      ${cfg.delivery?`<div style="margin-top:.4rem"><p><strong>Prazos de entrega:</strong></p><p style="white-space:pre-line">${cfg.delivery}</p></div>`:""}
      ${cfg.seller?`<p style="margin-top:.4rem">Especialista em vendas de Brindes: <strong>${cfg.seller}</strong></p>`:""}
      <p style="margin-top:.2rem">Aos cuidados de: <strong>${c.contact||c.name}</strong></p>
    </div>`;

  // ── Linhas da tabela de itens (usa overrideTotal quando presente) ──
  const itemRows=cart.map((item,idx)=>{
    const p = item.product;
    const qty = item.qty;
    const lt = (typeof item.overrideTotal === 'number') ? item.overrideTotal : p.price*qty;
    const imgCell = p.imageUrl
      ?`<div style="width:130px;height:130px;display:flex;align-items:center;justify-content:center;border-radius:4px;overflow:hidden;background:#fff"><img src="${p.imageUrl}" style="max-width:130px;max-height:130px;width:auto;height:auto;display:block;object-fit:contain" alt="${p.name}"></div>`
      :`<div style="width:130px;height:130px;background:#f0f0f0;display:flex;align-items:center;justify-content:center;font-size:3.5rem;border-radius:4px">${p.emoji||"📦"}</div>`;
    return`<tr style="border-top:1px solid #bbb">
      <td style="padding:.6rem;text-align:center;vertical-align:middle;width:32px;font-size:.85rem;font-weight:600;border-right:1px solid #bbb">${idx+1}</td>
      <td style="padding:.6rem;text-align:center;vertical-align:middle;width:140px;border-right:1px solid #bbb">${imgCell}</td>
      <td style="padding:.6rem .75rem;vertical-align:top;font-size:.82rem;border-right:1px solid #bbb">
        <div style="font-weight:700;font-size:.88rem;margin-bottom:.2rem">${p.code}</div>
        <div style="font-weight:700;font-size:.88rem;margin-bottom:.35rem">${p.name}</div>
        <div style="font-style:italic;line-height:1.55">${p.description}</div>
      </td>
      <td style="padding:.6rem;text-align:center;vertical-align:middle;font-weight:700;width:50px;border-right:1px solid #bbb">${qty.toLocaleString('pt-BR')}</td>
      <td style="padding:.6rem;text-align:right;vertical-align:middle;font-weight:600;width:80px;border-right:1px solid #bbb">${Number(p.price).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
      <td style="padding:.6rem;text-align:right;vertical-align:middle;font-weight:700;width:85px">${Number(lt).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
    </tr>`;
  }).join("");

  // ── Totais ───────────────────────────────────────────────────
  const totaisHtml=`
    <table style="width:100%;border-collapse:collapse;font-size:.82rem;margin-top:0;border-top:2px solid #bbb">
      <tr style="background:#f5f5f5">
        <td style="padding:.5rem .75rem;font-weight:700;border-right:1px solid #bbb;text-align:center;width:32px">Nº de Itens</td>
        <td style="padding:.5rem .75rem;font-weight:700;border-right:1px solid #bbb;text-align:center">Soma das Qtdes</td>
        <td style="padding:.5rem .75rem;font-weight:700;border-right:1px solid #bbb;text-align:center">Total outros itens</td>
        <td style="padding:.5rem .75rem;font-weight:700;border-right:1px solid #bbb;text-align:center">Total dos itens</td>
        <td style="padding:.5rem .75rem;font-weight:700;border-right:1px solid #bbb;text-align:center">Frete</td>
        <td style="padding:.5rem .75rem;font-weight:700;text-align:center">Total da proposta</td>
      </tr>
      <tr>
        <td style="padding:.5rem .75rem;text-align:center;border-right:1px solid #ddd">${cart.length}</td>
        <td style="padding:.5rem .75rem;text-align:center;border-right:1px solid #ddd">${totalQty}</td>
        <td style="padding:.5rem .75rem;text-align:center;border-right:1px solid #ddd">R$ 00,00</td>
        <td style="padding:.5rem .75rem;text-align:center;border-right:1px solid #ddd">R$ ${Number(total).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
        <td style="padding:.5rem .75rem;text-align:center;border-right:1px solid #ddd">—</td>
        <td style="padding:.5rem .75rem;text-align:center;font-weight:700;font-size:.95rem">R$ ${Number(total).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
      </tr>
    </table>`;

  // ── Rodapé / assinatura ──────────────────────────────────────
  const footerHtml=`
    <div style="margin-top:1.5rem;border-top:1px solid #ccc;padding-top:1rem">
      <div style="font-size:.82rem;line-height:1.8">
        <p><strong>Observações</strong></p>
        <p>Atenciosamente,</p>
        <p><strong>${cfg.seller||"Vendedor"}</strong></p>
        ${cfg.sellerTitle?`<p>${cfg.sellerTitle}</p>`:""}
        ${cfg.phone?`<p>Fone: ${cfg.phone}</p>`:""}
      </div>
      <div style="margin-top:2rem;display:flex;align-items:flex-end;justify-content:space-between;font-size:.8rem">
        <div>
          <p style="margin-bottom:.25rem">Data da aprovação</p>
          <p style="border-bottom:1px solid #333;min-width:120px;padding-bottom:2px">&nbsp;&nbsp;/&nbsp;&nbsp;/&nbsp;&nbsp;</p>
        </div>
        <div style="text-align:center">
          <div style="border-top:1px solid #333;min-width:200px;padding-top:.25rem">Assinatura do cliente</div>
          <div style="margin-top:.2rem">Proposta N°: ${cfg.proposalCount}</div>
        </div>
        <div style="text-align:right;font-weight:700;font-size:1rem">
          R$ ${total.toFixed(2).replace(".",",")}
        </div>
      </div>
    </div>`;

  const html=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
  <title>Proposta ${cfg.proposalCount} — ${c.name}</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Times New Roman',Times,serif;color:#000;background:#fff;font-size:14px}
    @media print{@page{size:A4;margin:10mm}.no-print{display:none!important}body{padding:0}}
    .wrap{max-width:780px;margin:0 auto;padding:0 12px}
    .no-print{padding:.75rem 12px;text-align:left}
    .print-btn{background:#3C3489;color:#fff;border:none;border-radius:6px;padding:.5rem 1rem;font-size:.85rem;cursor:pointer;font-family:sans-serif}
    table{font-family:'Times New Roman',Times,serif}
  </style>
  </head><body>
  <div class="no-print"><button class="print-btn" onclick="window.print()">🖨 Imprimir / Salvar PDF</button></div>
  <div class="wrap">
    ${companyHtml}
    ${proposalHtml}
    ${clientHtml}
    ${condHtml}
    <h4 style="margin-top:.75rem;margin-bottom:.4rem;font-size:.85rem">Itens da proposta comercial</h4>
    <table style="width:100%;border-collapse:collapse;border:1px solid #bbb;font-size:.82rem">
      <thead>
        <tr style="background:#f0f0f0;border-bottom:2px solid #bbb">
          <th style="padding:.5rem .4rem;text-align:center;border-right:1px solid #bbb;width:32px">&nbsp;</th>
          <th style="padding:.5rem;text-align:center;border-right:1px solid #bbb;width:140px">Imagem do produto</th>
          <th style="padding:.5rem .75rem;text-align:center;border-right:1px solid #bbb">Descrição do produto/serviço</th>
          <th style="padding:.5rem .4rem;text-align:center;border-right:1px solid #bbb;width:50px">Qtd.</th>
          <th style="padding:.5rem .4rem;text-align:center;border-right:1px solid #bbb;width:80px">Preço un.</th>
          <th style="padding:.5rem .4rem;text-align:center;width:85px">Preço total</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>
    ${totaisHtml}
    ${footerHtml}
  </div>
  </body></html>`;

  const w=window.open("","_blank","width=980,height=760");
  w.document.write(html);w.document.close();w.focus();setTimeout(()=>w.print(),600);
}

// ══════════════════════════════════════════════════════════════
//  CONTENT LOADER (após login)
// ══════════════════════════════════════════════════════════════
let _contentLoaded = false;
async function loadContent(){
  if(_contentLoaded) return;
  _contentLoaded = true;
  grid.innerHTML=`<div class="loader"><div class="spinner"></div></div>`;
  try{
    const isAuth = !!authToken;
    all = await DB.listProd();
    filtered=[...all];
    renderGrid();updateLabel();updateNextCode();buildEmojis();updateCartUI();
    if(isAuth){
      clients = await DB.listCli();
      renderClientsModal();updateClientDropdown();
    }
  }catch(e){
    console.error(e);
    grid.innerHTML=`<div class="empty-state"><div class="ei">⚠️</div><h3>Erro ao carregar</h3><p>Verifique o console e as configurações do Firebase</p></div>`;
  }
}

// ══════════════════════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════════════════════
async function init(){
  // Bloqueia a UI até o Firebase resolver o estado de auth
  grid.innerHTML=`<div class="loader"><div class="spinner"></div></div>`;
  await fbInit();
  const { getAuth, onAuthStateChanged, signOut } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
  onAuthStateChanged(getAuth(), async (user) => {
    if(_registering) return; // ignora disparos durante o fluxo de registro
    if(user){
      const userData=await DB.getUsuario(user.uid);
      if(userData && userData.status==="pendente"){
        await signOut(getAuth());
        authToken=null;userRole=null;_currentUid=null;updateAuthUI();updateAdminBtn();
        grid.innerHTML=`<div class="empty-state"><div class="ei">⏳</div><h3>Aguardando aprovação</h3><p>Sua solicitação está sendo analisada por um administrador.</p></div>`;
        toast("Conta aguardando aprovação","err");
        return;
      }
      if(userData && userData.status==="rejeitado"){
        await signOut(getAuth());
        authToken=null;userRole=null;_currentUid=null;updateAuthUI();updateAdminBtn();
        grid.innerHTML=`<div class="empty-state"><div class="ei">🚫</div><h3>Acesso negado</h3><p>Sua solicitação foi recusada. Entre em contato com o administrador.</p></div>`;
        toast("Acesso negado pelo administrador","err");
        return;
      }
      // Sem doc = usuário legado → criar como admin (bootstrap)
      if(!userData){
        await DB.saveUsuario(user.uid,{name:user.email,email:user.email,status:"aprovado",role:"admin"});
        userRole="admin";
      } else {
        userRole=userData.role||"user";
      }
      _currentUid=user.uid;
      authToken=await user.getIdToken();
      localStorage.setItem("auth_token",authToken);
      updateAuthUI();updateAdminBtn();
      closeModal("modal-login");
      _contentLoaded=false;
      loadContent();
    } else {
      authToken=null;userRole=null;_currentUid=null;
      updateAuthUI();updateAdminBtn();
      // Nenhum usuário logado — abre o modal de login
      grid.innerHTML=`<div class="empty-state"><div class="ei">🔒</div><h3>Faça login para continuar</h3><p>Use o botão <strong>Entrar</strong> no menu para acessar o catálogo.</p></div>`;
      openModal('modal-login');
    }
  });
}
// load auth state then init
loadAuth();
init();
