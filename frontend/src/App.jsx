import { useEffect, useMemo, useRef, useState } from 'react';

const seedClients = [{id:1,shop_name:'RK Foods',shop_type:'restaurant',owner_name:'Rama Krishna',whatsapp_number:'9515543247',address:'Nandhi Nagar, Road No 14, Banjara Hills',timings:'Morning 7 AM to 12 PM',plan:'trial',status:'trial',template:'restaurant'}];
const seedMenu = [
 {id:1,client_id:1,name:'Idly',price:30,category:'Breakfast',description:'Soft idly with chutney & sambar',image:'',available:true},
 {id:2,client_id:1,name:'Poori',price:40,category:'Breakfast',description:'Poori with curry',image:'',available:true},
 {id:3,client_id:1,name:'Bonda',price:40,category:'Breakfast',description:'Hot bonda',image:'',available:true},
 {id:4,client_id:1,name:'Wada',price:40,category:'Breakfast',description:'Crispy wada',image:'',available:true}];
const seedBiz = {business_name:'Your AI Automation Business',owner:'Ramesh',city:'Hyderabad',whatsapp_number:''};
const tabs = ['Pitch & Demo','Dashboard','Clients','Catalog/Menu','Orders','Customers','Reports','Pricing','Settings'];
const emptyForm = {shop_name:'',owner_name:'',whatsapp_number:'',address:'',timings:'',shop_type:'restaurant',plan:'trial',status:'trial',template:'restaurant'};
const emptyItem = {name:'',price:'',category:'',description:'',image:'',available:true};

