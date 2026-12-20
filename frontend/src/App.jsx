import { useEffect, useState } from 'react';
const seedClients = [{id:1,shop_name:'RK Foods',shop_type:'restaurant',owner_name:'Rama Krishna',whatsapp_number:'9515543247',address:'Nandhi Nagar, Road No 14, Banjara Hills',timings:'Morning 7 AM to 12 PM',plan:'trial',status:'trial'}];
const seedMenu = [
 {id:1,client_id:1,name:'Idly',price:30,category:'Breakfast'},{id:2,client_id:1,name:'Poori',price:40,category:'Breakfast'},
 {id:3,client_id:1,name:'Bonda',price:40,category:'Breakfast'},{id:4,client_id:1,name:'Wada',price:40,category:'Breakfast'}];
const seedBiz = {business_name:'Your AI Automation Business',owner:'Ramesh',city:'Hyderabad',whatsapp_number:''};
const tabs = ['Pitch & Demo','Dashboard','Clients','Menu','Orders','Customers','Reports','Pricing','Settings'];
const emptyForm = {shop_name:'',owner_name:'',whatsapp_number:'',address:'',timings:'',shop_type:'restaurant',plan:'trial',status:'trial'};

function load(key, fallback){
  try{ const v = localStorage.getItem('waa_'+key); return v ? JSON.parse(v) : fallback; }catch{ return fallback; }
}

