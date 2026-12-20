import { useEffect, useState } from 'react';
const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const seedClients = [{id:1,shop_name:'RK Foods',shop_type:'restaurant',owner_name:'Rama Krishna',whatsapp_number:'9515543247',address:'Nandhi Nagar, Road No 14, Banjara Hills',timings:'Morning 7 AM to 12 PM',plan:'trial',status:'trial'}];
const seedMenu = [
 {id:1,client_id:1,name:'Idly',price:30},{id:2,client_id:1,name:'Poori',price:40},
 {id:3,client_id:1,name:'Bonda',price:40},{id:4,client_id:1,name:'Wada',price:40}];
const tabs = ['Pitch & Demo','Dashboard','Clients','Menu','Orders','Customers','Reports','Pricing','Settings'];

export default function App(){
 const [tab,setTab]=useState('Pitch & Demo');
 const [clients,setClients]=useState(seedClients);
 const [menu,setMenu]=useState(seedMenu);
 const [orders,setOrders]=useState([]);
 const [chat,setChat]=useState([{from:'ai',text:'Namaste! RK Foods ki swagatam. Menu: Idly ₹30, Poori ₹40, Bonda ₹40, Wada ₹40. Em kavali?'}]);
 const [form,setForm]=useState({shop_name:'',owner_name:'',whatsapp_number:'',address:'',timings:'',shop_type:'restaurant'});
 const [biz,setBiz]=useState({business_name:'Your AI Automation Business',owner:'Ramesh',city:'Hyderabad',whatsapp_number:''});

 useEffect(()=>{ // try backend, fall back to seed demo data
   fetch(API+'/clients').then(r=>r.json()).then(d=>{if(Array.isArray(d)&&d.length)setClients(d)}).catch(()=>{});
   fetch(API+'/menu').then(r=>r.json()).then(d=>{if(Array.isArray(d)&&d.length)setMenu(d)}).catch(()=>{});
   fetch(API+'/orders').then(r=>r.json()).then(d=>{if(Array.isArray(d))setOrders(d)}).catch(()=>{});
 },[]);

 const revenue = orders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+(o.total||0),0);

 function demoOrder(item){
   const total=item.price;
   setChat(c=>[...c,{from:'me',text:`1 ${item.name} kavali`},
     {from:'ai',text:`Ok! 1 x ${item.name} = ₹${total}. Mee peru, phone, address cheppandi. Order confirm chestha.`}]);
   const order={id:Date.now(),client_id:1,customer_name:'Demo Customer',customer_phone:'',items:[{name:item.name,qty:1}],total,status:'pending',source:'demo'};
   setOrders(o=>[order,...o]);
   fetch(API+'/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).catch(()=>{});
 }
 function addClient(e){e.preventDefault();
   const c={id:Date.now(),...form,plan:'trial',status:'trial'};
   setClients(x=>[...x,c]);
   fetch(API+'/clients',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,items:[]})}).catch(()=>{});
   setForm({shop_name:'',owner_name:'',whatsapp_number:'',address:'',timings:'',shop_type:'restaurant'});
   alert('Client added: '+c.shop_name);
 }
 function setStatus(id,status){setOrders(o=>o.map(x=>x.id===id?{...x,status}:x));}

 return <div>
  <header><h1>💬 {biz.business_name}</h1><div>WhatsApp AI Assistant for shops — orders & bookings 24×7</div></header>
  <nav>{tabs.map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</nav>
  <main>
   {tab==='Pitch & Demo' && <div>
     <div className="demo">DEMO SIMULATION — real WhatsApp API not connected yet. See WHATSAPP_API_GUIDE.md</div>
     <div className="card"><h2>Customer orders on WhatsApp, AI replies instantly</h2>
     <p>No missed orders. Owner gets order list. Setup ₹9,999 (first 3 clients ₹4,999) + ₹2,999/month. 7-day free trial.</p></div>
     <div className="chat">{chat.map((m,i)=><div key={i} className={'msg '+(m.from==='me'?'me':'')}>{m.text}</div>)}
     <p><b>Tap to order (demo):</b></p>
     {menu.filter(m=>m.client_id===1).map(m=><button key={m.id} className="btn" style={{margin:'6px 0'}} onClick={()=>demoOrder(m)}>{m.name} — ₹{m.price}</button>)}
     </div></div>}

   {tab==='Dashboard' && <div className="grid">
     <div className="card"><div className="big">{clients.length}</div>Clients</div>
     <div className="card"><div className="big">{orders.length}</div>Orders</div>
     <div className="card"><div className="big">{orders.filter(o=>o.status==='pending').length}</div>Pending</div>
     <div className="card"><div className="big">₹{revenue}</div>Revenue</div>
     <div className="card"><div className="big">₹50,000</div>Monthly goal — {clients.length} client(s), need 17 at ₹2,999</div>
   </div>}

   {tab==='Clients' && <div>
     {clients.map(c=><div className="card" key={c.id}><b>{c.shop_name}</b> ({c.shop_type})<br/>
       Owner: {c.owner_name} · WhatsApp: {c.whatsapp_number}<br/>{c.address}<br/>{c.timings} · Plan: {c.plan} · {c.status}</div>)}
     <form className="card" onSubmit={addClient}><h3>Add client</h3>
       <input required placeholder="Shop name" value={form.shop_name} onChange={e=>setForm({...form,shop_name:e.target.value})}/>
       <input placeholder="Owner name" value={form.owner_name} onChange={e=>setForm({...form,owner_name:e.target.value})}/>
       <input placeholder="WhatsApp number" value={form.whatsapp_number} onChange={e=>setForm({...form,whatsapp_number:e.target.value})}/>
       <input placeholder="Address / area" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/>
       <input placeholder="Timings" value={form.timings} onChange={e=>setForm({...form,timings:e.target.value})}/>
       <select value={form.shop_type} onChange={e=>setForm({...form,shop_type:e.target.value})}>
         <option value="restaurant">Restaurant</option><option value="salon">Salon</option>
         <option value="kirana">Kirana</option><option value="clinic">Clinic</option><option value="coaching">Coaching</option>
       </select><button className="btn">Add client (7-day trial)</button></form>
   </div>}

   {tab==='Menu' && <div>{clients.map(c=><div className="card" key={c.id}><h3>{c.shop_name}</h3>
     {menu.filter(m=>m.client_id===c.id).map(m=><div className="row" key={m.id}><span>{m.name}</span><b>₹{m.price}</b></div>)}
     {menu.filter(m=>m.client_id===c.id).length===0 && <p>No items yet — add via API / next version form.</p>}
   </div>)}</div>}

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
     <p className="demo">WhatsApp API not connected yet — follow WHATSAPP_API_GUIDE.md after first paying client.</p>
   </div>}
  </main></div>;
}
