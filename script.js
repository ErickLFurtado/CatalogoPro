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
  delProd:  async(id)=>{await fbInit();const{doc,deleteDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await deleteDoc(doc(_db,"produtos",id));try{await deleteDoc(doc(_db,"img",id))}catch(_){}},
  upload:   async(file)=>new Promise((res,rej)=>{const r=new FileReader();r.onload=e=>res({base64:e.target.result});r.onerror=rej;r.readAsDataURL(file)}),
  listCli:  async()=>{await fbInit();const{collection,getDocs,query,orderBy,where}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");return(await getDocs(query(collection(_db,"clientes"),where("userId","==",_currentUid),orderBy("name")))).docs.map(d=>({id:d.id,...d.data()}))},
  saveCli:  async(d)=>{await fbInit();const{collection,addDoc,doc,setDoc,serverTimestamp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");if(d.id){const ref=doc(_db,"clientes",d.id);await setDoc(ref,{...d},{ merge:true });return d;}const ref=await addDoc(collection(_db,"clientes"),{...d,userId:_currentUid,createdAt:serverTimestamp()});return{id:ref.id,...d}},
  delCli:   async(id)=>{await fbInit();const{doc,deleteDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await deleteDoc(doc(_db,"clientes",id))},
  getUsuario:   async(uid)=>{await fbInit();const{doc,getDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");const s=await getDoc(doc(_db,"usuarios",uid));return s.exists()?{id:s.id,...s.data()}:null},
  listUsuarios: async()=>{await fbInit();const{collection,getDocs,query,orderBy}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");return(await getDocs(query(collection(_db,"usuarios"),orderBy("createdAt","desc")))).docs.map(d=>({id:d.id,...d.data()}))},
  saveUsuario:  async(uid,data)=>{await fbInit();const{doc,setDoc,serverTimestamp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await setDoc(doc(_db,"usuarios",uid),{...data,createdAt:serverTimestamp()})},
  updateUsuario:async(uid,data)=>{await fbInit();const{doc,updateDoc}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");await updateDoc(doc(_db,"usuarios",uid),data)},
};

// ══════════════════════════════════════════════════════════════
//  STATE
// ══════════════════════════════════════════════════════════════
let all=[],filtered=[],cart=[],clients=[],selectedClient=null;
let uploadFile=null,selEmoji="📦";
let userRole=null,_registering=false,_currentUid=null;
let _adminUsers=[],_adminTab='pendente';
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
      cart.map(i=>`<div class="cart-summary-row"><span>${i.product.name} ×${i.qty}</span><span>${fmtPrice(lineTotal(i))}</span></div>`).join("")+`
      <div class="cart-summary-row total"><span>Total</span><span>${fmtPrice(total)}</span></div>`;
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
        <button class="ci-qty-btn remove" data-id="${p.id}" data-d="-1">−</button>
        <span class="ci-qty" data-id="${p.id}">${qty}</span>
        <button class="ci-qty-btn" data-id="${p.id}" data-d="1">+</button>
      </div>
    </div>`;
  }).join("");
  list.querySelectorAll(".ci-qty-btn").forEach(b=>b.onclick=()=>changeQty(b.dataset.id,Number(b.dataset.d)));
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
    const p=await DB.saveProd({name,description:desc,price:priceRaw,emoji:selEmoji,imageBase64});
    all.unshift(p);filtered=[...all];renderGrid();updateLabel();updateNextCode();
    closeModal("modal-reg");toast("Produto cadastrado!","ok");
  }catch(e){console.error(e);toast("Erro ao salvar","err")}
  finally{btn.disabled=false;btn.textContent="Cadastrar produto"}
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
function generatePDF(){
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
      ?`<img src="${p.imageUrl}" style="width:130px;height:130px;object-fit:cover;display:block;border-radius:4px" alt="${p.name}">`
      :`<div style="width:130px;height:130px;background:#f0f0f0;display:flex;align-items:center;justify-content:center;font-size:3.5rem;border-radius:4px">${p.emoji||"📦"}</div>`;
    return`<tr style="border-top:1px solid #bbb">
      <td style="padding:.6rem;text-align:center;vertical-align:middle;width:32px;font-size:.85rem;font-weight:600;border-right:1px solid #bbb">${idx+1}</td>
      <td style="padding:.6rem;text-align:center;vertical-align:middle;width:140px;border-right:1px solid #bbb">${imgCell}</td>
      <td style="padding:.6rem .75rem;vertical-align:top;font-size:.82rem;border-right:1px solid #bbb">
        <div style="font-weight:700;font-size:.88rem;margin-bottom:.2rem">${p.code}</div>
        <div style="font-weight:700;font-size:.88rem;margin-bottom:.35rem">${p.name}</div>
        <div style="font-style:italic;line-height:1.55">${p.description}</div>
      </td>
      <td style="padding:.6rem;text-align:center;vertical-align:middle;font-weight:700;width:50px;border-right:1px solid #bbb">${qty}</td>
      <td style="padding:.6rem;text-align:right;vertical-align:middle;font-weight:600;width:80px;border-right:1px solid #bbb">${Number(p.price).toFixed(2).replace(".",",")}</td>
      <td style="padding:.6rem;text-align:right;vertical-align:middle;font-weight:700;width:85px">${lt.toFixed(2).replace(".",",")}</td>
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
        <td style="padding:.5rem .75rem;text-align:center;border-right:1px solid #ddd">R$ ${total.toFixed(2).replace(".",",")}</td>
        <td style="padding:.5rem .75rem;text-align:center;border-right:1px solid #ddd">—</td>
        <td style="padding:.5rem .75rem;text-align:center;font-weight:700;font-size:.95rem">R$ ${total.toFixed(2).replace(".",",")}</td>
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