export default function App(){
 const [tab,setTab]=useState('Pitch & Demo');
 const [clients,setClients]=useState(()=>load('clients',seedClients));
 const [menu,setMenu]=useState(()=>load('menu',seedMenu));
 const [orders,setOrders]=useState(()=>load('orders',[]));
 const [biz,setBiz]=useState(()=>load('settings',seedBiz));
 const [chat,setChat]=useState([{from:'ai',text:'Namaste! RK Foods ki swagatam. Menu: Idly ₹30, Poori ₹40, Bonda ₹40, Wada ₹40. Em kavali?'}]);
 const [form,setForm]=useState(emptyForm);
 const [editingId,setEditingId]=useState(null);
 const [itemForms,setItemForms]=useState({}); // client_id -> {name,price,category}
 const [editingItem,setEditingItem]=useState(null); // {id, client_id, name, price, category}

 useEffect(()=>{ try{localStorage.setItem('waa_clients',JSON.stringify(clients))}catch{} },[clients]);
 useEffect(()=>{ try{localStorage.setItem('waa_menu',JSON.stringify(menu))}catch{} },[menu]);
 useEffect(()=>{ try{localStorage.setItem('waa_orders',JSON.stringify(orders))}catch{} },[orders]);
 useEffect(()=>{ try{localStorage.setItem('waa_settings',JSON.stringify(biz))}catch{} },[biz]);

 const revenue = orders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+(o.total||0),0);
 const firstClient = clients[0];

 function demoOrder(item){
   setChat(c=>[...c,{from:'me',text:`1 ${item.name} kavali`},
     {from:'ai',text:`Ok! 1 x ${item.name} = ₹${item.price}. Mee peru, phone, address cheppandi. Order confirm chestha.`}]);
   const order={id:Date.now(),client_id:item.client_id,customer_name:'Demo Customer',customer_phone:'',items:[{name:item.name,qty:1}],total:item.price,status:'pending',source:'demo'};
   setOrders(o=>[order,...o]);
 }

 function saveClient(e){ e.preventDefault();
   if(editingId){
     setClients(x=>x.map(c=>c.id===editingId?{...c,...form}:c));
     alert('Client updated: '+form.shop_name);
   } else {
     setClients(x=>[...x,{id:Date.now(),...form}]);
     alert('Client added: '+form.shop_name);
   }
   setForm(emptyForm); setEditingId(null);
 }
 function editClient(c){
   setEditingId(c.id);
   setForm({shop_name:c.shop_name||'',owner_name:c.owner_name||'',whatsapp_number:c.whatsapp_number||'',
     address:c.address||'',timings:c.timings||'',shop_type:c.shop_type||'restaurant',
     plan:c.plan||'trial',status:c.status||'trial'});
   window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'});
 }
 function cancelEdit(){ setEditingId(null); setForm(emptyForm); }
 function deleteClient(c){
   if(!window.confirm('Delete client "'+c.shop_name+'"? Menu kuda delete avuthundi.')) return;
   setClients(x=>x.filter(y=>y.id!==c.id));
   setMenu(x=>x.filter(m=>m.client_id!==c.id));
   if(editingId===c.id) cancelEdit();
 }

 function itemFormFor(cid){ return itemForms[cid] || {name:'',price:'',category:''}; }
 function setItemForm(cid,patch){ setItemForms(f=>({...f,[cid]:{...itemFormFor(cid),...patch}})); }
 function addItem(e,cid){ e.preventDefault();
   const f=itemFormFor(cid); if(!f.name.trim()) return;
   setMenu(m=>[...m,{id:Date.now(),client_id:cid,name:f.name.trim(),price:Number(f.price)||0,category:f.category.trim()||'General'}]);
   setItemForms(x=>({...x,[cid]:{name:'',price:'',category:''}}));
 }
 function saveItem(e){ e.preventDefault(); if(!editingItem) return;
   setMenu(m=>m.map(x=>x.id===editingItem.id?{...x,name:editingItem.name.trim(),price:Number(editingItem.price)||0,category:editingItem.category.trim()||'General'}:x));
   setEditingItem(null);
 }
 function deleteItem(m){
   if(!window.confirm('Delete "'+m.name+'"?')) return;
   setMenu(x=>x.filter(y=>y.id!==m.id));
   if(editingItem && editingItem.id===m.id) setEditingItem(null);
 }
 function setStatus(id,status){ setOrders(o=>o.map(x=>x.id===id?{...x,status}:x)); }

 return <div>
  <header><h1>💬 {biz.business_name}</h1><div>WhatsApp AI Assistant for shops — orders & bookings 24×7</div></header>
  <nav>{tabs.map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</nav>
  <main>
   {tab==='Pitch & Demo' && <div>
     <div className="demo">DEMO SIMULATION — real WhatsApp API not connected yet.</div>
     <div className="card"><h2>Customer orders on WhatsApp, AI replies instantly</h2>
     <p>No missed orders. Owner gets order list. Setup ₹9,999 (first 3 clients ₹4,999) + ₹2,999/month. 7-day free trial.</p></div>
     <div className="chat">{chat.map((m,i)=><div key={i} className={'msg '+(m.from==='me'?'me':'')}>{m.text}</div>)}
     <p><b>Tap to order (demo){firstClient? ' — '+firstClient.shop_name:''}:</b></p>
     {firstClient && menu.filter(m=>m.client_id===firstClient.id).map(m=><button key={m.id} className="btn" style={{margin:'6px 0'}} onClick={()=>demoOrder(m)}>{m.name} — ₹{m.price}</button>)}
     {!firstClient && <p>No client yet — Clients tab lo add cheyandi.</p>}
     </div></div>}

   {tab==='Dashboard' && <div className="grid">
     <div className="card"><div className="big">{clients.length}</div>Clients</div>
     <div className="card"><div className="big">{orders.length}</div>Orders</div>
     <div className="card"><div className="big">{orders.filter(o=>o.status==='pending').length}</div>Pending</div>
     <div className="card"><div className="big">₹{revenue}</div>Revenue</div>
     <div className="card"><div className="big">₹50,000</div>Monthly goal — {clients.length} client(s), need 17 at ₹2,999</div>
   </div>}

   {tab==='Clients' && <div>
     {clients.length===0 && <div className="card">No clients yet. Kindha form lo add cheyandi.</div>}
     {clients.map(c=><div className="card" key={c.id}><b>{c.shop_name}</b> ({c.shop_type})<br/>
       Owner: {c.owner_name} · WhatsApp: {c.whatsapp_number}<br/>{c.address}<br/>{c.timings} · Plan: {c.plan} · {c.status}
       <div style={{display:'flex',gap:8,marginTop:10}}>
         <button className="btn" onClick={()=>editClient(c)}>✏️ Edit</button>
         <button onClick={()=>deleteClient(c)} style={{background:'#fee2e2',color:'#991b1b',border:'1px solid #fecaca',borderRadius:10,padding:'10px 14px',fontWeight:700}}>🗑 Delete</button>
       </div></div>)}
     <form className="card" onSubmit={saveClient}><h3>{editingId?'Edit client':'Add client'}</h3>
       <input required placeholder="Shop name" value={form.shop_name} onChange={e=>setForm({...form,shop_name:e.target.value})}/>
       <input placeholder="Owner name" value={form.owner_name} onChange={e=>setForm({...form,owner_name:e.target.value})}/>
       <input placeholder="WhatsApp number" value={form.whatsapp_number} onChange={e=>setForm({...form,whatsapp_number:e.target.value})}/>
       <input placeholder="Address / area" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/>
       <input placeholder="Timings" value={form.timings} onChange={e=>setForm({...form,timings:e.target.value})}/>
       <select value={form.shop_type} onChange={e=>setForm({...form,shop_type:e.target.value})}>
         <option value="restaurant">Restaurant</option><option value="salon">Salon</option>
         <option value="kirana">Kirana</option><option value="clinic">Clinic</option><option value="coaching">Coaching</option>
         <option value="jewellery">Jewellery</option><option value="other">Other</option>
       </select>
       <select value={form.plan} onChange={e=>setForm({...form,plan:e.target.value})}>
         <option value="trial">Plan: Free Trial</option><option value="starter">Plan: Starter ₹2,999</option>
         <option value="growth">Plan: Growth ₹4,999</option><option value="pro">Plan: Pro ₹7,999</option>
       </select>
       <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
         <option value="trial">Status: Trial</option><option value="active">Status: Active</option>
         <option value="paused">Status: Paused</option>
       </select>
       <button className="btn">{editingId?'Save changes':'Add client (7-day trial)'}</button>
       {editingId && <button type="button" onClick={cancelEdit} style={{marginTop:8,width:'100%',padding:10,borderRadius:10,border:'1px solid #ddd',background:'#fff'}}>Cancel edit</button>}
     </form>
   </div>}

   {tab==='Menu' && <div>
     {clients.length===0 && <div className="card">No clients yet — Clients tab lo mundu add cheyandi.</div>}
     {clients.map(c=>{ const f=itemFormFor(c.id); return <div className="card" key={c.id}><h3>{c.shop_name}</h3>
       {menu.filter(m=>m.client_id===c.id).map(m=>
         editingItem && editingItem.id===m.id ?
         <form key={m.id} onSubmit={saveItem} style={{border:'1px solid #ddd',borderRadius:10,padding:10,margin:'8px 0'}}>
           <input required placeholder="Item name" value={editingItem.name} onChange={e=>setEditingItem({...editingItem,name:e.target.value})}/>
           <input placeholder="Price ₹" type="number" min="0" value={editingItem.price} onChange={e=>setEditingItem({...editingItem,price:e.target.value})}/>
           <input placeholder="Category" value={editingItem.category} onChange={e=>setEditingItem({...editingItem,category:e.target.value})}/>
           <button className="btn">Save item</button>
           <button type="button" onClick={()=>setEditingItem(null)} style={{marginTop:8,width:'100%',padding:10,borderRadius:10,border:'1px solid #ddd',background:'#fff'}}>Cancel</button>
         </form> :
         <div className="row" key={m.id} style={{alignItems:'center'}}>
           <span>{m.name} <small style={{color:'#888'}}>({m.category||'General'})</small></span>
           <span style={{display:'flex',gap:6,alignItems:'center'}}><b>₹{m.price}</b>
             <button onClick={()=>setEditingItem({id:m.id,client_id:c.id,name:m.name,price:m.price,category:m.category||''})}>✏️</button>
             <button onClick={()=>deleteItem(m)} style={{background:'#fee2e2',color:'#991b1b',border:'1px solid #fecaca',borderRadius:8}}>🗑</button>
           </span>
         </div>)}
       {menu.filter(m=>m.client_id===c.id).length===0 && <p>No items yet — kindha add cheyandi.</p>}
       <form onSubmit={e=>addItem(e,c.id)} style={{marginTop:12,borderTop:'1px solid #eee',paddingTop:12}}>
         <b>Add item</b>
         <input required placeholder="Item name (ex: Dosa)" value={f.name} onChange={e=>setItemForm(c.id,{name:e.target.value})}/>
         <input placeholder="Price ₹" type="number" min="0" value={f.price} onChange={e=>setItemForm(c.id,{price:e.target.value})}/>
         <input placeholder="Category (ex: Breakfast)" value={f.category} onChange={e=>setItemForm(c.id,{category:e.target.value})}/>
         <button className="btn">+ Add item</button>
       </form>
     </div>;})}
   </div>}

   {tab==='Orders' && <div>{orders.length===0?<div className="card">No orders yet. Try Pitch & Demo order.</div>:
     orders.map(o=><div className="card" key={o.id}><div className="row"><b>₹{o.total} — {o.status}</b><span>{o.source}</span></div>
       <div>{(o.items||[]).map((i,x)=><span key={x}>{i.qty||1} x {i.name} </span>)}</div>
       <div style={{display:'flex',gap:8,marginTop:10}}>
       {['confirmed','delivered','cancelled'].map(s=><button key={s} onClick={()=>setStatus(o.id,s)}>{s}</button>)}
       </div></div>)}</div>}

   {tab==='Customers' && <div className="card">{orders.length===0?'No customers yet.':
     [...new Set(orders.map(o=>o.customer_name))].map((n,i)=><div key={i}>{n}</div>)}</div>}

   {tab==='Reports' && <div className="card"><h3>Revenue report</h3>
     <p>Total revenue: <b>₹{revenue}</b> · Orders: {orders.length}</p>
     <p>Goal: ₹50,000/month = 17 clients x ₹2,999. Current clients: {clients.length}.</p></div>}

   {tab==='Pricing' && <div className="grid">
     <div className="card"><h3>Free Trial</h3><div className="big">₹0</div>7 days</div>
     <div className="card"><h3>Starter ⭐</h3><div className="big">₹2,999/mo</div>Setup ₹9,999 · first 3 clients ₹4,999</div>
     <div className="card"><h3>Growth</h3><div className="big">₹4,999/mo</div>More orders + reports</div>
     <div className="card"><h3>Pro</h3><div className="big">₹7,999/mo</div>Multi-shop</div>
   </div>}

   {tab==='Settings' && <div className="card"><h3>Your business</h3>
     <input value={biz.business_name} onChange={e=>setBiz({...biz,business_name:e.target.value})} placeholder="Business name"/>
     <input value={biz.owner} onChange={e=>setBiz({...biz,owner:e.target.value})} placeholder="Your name"/>
     <input value={biz.city} onChange={e=>setBiz({...biz,city:e.target.value})} placeholder="City"/>
     <input value={biz.whatsapp_number} onChange={e=>setBiz({...biz,whatsapp_number:e.target.value})} placeholder="Your WhatsApp number"/>
     <p>Edits ee phone/browser lone save avuthayi (localStorage). Refresh chesina untayi.</p>
     <p className="demo">WhatsApp API not connected yet — follow WHATSAPP_API_GUIDE.md after first paying client.</p>
   </div>}
  </main></div>;
}