const TEMPLATES = {
  restaurant:{label:'Restaurant menu',items:[
    ['Masala Dosa',80,'Breakfast','Crispy dosa with masala'],['Idly (2 pc)',40,'Breakfast','With chutney & sambar'],
    ['Veg Meals',149,'Lunch','Rice, curry, dal, curd'],['Chicken Curry + Rice',229,'Lunch',''],
    ['Samosa',30,'Snacks',''],['Bajji',40,'Snacks',''],
    ['Chapati + Curry',120,'Dinner',''],['Paneer Butter Masala',220,'Dinner',''],
    ['Chicken Biryani',249,'Biryani & Rice','Hyderabadi dum biryani'],['Mutton Biryani',349,'Biryani & Rice',''],['Veg Fried Rice',149,'Biryani & Rice',''],
    ['Hakka Noodles',169,'Chinese',''],['Chilli Chicken',249,'Chinese',''],['Manchuria',179,'Chinese',''],
    ['Butter Naan',60,'Tandoori & Roti',''],['Tandoori Chicken (Half)',299,'Tandoori & Roti',''],['Rumali Roti',40,'Tandoori & Roti',''],
    ['Pesarattu',90,'South Indian',''],['Uttapam',100,'South Indian',''],['Pongal',80,'South Indian',''],
    ['Dal Tadka',180,'North Indian',''],['Butter Chicken',299,'North Indian',''],['Palak Paneer',220,'North Indian',''],
    ['Veg Sandwich',99,'Fast Food',''],['French Fries',120,'Fast Food',''],['Pav Bhaji',140,'Fast Food',''],
    ['Veg Pizza',249,'Pizza & Burger',''],['Chicken Burger',149,'Pizza & Burger',''],
    ['Orange Juice',80,'Juices & Shakes','Fresh'],['Mango Shake',120,'Juices & Shakes',''],['Cold Coffee',130,'Juices & Shakes',''],
    ['Vanilla Ice Cream',80,'Ice Cream',''],['Chocolate Ice Cream',100,'Ice Cream',''],
    ['Gulab Jamun',60,'Sweets',''],['Double Ka Meetha',90,'Sweets',''],
    ['Filter Coffee',30,'Tea & Coffee',''],['Masala Tea',30,'Tea & Coffee',''],
    ['Sweet Corn Soup',120,'Soups',''],['Hot & Sour Soup',140,'Soups',''],
    ['Chicken 65',249,'Starters',''],['Paneer Tikka',229,'Starters',''],['Apollo Fish',299,'Starters',''],
    ['Chicken Curry',260,'Main Course',''],['Mutton Curry',340,'Main Course',''],['Kadai Veg',200,'Main Course',''],
    ['Family Biryani Combo',799,'Combos','Biryani + starter + drink'],['Lunch Combo',299,'Combos','Meals + sweet + drink']]},
  panshop:{label:'Pan Shop catalogue',items:[
    ['Sweet Pan',30,'Sweet Pan','Meetha pan'],['Chocolate Pan',60,'Sweet Pan',''],
    ['Special Masala Pan',70,'Special Pan',''],['Royal Special Pan',100,'Special Pan',''],
    ['Fire Pan',80,'Fire Pan','Flaming pan - show item'],
    ['Masala Pan',40,'Masala Pan',''],['Sada Pan',20,'Masala Pan',''],
    ['Cold Drink',20,'Cold Drinks',''],['Masala Soda',30,'Cold Drinks',''],
    ['Chocolate',20,'Chocolates',''],['Dairy Milk',40,'Chocolates','']]},
  jewellery:{label:'Jewellery catalogue',items:[
    ['Temple Necklace',1499,'Necklace','1 gram gold'],['Lakshmi Haram',2499,'Necklace','1 gram gold'],
    ['Gold Ring',799,'Rings',''],['Jhumka Earrings',999,'Earrings',''],
    ['Bangles Set',1299,'Bangles',''],['Anklets',599,'Anklets','']]},
  bikeservice:{label:'Bike Service catalogue',items:[
    ['General Service',499,'General Service','Full checkup + wash'],['Premium Service',999,'General Service',''],
    ['Engine Oil Change',649,'Engine Oil','Oil + labour'],['Oil Filter',199,'Engine Oil',''],
    ['Brake Pad Change',399,'Brake',''],['Brake Shoe Change',349,'Brake',''],
    ['Chain & Sprocket Kit',1499,'Chain & Sprocket',''],['Chain Lubrication',149,'Chain & Sprocket',''],
    ['Tyre Puncture',100,'Tyre',''],['New Tyre',2499,'Tyre','Price by size'],
    ['Battery Check',0,'Battery','Free check'],['New Battery',1899,'Battery','With warranty'],
    ['Bike Wash',199,'Washing',''],['Foam Wash + Polish',399,'Washing',''],
    ['Air Filter',299,'Spare Parts',''],['Spark Plug',249,'Spare Parts','']]},
  salon:{label:'Salon services',items:[
    ['Haircut',299,'Hair',''],['Beard Trim',149,'Hair',''],['Facial',999,'Skin',''],
    ['Hair Colour',1499,'Hair',''],['Manicure',499,'Nails',''],['Bridal Package',9999,'Packages','']]},
  kirana:{label:'Kirana products',items:[
    ['Rice 5kg',349,'Groceries',''],['Atta 5kg',249,'Groceries',''],['Milk 500ml',27,'Dairy',''],
    ['Eggs (12)',84,'Dairy',''],['Soap',45,'Home Care',''],['Shampoo',99,'Personal Care','']]},
  clinic:{label:'Clinic services',items:[
    ['General Consultation',500,'Consultation',''],['Follow-up Visit',300,'Consultation',''],
    ['Blood Test',800,'Tests',''],['ECG',600,'Tests',''],['Vaccination',1000,'Care','']]},
  coaching:{label:'Coaching courses',items:[
    ['Maths (Monthly)',2000,'Courses',''],['Science (Monthly)',2000,'Courses',''],
    ['English Speaking',3000,'Courses',''],['Demo Class',0,'Free','First class free']]},
};
const CATEGORIES_BY_TYPE = {
  restaurant:['Breakfast','Lunch','Snacks','Dinner','Biryani & Rice','Chinese','Tandoori & Roti','South Indian','North Indian','Fast Food','Pizza & Burger','Juices & Shakes','Ice Cream','Sweets','Tea & Coffee','Soups','Starters','Main Course','Combos'],
  jewellery:['Necklace','Rings','Earrings','Bangles','Anklets'],
  panshop:['Sweet Pan','Special Pan','Fire Pan','Masala Pan','Cold Drinks','Chocolates'],
  bikeservice:['General Service','Engine Oil','Brake','Chain & Sprocket','Tyre','Battery','Washing','Spare Parts'],
  salon:['Hair','Skin','Nails','Packages'],
  kirana:['Groceries','Dairy','Home Care','Personal Care'],
  clinic:['Consultation','Tests','Care'],
  coaching:['Courses','Free'],
  other:['General'],
};
const CSV_EXAMPLE = 'name,price,category,description,image_url\nMasala Dosa,80,Breakfast,Crispy dosa,\nChicken Biryani,249,Lunch,Hyderabadi dum,https://example.com/biryani.jpg';

function load(key, fallback){
  try{ const v = localStorage.getItem('waa_'+key); return v ? JSON.parse(v) : fallback; }catch{ return fallback; }
}
function migrateMenu(list){
  return (Array.isArray(list)?list:[]).map(m=>({description:'',image:'',available:true,category:'General',...m}));
}
// Resize uploaded image to max 600px, JPEG data URL (keeps localStorage small)
function fileToDataUrl(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>{
      const img=new Image();
      img.onload=()=>{
        const max=600, scale=Math.min(1,max/Math.max(img.width,img.height));
        const canvas=document.createElement('canvas');
        canvas.width=Math.round(img.width*scale); canvas.height=Math.round(img.height*scale);
        canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL('image/jpeg',0.82));
      };
      img.onerror=reject; img.src=reader.result;
    };
    reader.onerror=reject; reader.readAsDataURL(file);
  });
}
// Simple CSV parser (handles quoted commas)
function parseCSV(text){
  const rows=[]; let row=[],cur='',q=false;
  for(let i=0;i<text.length;i++){ const ch=text[i];
    if(q){ if(ch==='"'){ if(text[i+1]==='"'){cur+='"';i++;} else q=false; } else cur+=ch; }
    else if(ch==='"') q=true;
    else if(ch===','){ row.push(cur); cur=''; }
    else if(ch==='\n'||ch==='\r'){ if(ch==='\r'&&text[i+1]==='\n')i++; row.push(cur); cur=''; if(row.some(c=>c.trim()!==''))rows.push(row); row=[]; }
    else cur+=ch;
  }
  row.push(cur); if(row.some(c=>c.trim()!==''))rows.push(row);
  return rows;
}

export default function App(){
 const [tab,setTab]=useState('Pitch & Demo');
 const [clients,setClients]=useState(()=>load('clients',seedClients));
 const [menu,setMenu]=useState(()=>migrateMenu(load('menu',seedMenu)));
 const [orders,setOrders]=useState(()=>load('orders',[]));
 const [biz,setBiz]=useState(()=>load('settings',seedBiz));
 const [selectedClientId,setSelectedClientId]=useState(()=>load('clients',seedClients)[0]?.id);
 const [demoCategory,setDemoCategory]=useState('All');
 const [chat,setChat]=useState([{from:'ai',text:'Namaste! Menu chudandi, item tap cheste order avuthundi.'}]);
 const [form,setForm]=useState(emptyForm);
 const [editingId,setEditingId]=useState(null);
 const [itemForm,setItemForm]=useState(emptyItem);
 const [editingItemId,setEditingItemId]=useState(null);
 const [catalogClientId,setCatalogClientId]=useState(null);
 const [catalogCategory,setCatalogCategory]=useState('All');
 const [useCustomCategory,setUseCustomCategory]=useState(false);
 const [templateChoice,setTemplateChoice]=useState('restaurant');
 const [csvText,setCsvText]=useState('');
 const [importMsg,setImportMsg]=useState('');
 const [manualOrder,setManualOrder]=useState({customer_name:'',customer_phone:'',item_name:'',qty:1,total:''});
 const [storageWarn,setStorageWarn]=useState('');

 useEffect(()=>{save('clients',clients)},[clients]);
 useEffect(()=>{save('menu',menu)},[menu]);
 useEffect(()=>{save('orders',orders)},[orders]);
 useEffect(()=>{save('settings',biz)},[biz]);
 function save(key,val){
   try{ localStorage.setItem('waa_'+key,JSON.stringify(val)); setStorageWarn(''); }
   catch{ setStorageWarn('⚠️ Storage full — pedda photos delete cheyandi / chinna photo use cheyandi.'); }
 }

 const revenue = orders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+(Number(o.total)||0),0);
 const selectedClient = clients.find(c=>c.id===selectedClientId) || clients[0];
 const catalogClient = clients.find(c=>c.id===catalogClientId) || selectedClient;
 const demoItems = useMemo(()=> selectedClient ? menu.filter(m=>m.client_id===selectedClient.id && m.available!==false) : [],[menu,selectedClient]);
 const demoCategories = ['All',...new Set(demoItems.map(m=>m.category||'General'))];
 const catalogItems = catalogClient ? menu.filter(m=>m.client_id===catalogClient.id) : [];
 const categoryOptions = [...new Set([
   ...(CATEGORIES_BY_TYPE[catalogClient?.shop_type]||[]),
   ...(CATEGORIES_BY_TYPE[catalogClient?.template]||[]),
   ...catalogItems.map(m=>m.category||'General'),
 ])];
 const catalogCategories = categoryOptions.filter(cat=>catalogItems.some(m=>(m.category||'General')===cat));
 const shownCatalogCategories = catalogCategory==='All' ? catalogCategories : catalogCategories.filter(c=>c===catalogCategory);
 const shownDemoItems = demoCategory==='All' ? demoItems : demoItems.filter(m=>(m.category||'General')===demoCategory);
 const customers = useMemo(()=>{
   const map={};
   orders.forEach(o=>{ const k=(o.customer_phone||o.customer_name||'Unknown');
     if(!map[k]) map[k]={name:o.customer_name||'Customer',phone:o.customer_phone||'',orders:0,total:0};
     map[k].orders++; if(o.status!=='cancelled') map[k].total+=Number(o.total)||0; });
   return Object.values(map);
 },[orders]);

 function demoOrder(item){
   setChat(c=>[...c,{from:'me',text:`1 ${item.name} kavali`},
     {from:'ai',text:`Ok! 1 x ${item.name} = ₹${item.price}. Mee peru, phone, address cheppandi. Order confirm chestha.`}]);
   setOrders(o=>[{id:Date.now(),client_id:item.client_id,customer_name:'Demo Customer',customer_phone:'',
     items:[{name:item.name,qty:1,price:item.price}],total:item.price,status:'pending',source:'demo',
     created_at:new Date().toISOString()},...o]);
 }
 function pickClient(id){ setSelectedClientId(id); setDemoCategory('All');
   const c=clients.find(x=>x.id===id);
   if(c) setChat([{from:'ai',text:`Namaste! ${c.shop_name} ki swagatam. ${c.timings||''} Menu chudandi.`}]);
 }

 function saveClient(e){ e.preventDefault();
   if(editingId){ setClients(x=>x.map(c=>c.id===editingId?{...c,...form}:c)); alert('Client updated: '+form.shop_name); }
   else { const c={id:Date.now(),...form}; setClients(x=>[...x,c]); setSelectedClientId(c.id); alert('Client added: '+form.shop_name); }
   setForm(emptyForm); setEditingId(null);
 }
 function editClient(c){ setEditingId(c.id);
   setForm({shop_name:c.shop_name||'',owner_name:c.owner_name||'',whatsapp_number:c.whatsapp_number||'',
     address:c.address||'',timings:c.timings||'',shop_type:c.shop_type||'restaurant',
     plan:c.plan||'trial',status:c.status||'trial',template:c.template||'restaurant'});
   setTab('Clients'); setTimeout(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'}),50);
 }
 function deleteClient(c){
   if(!window.confirm('Delete client "'+c.shop_name+'"? Catalog kuda delete avuthundi.')) return;
   setClients(x=>x.filter(y=>y.id!==c.id)); setMenu(x=>x.filter(m=>m.client_id!==c.id));
   if(editingId===c.id){setEditingId(null);setForm(emptyForm);}
 }

 function applyTemplate(client, key){
   const t=TEMPLATES[key]; if(!t||!client) return;
   if(!window.confirm(`"${t.label}" SAMPLE template ${client.shop_name} ki add cheyana? Sample items edit/delete cheyachu.`)) return;
   const now=Date.now();
   const items=t.items.map((it,i)=>({id:now+i,client_id:client.id,name:it[0],price:it[1],category:it[2],
     description:it[3]||'',image:'',available:true,sample:true}));
   setMenu(m=>[...m,...items]);
   setClients(x=>x.map(c=>c.id===client.id?{...c,template:key}:c));
   alert(t.label+' sample catalog added: '+items.length+' items');
 }

 async function onItemImage(e, setter){
   const file=e.target.files && e.target.files[0]; if(!file) return;
   try{ const url=await fileToDataUrl(file); setter(url); }
   catch{ alert('Photo load avvaledu, vere photo try cheyandi.'); }
   e.target.value='';
 }
 function saveItem(e){ e.preventDefault(); if(!catalogClient||!itemForm.name.trim()) return;
   const data={name:itemForm.name.trim(),price:Number(itemForm.price)||0,category:itemForm.category.trim()||categoryOptions[0]||'General',
     description:itemForm.description.trim(),image:itemForm.image.trim(),available:itemForm.available!==false};
   if(editingItemId) setMenu(m=>m.map(x=>x.id===editingItemId?{...x,...data,sample:false}:x));
   else setMenu(m=>[...m,{id:Date.now(),client_id:catalogClient.id,...data}]);
   setItemForm(emptyItem); setEditingItemId(null); setUseCustomCategory(false);
 }
 function editItem(m){ setEditingItemId(m.id);
   setItemForm({name:m.name,price:m.price,category:m.category||'',description:m.description||'',image:m.image||'',available:m.available!==false});
   setUseCustomCategory(!!m.category && !categoryOptions.includes(m.category));
   window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'});
 }
 function deleteItem(m){ if(!window.confirm('Delete "'+m.name+'"?')) return;
   setMenu(x=>x.filter(y=>y.id!==m.id)); if(editingItemId===m.id){setEditingItemId(null);setItemForm(emptyItem);setUseCustomCategory(false);} }
 function toggleAvailable(m){ setMenu(x=>x.map(y=>y.id===m.id?{...y,available:y.available===false}:y)); }

 function importCSV(text){
   if(!catalogClient){ setImportMsg('Mundu client select cheyandi.'); return; }
   const rows=parseCSV(text.trim());
   if(rows.length<2){ setImportMsg('❌ CSV lo header + at least 1 row kavali.'); return; }
   const head=rows[0].map(h=>h.trim().toLowerCase());
   const idx=n=>head.indexOf(n);
   if(idx('name')<0){ setImportMsg('❌ First column "name" undali. Example chudandi.'); return; }
   let ok=0; const errors=[]; const now=Date.now(); const newItems=[];
   rows.slice(1).forEach((r,i)=>{
     const name=(r[idx('name')]||'').trim();
     if(!name){ errors.push('Row '+(i+2)+': name ledu'); return; }
     const price=Number((r[idx('price')]||'0').replace(/[₹,]/g,''))||0;
     newItems.push({id:now+i,client_id:catalogClient.id,name,price,
       category:((idx('category')>=0&&r[idx('category')])||'General').trim()||'General',
       description:((idx('description')>=0&&r[idx('description')])||'').trim(),
       image:((idx('image_url')>=0&&r[idx('image_url')])||(idx('image')>=0&&r[idx('image')])||'').trim(),
       available:true});
     ok++;
   });
   if(newItems.length) setMenu(m=>[...m,...newItems]);
   setImportMsg(`✅ ${ok} items imported to ${catalogClient.shop_name}.`+(errors.length?' Errors: '+errors.join('; '):''));
   if(ok) setCsvText('');
 }
 function onCSVFile(e){ const f=e.target.files&&e.target.files[0]; if(!f)return;
   const r=new FileReader(); r.onload=()=>importCSV(String(r.result||'')); r.readAsText(f); e.target.value=''; }
 function downloadTemplate(){
   const blob=new Blob([CSV_EXAMPLE],{type:'text/csv'});
   const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
   a.download='catalog-template.csv'; a.click(); URL.revokeObjectURL(a.href);
 }

 function setStatus(id,status){ setOrders(o=>o.map(x=>x.id===id?{...x,status}:x)); }
 function deleteOrder(o){ if(window.confirm('Delete this order?')) setOrders(x=>x.filter(y=>y.id!==o.id)); }
 function addManualOrder(e){ e.preventDefault();
   const qty=Number(manualOrder.qty)||1, total=Number(manualOrder.total)||0;
   setOrders(o=>[{id:Date.now(),client_id:selectedClient?selectedClient.id:null,
     customer_name:manualOrder.customer_name||'Customer',customer_phone:manualOrder.customer_phone,
     items:[{name:manualOrder.item_name||'Item',qty}],total,status:'pending',source:'manual',
     created_at:new Date().toISOString()},...o]);
   setManualOrder({customer_name:'',customer_phone:'',item_name:'',qty:1,total:''});
 }
 function restoreDemo(){
   if(!window.confirm('Demo data restore cheyana? Current clients/catalog replace avuthayi.')) return;
   setClients(seedClients); setMenu(seedMenu); setOrders([]); setSelectedClientId(1);
 }
 function clearAll(){
   if(!window.confirm('Anni data delete cheyana?')) return;
   setClients([]); setMenu([]); setOrders([]);
 }

 const Thumb=({m,size=56})=> m.image
   ? <img src={m.image} alt={m.name} style={{width:size,height:size,objectFit:'cover',borderRadius:10,flexShrink:0}}/>
   : <div style={{width:size,height:size,borderRadius:10,background:'#e7f6f0',display:'grid',placeItems:'center',fontSize:24,flexShrink:0}}>🛍️</div>;

 return <div>
  <header><h1>💬 {biz.business_name}</h1><div>WhatsApp AI Assistant for shops — orders & bookings 24×7</div></header>
  <nav>{tabs.map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</nav>
  <main>
   {storageWarn && <div className="demo">{storageWarn}</div>}

   {tab==='Pitch & Demo' && <div>
     <div className="demo">DEMO SIMULATION — real WhatsApp API not connected yet.</div>
     <div className="card"><h2>Customer orders on WhatsApp, AI replies instantly</h2>
     <p>No missed orders. Owner gets order list. Setup ₹9,999 (first 3 clients ₹4,999) + ₹2,999/month. 7-day free trial.</p>
     <label><b>Business select cheyandi:</b></label>
     <select value={selectedClient?selectedClient.id:''} onChange={e=>pickClient(Number(e.target.value))}>
       {clients.map(c=><option key={c.id} value={c.id}>{c.shop_name} ({c.shop_type})</option>)}
     </select></div>
     <div className="chat">
       {chat.map((m,i)=><div key={i} className={'msg '+(m.from==='me'?'me':'')}>{m.text}</div>)}
       <p><b>Category:</b></p>
       <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
         {demoCategories.map(cat=><button key={cat} onClick={()=>setDemoCategory(cat)}
           style={{padding:'8px 12px',borderRadius:20,border:'1px solid #128c7e',fontWeight:700,
             background:demoCategory===cat?'#128c7e':'#fff',color:demoCategory===cat?'#fff':'#128c7e'}}>{cat}</button>)}
       </div>
       <p><b>Tap to order (demo){selectedClient?' — '+selectedClient.shop_name:''}:</b></p>
       <div className="grid">
       {shownDemoItems.map(m=><div key={m.id} className="card" style={{margin:0}}>
         {m.image && <img src={m.image} alt={m.name} style={{width:'100%',height:120,objectFit:'cover',borderRadius:10}}/>}
         <b>{m.name}</b>{m.sample?' (sample)':''}<br/><small>{m.category} {m.description?'· '+m.description:''}</small>
         <div className="row"><b>₹{m.price}</b></div>
         <button className="btn" onClick={()=>demoOrder(m)}>Order</button>
       </div>)}
       </div>
       {shownDemoItems.length===0 && <p>No items — Catalog/Menu tab lo add cheyandi.</p>}
     </div></div>}

   {tab==='Dashboard' && <div>
     <div className="grid">
       <div className="card"><div className="big">{clients.length}</div>Clients</div>
       <div className="card"><div className="big">{menu.length}</div>Catalog items</div>
       <div className="card"><div className="big">{orders.length}</div>Orders</div>
       <div className="card"><div className="big">{orders.filter(o=>o.status==='pending').length}</div>Pending</div>
       <div className="card"><div className="big">₹{revenue}</div>Revenue</div>
       <div className="card"><div className="big">₹50,000</div>Monthly goal — {clients.length} client(s), need 17 at ₹2,999</div>
     </div>
     <div className="card"><h3>Clients</h3>
       {clients.map(c=><div className="row" key={c.id}><span><b>{c.shop_name}</b> · {c.status}</span>
         <span>{menu.filter(m=>m.client_id===c.id).length} items</span></div>)}
       {clients.length===0 && <p>No clients yet.</p>}
     </div></div>}

   {tab==='Clients' && <div>
     <div className="card"><h3>Manual entry zone — multiple businesses</h3>
       <p>Prathi business ki separate ga details add cheyandi. Catalog kuda separate ga untundi.</p></div>
     {clients.length===0 && <div className="card">No clients yet. Kindha form lo add cheyandi.</div>}
     {clients.map(c=><div className="card" key={c.id}><b>{c.shop_name}</b> ({c.shop_type})<br/>
       Owner: {c.owner_name} · WhatsApp: {c.whatsapp_number}<br/>{c.address}<br/>
       {c.timings} · Plan: {c.plan} · {c.status} · {menu.filter(m=>m.client_id===c.id).length} catalog items
       <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
         <button className="btn" style={{width:'auto',flex:1}} onClick={()=>editClient(c)}>✏️ Edit</button>
         <button className="btn" style={{width:'auto',flex:1,background:'#e7f6f0'}}
           onClick={()=>{setCatalogClientId(c.id);setSelectedClientId(c.id);setCatalogCategory('All');setTab('Catalog/Menu');}}>📦 Catalog</button>
         <button onClick={()=>deleteClient(c)} className="danger">🗑 Delete</button>
       </div></div>)}
     <form className="card" onSubmit={saveClient}><h3>{editingId?'Edit business':'Add business (manual entry)'}</h3>
       <input required placeholder="Shop / business name" value={form.shop_name} onChange={e=>setForm({...form,shop_name:e.target.value})}/>
       <input placeholder="Owner name" value={form.owner_name} onChange={e=>setForm({...form,owner_name:e.target.value})}/>
       <select value={form.shop_type} onChange={e=>setForm({...form,shop_type:e.target.value,template:TEMPLATES[e.target.value]?e.target.value:form.template})}>
         <option value="restaurant">Restaurant</option><option value="jewellery">Jewellery</option>
         <option value="salon">Salon</option><option value="kirana">Kirana</option>
         <option value="clinic">Clinic</option><option value="coaching">Coaching</option><option value="panshop">Pan Shop</option><option value="bikeservice">Bike Service</option><option value="other">Other</option>
       </select>
       <input placeholder="WhatsApp number" value={form.whatsapp_number} onChange={e=>setForm({...form,whatsapp_number:e.target.value})}/>
       <input placeholder="Address / area" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/>
       <input placeholder="Timings (ex: Morning 7 AM to 12 PM)" value={form.timings} onChange={e=>setForm({...form,timings:e.target.value})}/>
       <select value={form.template} onChange={e=>setForm({...form,template:e.target.value})}>
         {Object.entries(TEMPLATES).map(([k,t])=><option key={k} value={k}>Catalog template: {t.label}</option>)}
       </select>
       <select value={form.plan} onChange={e=>setForm({...form,plan:e.target.value})}>
         <option value="trial">Plan: Free Trial</option><option value="starter">Plan: Starter ₹2,999</option>
         <option value="growth">Plan: Growth ₹4,999</option><option value="pro">Plan: Pro ₹7,999</option>
       </select>
       <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
         <option value="trial">Status: Trial</option><option value="active">Status: Active</option>
         <option value="paused">Status: Paused</option>
       </select>
       <button className="btn">{editingId?'Save changes':'Add business (7-day trial)'}</button>
       {editingId && <button type="button" className="ghost" onClick={()=>{setEditingId(null);setForm(emptyForm);}}>Cancel edit</button>}
     </form>
   </div>}

   {tab==='Catalog/Menu' && <div>
     <div className="card"><h3>Catalog / Menu</h3>
       <label><b>Business select cheyandi:</b></label>
       <select value={catalogClient?catalogClient.id:''} onChange={e=>{setCatalogClientId(Number(e.target.value));setCatalogCategory('All');setUseCustomCategory(false);}}>
         {clients.map(c=><option key={c.id} value={c.id}>{c.shop_name}</option>)}
       </select>
       {clients.length===0 && <p>No clients yet — Clients tab lo mundu add cheyandi.</p>}
     </div>

     {catalogClient && <>
     <div className="card"><h3>📋 Catalog template</h3>
       <p>Template select chesi apply chesthe SAMPLE categories/items vastayi. Tarvata edit/delete cheyachu, photo add cheyachu.</p>
       <select value={templateChoice} onChange={e=>setTemplateChoice(e.target.value)}>
         {Object.entries(TEMPLATES).map(([k,t])=><option key={k} value={k}>{t.label} ({t.items.length} sample items)</option>)}
       </select>
       <button className="btn" onClick={()=>applyTemplate(catalogClient,templateChoice)}>Apply template to {catalogClient.shop_name}</button>
     </div>

     <div className="card"><h3>📥 Master data import (CSV)</h3>
       <p>Client master data CSV file upload cheyandi, leka kindha paste cheyandi. Format:</p>
       <pre style={{whiteSpace:'pre-wrap',background:'#f6f6f6',padding:10,borderRadius:10,fontSize:13}}>{CSV_EXAMPLE}</pre>
       <button className="ghost" onClick={downloadTemplate}>⬇️ Download template CSV</button>
       <label><b>CSV file upload:</b></label>
       <input type="file" accept=".csv,text/csv" onChange={onCSVFile}/>
       <label><b>Leka CSV paste cheyandi:</b></label>
       <textarea rows="5" placeholder={CSV_EXAMPLE} value={csvText} onChange={e=>setCsvText(e.target.value)}/>
       <button className="btn" onClick={()=>importCSV(csvText)}>Import to {catalogClient.shop_name}</button>
       {importMsg && <p><b>{importMsg}</b></p>}
     </div>

     <div className="card"><h3>{catalogClient.shop_name} — items by category</h3>
       <p>Category button tap chesthe aa category items matrame kanipistayi. All ante anni categories headings tho kanipistayi.</p>
       <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:10}}>
         {['All',...catalogCategories].map(cat=><button key={cat} onClick={()=>setCatalogCategory(cat)}
           style={{padding:'8px 12px',borderRadius:20,border:'1px solid #128c7e',fontWeight:700,
             background:catalogCategory===cat?'#128c7e':'#fff',color:catalogCategory===cat?'#fff':'#128c7e'}}>
           {cat}{cat!=='All'?' ('+catalogItems.filter(m=>(m.category||'General')===cat).length+')':''}</button>)}
       </div>
       {shownCatalogCategories.map(cat=><div key={cat}>
         <div style={{background:'#128c7e',color:'#fff',fontWeight:800,padding:'8px 12px',borderRadius:10,margin:'12px 0 4px'}}>
           {cat} · {catalogItems.filter(m=>(m.category||'General')===cat).length} items</div>
         {catalogItems.filter(m=>(m.category||'General')===cat).map(m=>
         <div key={m.id} className="row" style={{padding:'8px 0',borderBottom:'1px solid #eee',opacity:m.available===false?0.55:1}}>
           <span style={{display:'flex',gap:10,alignItems:'center'}}><Thumb m={m}/>
             <span><b>{m.name}</b>{m.sample?' (sample)':''}<br/>
             <small>{m.category||'General'}{m.description?' · '+m.description:''}</small><br/>
             <small>{m.available===false?'❌ Out of stock':'✅ Available'}</small></span></span>
           <span style={{display:'flex',gap:6,alignItems:'center',flexWrap:'wrap',justifyContent:'flex-end'}}><b>₹{m.price}</b>
             <button onClick={()=>toggleAvailable(m)}>{m.available===false?'ON':'OFF'}</button>
             <button onClick={()=>editItem(m)}>✏️</button>
             <button className="danger" onClick={()=>deleteItem(m)}>🗑</button>
           </span>
         </div>)}
       </div>)}
       {catalogItems.length===0 && <p>No items yet — template apply cheyandi, CSV import cheyandi, leka kindha add cheyandi.</p>}
     </div>

     <form className="card" onSubmit={saveItem}><h3>{editingItemId?'Edit product/service':'Add product/service'}</h3>
       <input required placeholder="Name (ex: Masala Dosa / Temple Necklace)" value={itemForm.name}
         onChange={e=>setItemForm({...itemForm,name:e.target.value})}/>
       <input placeholder="Price ₹" type="number" min="0" value={itemForm.price}
         onChange={e=>setItemForm({...itemForm,price:e.target.value})}/>
       <label><b>Category select cheyandi:</b></label>
       <select value={useCustomCategory?'__custom__':(itemForm.category||categoryOptions[0]||'General')}
         onChange={e=>{ if(e.target.value==='__custom__'){setUseCustomCategory(true);setItemForm({...itemForm,category:''});}
           else {setUseCustomCategory(false);setItemForm({...itemForm,category:e.target.value});} }}>
         {categoryOptions.map(cat=><option key={cat} value={cat}>{cat}</option>)}
         <option value="__custom__">✏️ Custom category (type cheyandi)</option>
       </select>
       {useCustomCategory && <input required placeholder="Custom category peru (ex: Breakfast / Sweet Pan)" value={itemForm.category}
         onChange={e=>setItemForm({...itemForm,category:e.target.value})}/>}
       <input placeholder="Description (optional)" value={itemForm.description}
         onChange={e=>setItemForm({...itemForm,description:e.target.value})}/>
       <label><b>📷 Product photo upload:</b></label>
       <input type="file" accept="image/*" onChange={e=>onItemImage(e,url=>setItemForm(f=>({...f,image:url})))}/>
       <input placeholder="Leka image URL paste cheyandi (https://...)" value={itemForm.image.startsWith('data:')?'':itemForm.image}
         onChange={e=>setItemForm({...itemForm,image:e.target.value})}/>
       {itemForm.image && <div style={{margin:'8px 0'}}><img src={itemForm.image} alt="preview"
         style={{width:120,height:120,objectFit:'cover',borderRadius:12}}/>
         <button type="button" className="ghost" onClick={()=>setItemForm({...itemForm,image:''})}>Remove photo</button></div>}
       <label style={{display:'flex',gap:8,alignItems:'center',margin:'8px 0'}}>
         <input type="checkbox" style={{width:'auto'}} checked={itemForm.available!==false}
           onChange={e=>setItemForm({...itemForm,available:e.target.checked})}/> Available / stock undi
       </label>
       <button className="btn">{editingItemId?'Save changes':'+ Add item'}</button>
       {editingItemId && <button type="button" className="ghost"
         onClick={()=>{setEditingItemId(null);setItemForm(emptyItem);setUseCustomCategory(false);}}>Cancel edit</button>}
     </form>
     </>}
   </div>}

   {tab==='Orders' && <div>
     <form className="card" onSubmit={addManualOrder}><h3>Manual order entry</h3>
       <input placeholder="Customer name" value={manualOrder.customer_name}
         onChange={e=>setManualOrder({...manualOrder,customer_name:e.target.value})}/>
       <input placeholder="Customer phone" value={manualOrder.customer_phone}
         onChange={e=>setManualOrder({...manualOrder,customer_phone:e.target.value})}/>
       <input required placeholder="Item name" value={manualOrder.item_name}
         onChange={e=>setManualOrder({...manualOrder,item_name:e.target.value})}/>
       <input placeholder="Qty" type="number" min="1" value={manualOrder.qty}
         onChange={e=>setManualOrder({...manualOrder,qty:e.target.value})}/>
       <input placeholder="Total ₹" type="number" min="0" value={manualOrder.total}
         onChange={e=>setManualOrder({...manualOrder,total:e.target.value})}/>
       <button className="btn">+ Add order</button>
     </form>
     {orders.length===0 && <div className="card">No orders yet. Pitch & Demo lo order try cheyandi.</div>}
     {orders.map(o=>{ const c=clients.find(x=>x.id===o.client_id); return <div className="card" key={o.id}>
       <div className="row"><b>₹{o.total} — {o.status}</b><span>{o.source}{c?' · '+c.shop_name:''}</span></div>
       <div>{o.customer_name}{o.customer_phone?' · '+o.customer_phone:''}</div>
       <div>{(o.items||[]).map((i,x)=><span key={x}>{i.qty||1} x {i.name} </span>)}</div>
       <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
         {['pending','confirmed','delivered','cancelled'].map(s=>
           <button key={s} onClick={()=>setStatus(o.id,s)}
             style={o.status===s?{background:'#25d366',fontWeight:800}:{}}>{s}</button>)}
         <button className="danger" onClick={()=>deleteOrder(o)}>🗑</button>
       </div></div>;})}
   </div>}

   {tab==='Customers' && <div className="card"><h3>Customers</h3>
     {customers.length===0?'No customers yet — orders vachaka ikkada kanipistharu.':
       customers.map((cu,i)=><div className="row" key={i} style={{padding:'8px 0',borderBottom:'1px solid #eee'}}>
         <span><b>{cu.name}</b>{cu.phone?' · '+cu.phone:''}</span>
         <span>{cu.orders} orders · ₹{cu.total}</span></div>)}
   </div>}

   {tab==='Reports' && <div>
     <div className="card"><h3>Revenue report</h3>
       <p>Total revenue: <b>₹{revenue}</b> · Orders: {orders.length} ·
         Delivered: {orders.filter(o=>o.status==='delivered').length} ·
         Pending: {orders.filter(o=>o.status==='pending').length}</p>
       <p>Goal: ₹50,000/month = 17 clients x ₹2,999. Current clients: {clients.length}.</p>
       <div style={{background:'#eee',borderRadius:10,height:16,overflow:'hidden'}}>
         <div style={{background:'#25d366',height:'100%',width:Math.min(100,clients.length/17*100)+'%'}}/></div>
       <p>{clients.length}/17 clients ({Math.round(clients.length/17*100)}%)</p>
     </div>
     <div className="card"><h3>Per-shop revenue</h3>
       {clients.map(c=>{ const co=orders.filter(o=>o.client_id===c.id&&o.status!=='cancelled');
         return <div className="row" key={c.id}><span><b>{c.shop_name}</b></span>
           <span>{co.length} orders · ₹{co.reduce((s,o)=>s+(Number(o.total)||0),0)}</span></div>;})}
     </div></div>}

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
     <p>Edits, photos ee phone/browser lone save avuthayi (localStorage). Refresh chesina untayi, vere device ki sync avvaledu inka.</p>
     <p className="demo">DEMO SIMULATION — real WhatsApp API not connected yet. First paying client tarvata API connect cheyali.</p>
     <button className="ghost" onClick={restoreDemo}>Restore RK Foods demo data</button>
     <button className="danger" style={{width:'100%',marginTop:8}} onClick={clearAll}>Delete all data</button>
   </div>}
  </main></div>;
}
