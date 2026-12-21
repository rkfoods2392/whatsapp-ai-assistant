import { useEffect, useMemo, useRef, useState } from 'react';


// --- Supabase shared storage (optional) ---
// Set VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY in Netlify to sync across phones.
// Without them, app works exactly as before with localStorage only.
const SB_URL=(import.meta.env.VITE_SUPABASE_URL||'').replace(/\/$/,'');
const SB_KEY=import.meta.env.VITE_SUPABASE_ANON_KEY||'';
const SB_ON=!!(SB_URL&&SB_KEY);
// Public customer shop page: ?shop=sri-surya (read-only, never pushes cloud/local state)
const SHOP_PARAM=(()=>{try{return (new URLSearchParams(window.location.search).get('shop')||'').toLowerCase();}catch{return '';}})();
const SHOP_MODE=['sri-surya','sri-surya-fashion-jewellery'].includes(SHOP_PARAM)||(typeof window!=='undefined'&&window.location.hostname.toLowerCase().includes('sri-surya'));
const sbHeaders={apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'};
async function sbPull(){
  const r=await fetch(`${SB_URL}/rest/v1/waa_state?select=key,data`,{headers:sbHeaders});
  if(!r.ok) throw new Error('Supabase pull '+r.status);
  const rows=await r.json(); const out={}; rows.forEach(x=>out[x.key]=x.data); return out;
}
async function sbPush(key,data){
  const r=await fetch(`${SB_URL}/rest/v1/waa_state`,{method:'POST',
    headers:{...sbHeaders,Prefer:'resolution=merge-duplicates'},
    body:JSON.stringify({key,data,updated_at:new Date().toISOString()})});
  if(!r.ok) throw new Error('Supabase push '+r.status);
}

const seedClients = [{id:1,shop_name:'RK Foods',shop_type:'restaurant',owner_name:'Rama Krishna',whatsapp_number:'9515543247',address:'Nandhi Nagar, Road No 14, Banjara Hills',timings:'Morning 7 AM to 12 PM',plan:'trial',plan_tier:'starter',plan_duration:'monthly',status:'trial',template:'restaurant',trial_start:'2026-12-20',trial_end:'2026-12-26',setup_fee:4000,monthly_fee:2500,plan_total:2500,amount_due:6500,due_date:'2026-12-27',renewal_date:'2027-01-27',grace_days:3,service_stopped:false,reminder_count:0,last_reminder:'',delivery_available:true,delivery_radius_km:3,delivery_charge:30,free_delivery_above:300,min_order:100,delivery_time_mins:30,pickup_available:true,latitude:17.415,longitude:78.434,maps_url:'',location_note:'Approximate Banjara Hills location — exact shop location confirm cheyandi',payment_mode:'both',client_upi_id:'',client_qr_image:'',client_account_holder:'RK Foods'}];
// Pricing by business category
const PRICING={
 A:{label:'Group A — Food/Restaurant, Salon, Bike Service, Flower Bouquet, Clinic',setup:4000,monthly:2500,tiers:{starter:2500,growth:4000,pro:6000}},
 B:{label:'Group B — Jewellery, Fashion, Footwear',setup:5000,monthly:3500,tiers:{starter:3500,growth:5500,pro:8000}}};
const TIER_LABEL={starter:'Starter',growth:'Growth',pro:'Pro'};
const TRIAL_FEATURES=['7 days FREE trial','Catalog setup demo','Menu / products with photos','WhatsApp order demo','1 business','Trial time lo setup fee ledu'];
const TIER_FEATURES={
 starter:['WhatsApp catalog','Product photos + categories','Order / booking list','Customer list','Payment reminders','Basic reports','1 shop','WhatsApp support'],
 growth:['Starter lo anni','Multiple categories / templates','CSV master data import','Customer reports','Billing / payment tracking','Delivery settings (radius, charge, free delivery)','Offers / broadcast message templates (manual send)','Priority support'],
 pro:['Growth lo anni','Multiple shops / branches','Advanced reports','Custom catalog template','Staff access (backend ready ayyaka — coming soon)','Dedicated support','Monthly growth review']};
const TYPE_GROUP={restaurant:'A',salon:'A',bikeservice:'A',flowerbouquet:'A',clinic:'A',kirana:'A',panshop:'A',coaching:'A',other:'A',jewellery:'B',fashion:'B',footwear:'B'};
const DURATIONS={monthly:{label:'Monthly',months:1,payMonths:1,free:0},'6months':{label:'6 Months (5 months pay, 1 month FREE)',months:6,payMonths:5,free:1},'1year':{label:'1 Year (10 months pay, 2 months FREE)',months:12,payMonths:10,free:2}};
const DELIVERY_DEFAULTS={delivery_available:true,delivery_radius_km:3,delivery_charge:30,free_delivery_above:300,min_order:100,delivery_time_mins:30,pickup_available:true};
const deliveryOf=c=>({...DELIVERY_DEFAULTS,...(c||{})});
const deliveryText=c=>{const d=deliveryOf(c);const parts=[];
 if(d.delivery_available!==false){parts.push(`🛵 Delivery ${d.delivery_radius_km} km radius lo`);
  parts.push(Number(d.delivery_charge)>0?`Delivery charge ₹${d.delivery_charge}`:'Delivery FREE');
  if(Number(d.free_delivery_above)>0)parts.push(`₹${d.free_delivery_above} paina order ki FREE delivery`);
  if(Number(d.min_order)>0)parts.push(`Minimum order ₹${d.min_order}`);
  if(Number(d.delivery_time_mins)>0)parts.push(`Time ~${d.delivery_time_mins} mins`);}
 else parts.push('🛵 Delivery ledu');
 if(d.pickup_available!==false)parts.push('🏪 Pickup available');
 return parts.join(' · ');};
const PAYMENT_MODES={online:'💳 Online Only (UPI) — COD ledu',cod:'💵 COD Only (Cash on Delivery)',both:'💳 Online (UPI) + 💵 COD rendu'};
const paymentModeOf=c=>['online','cod','both'].includes(c?.payment_mode)?c.payment_mode:'both';
const paymentText=c=>paymentModeOf(c)==='online'?'💳 Payment: Online Only (UPI) — COD ledu':paymentModeOf(c)==='cod'?'💵 Payment: COD Only (delivery appudu cash)':'💳 Payment: Online (UPI) / 💵 COD rendu available';
const orderUpiLink=(c,total)=>c?.client_upi_id?`upi://pay?pa=${encodeURIComponent(c.client_upi_id)}&pn=${encodeURIComponent(c.client_account_holder||c.shop_name||'Shop')}&am=${total}&cu=INR&tn=${encodeURIComponent((c.shop_name||'Shop')+' order payment')}`:'';
const validGeo=(lat,lng)=>lat!==''&&lng!==''&&lat!=null&&lng!=null&&isFinite(Number(lat))&&isFinite(Number(lng))&&Math.abs(Number(lat))<=90&&Math.abs(Number(lng))<=180;
const mapsLinkFor=c=>{if(!c)return '';if(c.maps_url)return c.maps_url;return validGeo(c.latitude,c.longitude)?`https://www.google.com/maps?q=${Number(c.latitude)},${Number(c.longitude)}`:'';};
const parseMapsLink=url=>{const t=String(url||'');const m=t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||t.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/)||t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);return m?{latitude:Number(m[1]),longitude:Number(m[2])}:null;};
const haversineKm=(lat1,lng1,lat2,lng2)=>{if(!validGeo(lat1,lng1)||!validGeo(lat2,lng2))return null;const R=6371,rad=x=>Number(x)*Math.PI/180;const dLat=rad(lat2)-rad(lat1),dLng=rad(lng2)-rad(lng1);const a=Math.sin(dLat/2)**2+Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dLng/2)**2;return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));};
const locationText=c=>validGeo(c?.latitude,c?.longitude)?`📍 Location: ${Number(c.latitude).toFixed(5)}, ${Number(c.longitude).toFixed(5)}${c.location_note?' · '+c.location_note:''}`:'📍 Location set cheyaledu — Clients Edit lo geo location update cheyandi';
const pricingForType=t=>PRICING[TYPE_GROUP[t]||'A'];
const tierFee=(t,tier)=>pricingForType(t).tiers[tier]||pricingForType(t).tiers.starter;
const planTotalFor=(monthly,dur)=>(Number(monthly)||0)*(DURATIONS[dur]||DURATIONS.monthly).payMonths;
const todayStr=()=>new Date().toISOString().slice(0,10);
const addDays=(d,n)=>{const x=new Date(d+'T00:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const addMonths=(d,n)=>{const [y,m,dd]=String(d).split('-').map(Number);const x=new Date(y,m-1+n,dd);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');};
function migrateClient(c0){const c={...c0};const start=c.trial_start||todayStr();
 if(c.shop_name==='RK Foods'&&c.whatsapp_number==='9515543247'&&start==='2026-12-20'&&c.trial_end==='2026-12-25'){c.trial_end='2026-12-26';if(c.due_date==='2026-12-25')c.due_date='2026-12-27';}
 const trialEnd=c.trial_end||addDays(start,6);const due=c.due_date||addDays(trialEnd,1);
 const dur=DURATIONS[c.plan_duration]?c.plan_duration:'monthly';const pr=pricingForType(c.shop_type);
 const tier=TIER_LABEL[c.plan_tier]?c.plan_tier:(TIER_LABEL[c.plan]?c.plan:'starter');
 // Old pricing (setup 4999 / monthly 2999, 4999 or 7999) -> new category + tier pricing, RK Foods included
 const oldDefault=(Number(c.setup_fee)===4999||[2999,4999,7999].includes(Number(c.monthly_fee)));
 const setup=oldDefault||c.setup_fee==null?pr.setup:Number(c.setup_fee);
 const monthly=oldDefault||c.monthly_fee==null?pr.tiers[tier]:Number(c.monthly_fee);
 const planTotal=planTotalFor(monthly,dur);
 const amountDue=oldDefault||c.amount_due==null?setup+planTotal:Number(c.amount_due);
 return {...c,trial_start:start,trial_end:trialEnd,plan_tier:tier,plan_duration:dur,setup_fee:setup,monthly_fee:monthly,plan_total:planTotal,amount_due:amountDue,due_date:due,renewal_date:c.renewal_date&&!oldDefault?c.renewal_date:addMonths(due,DURATIONS[dur].months),grace_days:c.grace_days??3,service_stopped:!!c.service_stopped,reminder_count:c.reminder_count||0,last_reminder:c.last_reminder||'',delivery_available:c.delivery_available!==false,delivery_radius_km:Number(c.delivery_radius_km??3),delivery_charge:Number(c.delivery_charge??30),free_delivery_above:Number(c.free_delivery_above??300),min_order:Number(c.min_order??100),delivery_time_mins:Number(c.delivery_time_mins??30),pickup_available:c.pickup_available!==false,latitude:c.latitude??((c.shop_name==='RK Foods'&&c.whatsapp_number==='9515543247')?17.415:''),longitude:c.longitude??((c.shop_name==='RK Foods'&&c.whatsapp_number==='9515543247')?78.434:''),maps_url:c.maps_url||'',location_note:c.location_note||((c.shop_name==='RK Foods'&&c.whatsapp_number==='9515543247')?'Approximate Banjara Hills location — exact shop location confirm cheyandi':''),payment_mode:paymentModeOf(c),client_upi_id:c.client_upi_id||'',client_qr_image:c.client_qr_image||'',client_account_holder:c.client_account_holder||c.shop_name||''};}
const seedMenu = [
 {id:1,client_id:1,name:'Idly',price:30,category:'Breakfast',description:'Soft idly with chutney & sambar',image:'',available:true},
 {id:2,client_id:1,name:'Poori',price:40,category:'Breakfast',description:'Poori with curry',image:'',available:true},
 {id:3,client_id:1,name:'Bonda',price:40,category:'Breakfast',description:'Hot bonda',image:'',available:true},
 {id:4,client_id:1,name:'Wada',price:40,category:'Breakfast',description:'Crispy wada',image:'',available:true}];
const seedBiz = {business_name:'Your AI Automation Business',owner:'Ramesh',city:'Hyderabad',whatsapp_number:'9963886097',upi_id:'',phonepe_number:'9963886097',gpay_number:'9963886097',paytm_number:'',account_holder:'Ramesh',qr_image:''};
const tabs = ['Pitch & Demo','Dashboard','Clients','Catalog/Menu','Orders','Customers','Reports','Client Reports','Pricing','Settings'];
const emptyForm = {shop_name:'',owner_name:'',whatsapp_number:'',address:'',timings:'',shop_type:'restaurant',plan:'trial',plan_tier:'starter',plan_duration:'monthly',status:'trial',template:'restaurant',trial_start:todayStr(),trial_end:addDays(todayStr(),6),setup_fee:4000,monthly_fee:2500,plan_total:2500,amount_due:6500,due_date:addDays(todayStr(),7),renewal_date:addMonths(addDays(todayStr(),7),1),grace_days:3,delivery_available:true,delivery_radius_km:3,delivery_charge:30,free_delivery_above:300,min_order:100,delivery_time_mins:30,pickup_available:true,latitude:'',longitude:'',maps_url:'',location_note:'',payment_mode:'both',client_upi_id:'',client_qr_image:'',client_account_holder:''};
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
  flowerbouquet:{label:'Flower Bouquet catalogue',items:[
    ['Rose Bouquet (12)',599,'Bouquets','Fresh red roses'],['Mixed Flower Bouquet',799,'Bouquets','Seasonal flowers'],
    ['Red Roses (Dozen)',499,'Roses',''],['Pink Roses (Dozen)',549,'Roses',''],
    ['Lily Bouquet',899,'Lilies',''],['Orchid Bouquet',1299,'Orchids','Premium'],
    ['Marigold Garland',299,'Garlands','Temple / pooja'],['Jasmine Garland',399,'Garlands',''],
    ['Money Plant',299,'Plants','With pot'],['Lucky Bamboo',399,'Plants',''],
    ['Bouquet + Cake Combo',999,'Gifts','Birthday combo'],['Teddy + Bouquet',899,'Gifts',''],
    ['Wedding Garland Set',2499,'Wedding','Bride + groom'],['Stage Flower Decoration',9999,'Wedding','Price by design']]},
  fashion:{label:'Fashion catalogue',items:[
    ['Silk Saree',2999,'Sarees',''],['Cotton Saree',999,'Sarees','Daily wear'],
    ['Anarkali Kurti',1299,'Kurtis',''],['Straight Kurti',799,'Kurtis',''],
    ['Party Dress',1999,'Dresses',''],['Maxi Dress',1199,'Dresses',''],
    ['Formal Shirt',899,'Shirts',''],['Casual Shirt',699,'Shirts',''],
    ['Printed T-Shirt',499,'T-Shirts',''],['Plain T-Shirt',399,'T-Shirts',''],
    ['Slim Fit Jeans',1299,'Jeans',''],['Kids Frock',799,'Kids Wear',''],['Kids T-Shirt Set',599,'Kids Wear',''],
    ['Lehenga Choli',3999,'Ethnic',''],['Sherwani',4999,'Ethnic','']]},
  footwear:{label:'Footwear catalogue',items:[
    ['Casual Shoes',1499,'Shoes',''],['Leather Shoes',2499,'Formal',''],
    ['Running Shoes',1999,'Sports Shoes',''],['Training Shoes',1699,'Sports Shoes',''],
    ['Kolhapuri Sandals',899,'Sandals',''],['Daily Sandals',599,'Sandals',''],
    ['Home Slippers',299,'Slippers',''],['Flip Flops',349,'Slippers',''],
    ['Kids Shoes',799,'Kids Footwear',''],['Kids Sandals',499,'Kids Footwear',''],
    ['Block Heels',1299,'Heels',''],['Ankle Boots',2999,'Boots','']]},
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
  flowerbouquet:['Bouquets','Roses','Lilies','Orchids','Garlands','Plants','Gifts','Wedding'],
  fashion:['Sarees','Kurtis','Dresses','Shirts','T-Shirts','Jeans','Kids Wear','Ethnic'],
  footwear:['Shoes','Sandals','Slippers','Sports Shoes','Formal','Kids Footwear','Heels','Boots'],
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

// --- Public customer shop page (Sri Surya) ---
// Products come from the same cloud-synced clients/menu state the dashboard edits,
// so Catalog/Menu add/edit in the dashboard reflects here after reload.
const SRI_FALLBACK_CLIENT={shop_name:'Sri Surya Gems and Fashion Jewellery',owner_name:'Shanmuck & Durga',
 address:'Shop No 43,44 TSR Complex, near Over Bridge, beside Ayyappa Juice Center, Dwaraka Nagar, Visakhapatnam, AP',
 timings:'10 AM – 10:30 PM',whatsapp_number:'8121835024',
 delivery_available:true,delivery_radius_km:15,delivery_charge:50,free_delivery_above:500,min_order:400,pickup_available:true};
const SRI_FALLBACK_PRODUCTS=[
 {id:'fb1',name:'Green Pearl Haram',price:1800,category:'Necklace',description:'',image:'',available:true},
 {id:'fb2',name:'Long Haram',price:2500,category:'Necklace',description:'',image:'',available:true},
 {id:'fb3',name:'Maha Lakshmi Haram',price:2200,category:'Necklace',description:'',image:'',available:true},
 {id:'fb4',name:'Pink & Grey Beaded Long Haar',price:1800,category:'Necklace',description:'',image:'',available:true}];
const SRI_CATEGORIES=['All','Necklace','Rings','Earrings','Bangles','Anklets'];
const inr=n=>'₹'+(Number(n)||0).toLocaleString('en-IN');
function ShopPage({clients,menu}){
 const [cat,setCat]=useState('All');
 const [bag,setBag]=useState({}); // product id -> qty
 const [bagOpen,setBagOpen]=useState(false);
 const [zoom,setZoom]=useState(null); // product photo big view
 const [lang,setLang]=useState('en'); const te=lang==='te';
 const T={bag:te?'బ్యాగ్':'Bag',heroSub:te?'ప్రతి సందర్భానికి':'for every occasion',heroP:te?'నెక్లెస్‌లు, రింగులు, చెవిపోగులు, గాజులు & పట్టీలు. బ్యాగ్‌లో వేసి WhatsApp లో ఆర్డర్ చేయండి.':'Necklaces, rings, earrings, bangles & anklets. Add to bag and order on WhatsApp.',pickup:te?'🏪 షాపులో తీసుకోవచ్చు':'🏪 Pickup available',explore:te?'కలెక్షన్ & ధరలు చూడండి':'Explore Collection & Prices',chat:te?'WhatsApp లో మాట్లాడండి':'Chat on WhatsApp',collection:te?'మా కలెక్షన్':'OUR COLLECTION',collTitle:te?'నెక్లెస్‌లు & ఫ్యాషన్ జ్యువెలరీ':'Necklaces & Fashion Jewellery',addBag:te?'బ్యాగ్‌లో వేయండి':'Add to Bag',orderWa:te?'WhatsApp లో ఆర్డర్':'Order on WhatsApp',viewBag:te?'బ్యాగ్ చూడండి':'View Bag',sendOrder:te?'పూర్తి ఆర్డర్ WhatsApp లో పంపండి':'Send Full Order on WhatsApp'};
 const cloudClient=(clients||[]).find(c=>String(c.shop_name||'').toLowerCase().includes('sri surya'));
 const client=cloudClient?{...SRI_FALLBACK_CLIENT,...cloudClient}:SRI_FALLBACK_CLIENT;
 const cloudProducts=cloudClient?(menu||[]).filter(m=>m.client_id===cloudClient.id&&m.available!==false):[];
 const products=cloudProducts.length?cloudProducts:SRI_FALLBACK_PRODUCTS;
 const digits=String(client.whatsapp_number||'8121835024').replace(/\D/g,'');
 const waNumber=digits.length===10?'91'+digits:(digits||'918121835024');
 const waLink=text=>`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
 const categories=[...SRI_CATEGORIES,...[...new Set(products.map(p=>p.category||'General'))].filter(c=>!SRI_CATEGORIES.includes(c))];
 const shown=cat==='All'?products:products.filter(p=>(p.category||'General')===cat);
 const d=deliveryOf(client);
 const bagItems=Object.entries(bag).map(([id,qty])=>({item:products.find(p=>String(p.id)===String(id)),qty})).filter(x=>x.item&&x.qty>0);
 const bagCount=bagItems.reduce((s,x)=>s+x.qty,0);
 const subtotal=bagItems.reduce((s,x)=>s+(Number(x.item.price)||0)*x.qty,0);
 const deliveryCharge=subtotal===0||d.delivery_available===false?0:
   (Number(d.free_delivery_above)>0&&subtotal>=Number(d.free_delivery_above)?0:(Number(d.delivery_charge)||0));
 const total=subtotal+deliveryCharge;
 const belowMin=Number(d.min_order)>0&&subtotal>0&&subtotal<Number(d.min_order);
 const setQty=(id,qty)=>setBag(b=>{const n={...b};if(qty<=0)delete n[id];else n[id]=qty;return n;});
 const orderText=bagItems.length?
   `Namaste ${client.shop_name}, nenu order cheyali:\n`+
   bagItems.map(x=>`• ${x.item.name} x ${x.qty} = ${inr((Number(x.item.price)||0)*x.qty)}`).join('\n')+
   `\nSubtotal: ${inr(subtotal)}\nDelivery: ${deliveryCharge===0?'FREE':inr(deliveryCharge)}\nTotal: ${inr(total)}`+
   `\nMee peru, address cheppandi — delivery confirm cheyandi.`:'';
 const gold='#e8b64c',cream='#f7ead2',card='#241a10',line='#4a3820';
 const btn={background:gold,color:'#241a10',border:'none',borderRadius:999,padding:'10px 16px',fontWeight:800,cursor:'pointer',textDecoration:'none',display:'inline-block',textAlign:'center'};
 const ghost={...btn,background:'transparent',color:gold,border:`1px solid ${gold}`};
 return <div style={{background:'#17100b',color:cream,minHeight:'100vh',fontFamily:'system-ui,-apple-system,Segoe UI,Roboto,sans-serif'}}>
  <header style={{position:'sticky',top:0,zIndex:20,background:'rgba(23,16,11,.96)',borderBottom:`1px solid ${line}`,padding:'10px 14px',display:'flex',alignItems:'center',gap:10}}>
   <div style={{flex:1,minWidth:0}}>
    <div style={{fontFamily:'Georgia,serif',fontSize:19,fontWeight:700,color:gold,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{client.shop_name}</div>
    <div style={{fontSize:12,opacity:.85}}>Fashion Jewellery • Visakhapatnam</div>
   </div>
   <button onClick={()=>setLang(te?'en':'te')} style={{...ghost,padding:'8px 12px'}}>{te?'EN':'తెలుగు'}</button>
   <button onClick={()=>setBagOpen(true)} style={{...ghost,padding:'8px 14px'}}>🛍️ {T.bag}{bagCount?` (${bagCount})`:''}</button>
   <a href={waLink(`Namaste ${client.shop_name}, jewellery details kavali.`)} target="_blank" rel="noreferrer" style={{...btn,padding:'8px 14px'}}>WhatsApp</a>
  </header>
  <section style={{textAlign:'center',padding:'34px 18px 22px',background:'radial-gradient(ellipse at center top,#3a2812 0%,#17100b 70%)'}}>
   <div style={{display:'inline-block',border:`1px solid ${gold}`,color:gold,borderRadius:999,padding:'4px 14px',fontSize:12,letterSpacing:2}}>DWARAKA NAGAR • VISAKHAPATNAM</div>
   <h1 style={{fontFamily:'Georgia,serif',fontSize:'clamp(28px,7vw,44px)',margin:'14px 0 4px'}}>Fashion Jewellery</h1>
   <div style={{fontFamily:'Georgia,serif',fontStyle:'italic',color:gold,fontSize:'clamp(20px,5vw,30px)'}}>{T.heroSub}</div>
   <p style={{opacity:.9,maxWidth:560,margin:'14px auto'}}>{T.heroP}</p>
   <div style={{display:'flex',gap:8,justifyContent:'center',flexWrap:'wrap',fontSize:13}}>
    <span style={{border:`1px solid ${line}`,borderRadius:999,padding:'5px 12px'}}>🕙 {client.timings||SRI_FALLBACK_CLIENT.timings}</span>
    {d.pickup_available!==false&&<span style={{border:`1px solid ${line}`,borderRadius:999,padding:'5px 12px'}}>{T.pickup}</span>}
   </div>
   <div style={{marginTop:18,display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
    <a href="#collection" style={btn}>{T.explore}</a>
    <a href={waLink(`Namaste ${client.shop_name}, jewellery details kavali.`)} target="_blank" rel="noreferrer" style={ghost}>{T.chat}</a>
   </div>
  </section>
  <section id="collection" style={{maxWidth:980,margin:'0 auto',padding:'10px 14px 30px'}}>
   <div style={{textAlign:'center',letterSpacing:3,fontSize:12,color:gold}}>{T.collection}</div>
   <h2 style={{fontFamily:'Georgia,serif',textAlign:'center',margin:'6px 0 14px'}}>{T.collTitle}</h2>
   <div style={{display:'flex',gap:8,overflowX:'auto',paddingBottom:8,justifyContent:'flex-start'}}>
    {categories.map(c=><button key={c} onClick={()=>setCat(c)}
      style={{...ghost,padding:'8px 16px',whiteSpace:'nowrap',...(cat===c?{background:gold,color:'#241a10'}:{})}}>{c}</button>)}
   </div>
   {shown.length===0
    ? <div style={{background:card,border:`1px solid ${line}`,borderRadius:16,padding:24,textAlign:'center',marginTop:10}}>
       <div style={{fontSize:34}}>💎</div>
       <h3 style={{fontFamily:'Georgia,serif'}}>{cat} collection</h3>
       <p style={{opacity:.9}}>Ee category lo kotha designs unnayi — photos & prices kosam WhatsApp lo adagandi.</p>
       <a href={waLink(`Namaste ${client.shop_name}, ${cat} designs photos mariyu prices pampandi.`)} target="_blank" rel="noreferrer" style={btn}>WhatsApp lo adagandi</a>
      </div>
    : <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(165px,1fr))',gap:14,marginTop:10}}>
       {shown.map(p=><div key={p.id} style={{background:card,border:`1px solid ${line}`,borderRadius:16,overflow:'hidden',display:'flex',flexDirection:'column'}}>
        {p.image
         ? <img src={p.image} alt={p.name} onClick={()=>setZoom(p)} title="Photo peddaga chudandi" style={{width:'100%',height:165,objectFit:'cover',cursor:'zoom-in'}}/>
         : <div style={{height:165,display:'grid',placeItems:'center',fontSize:52,background:'linear-gradient(160deg,#3a2812,#241a10)'}}>💎</div>}
        <div style={{padding:12,display:'flex',flexDirection:'column',gap:6,flex:1}}>
         <div style={{fontSize:11,letterSpacing:1.5,color:gold,textTransform:'uppercase'}}>{p.category||'General'}</div>
         <div style={{fontWeight:700}}>{p.name}</div>
         {p.description&&<div style={{fontSize:13,opacity:.85}}>{p.description}</div>}
         <div style={{fontSize:19,fontWeight:800,color:gold,marginTop:'auto'}}>{inr(p.price)}</div>
         <button onClick={()=>{setQty(p.id,(bag[p.id]||0)+1);setBagOpen(true);}} style={{...ghost,width:'100%'}}>{T.addBag}</button>
         <a href={waLink(`Namaste ${client.shop_name}, nenu order cheyali:\n• ${p.name} (${p.category||'General'}) — ${inr(p.price)}\nDelivery details confirm cheyandi.`)}
            target="_blank" rel="noreferrer" style={{...btn,width:'100%',boxSizing:'border-box'}}>{T.orderWa}</a>
        </div>
       </div>)}
      </div>}
  </section>
  <section style={{maxWidth:980,margin:'0 auto',padding:'0 14px 30px'}}>
   <div style={{background:card,border:`1px solid ${line}`,borderRadius:16,padding:22}}>
    <h2 style={{fontFamily:'Georgia,serif',marginTop:0}}>About {client.shop_name}</h2>
    <p style={{opacity:.92}}>{client.owner_name||SRI_FALLBACK_CLIENT.owner_name} garu nadipina fashion jewellery shop, Dwaraka Nagar, Visakhapatnam lo. Daily wear nundi function wear varaku designs — shop ki vachi chudachu, leka WhatsApp lo order cheyachu.</p>
    <p style={{opacity:.92}}>🛵 Delivery: {d.delivery_radius_km} km radius, charge {Number(d.delivery_charge)>0?inr(d.delivery_charge):'FREE'}{Number(d.free_delivery_above)>0?`, ${inr(d.free_delivery_above)} paina order ki FREE delivery`:''}{Number(d.min_order)>0?`, minimum order ${inr(d.min_order)}`:''}. {d.pickup_available!==false?'🏪 Pickup kuda available.':''}</p>
   </div>
  </section>
  <footer style={{borderTop:`1px solid ${line}`,padding:'24px 18px 90px',textAlign:'center'}}>
   <div style={{fontFamily:'Georgia,serif',fontSize:20,color:gold}}>{client.shop_name}</div>
   <p style={{opacity:.9}}>📍 {client.address||SRI_FALLBACK_CLIENT.address}<br/>🕙 {client.timings||SRI_FALLBACK_CLIENT.timings}</p>
   <a href={waLink(`Namaste ${client.shop_name}, jewellery details kavali.`)} target="_blank" rel="noreferrer" style={btn}>Order on WhatsApp ({client.whatsapp_number||'8121835024'})</a>
   <p style={{opacity:.6,fontSize:12,marginTop:16}}>Prices & availability WhatsApp lo confirm avuthayi.</p>
  </footer>
  {bagCount>0&&!bagOpen&&<button onClick={()=>setBagOpen(true)}
    style={{position:'fixed',left:14,right:14,bottom:14,zIndex:30,...btn,padding:'14px',fontSize:16,boxShadow:'0 8px 24px rgba(0,0,0,.5)'}}>
    🛍️ {T.viewBag} • {bagCount} item{bagCount>1?'s':''} • {inr(total)}</button>}
    {zoom&&<div onClick={()=>setZoom(null)} style={{position:'fixed',inset:0,zIndex:60,background:'rgba(0,0,0,.92)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:16}}>
   <button onClick={()=>setZoom(null)} aria-label="Close" style={{position:'absolute',top:14,right:14,...ghost,padding:'8px 14px'}}>✕ Close</button>
   {zoom.image&&<img src={zoom.image} alt={zoom.name} style={{maxWidth:'100%',maxHeight:'72vh',objectFit:'contain',borderRadius:14}}/>}
   <div style={{textAlign:'center',marginTop:14}}>
    <div style={{fontFamily:'Georgia,serif',fontSize:22}}>{zoom.name}</div>
    <div style={{color:gold,fontWeight:800,fontSize:20,margin:'4px 0 12px'}}>{inr(zoom.price)}</div>
    <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
     <button onClick={e=>{e.stopPropagation();setQty(zoom.id,(bag[zoom.id]||0)+1);setZoom(null);setBagOpen(true);}} style={ghost}>{T.addBag}</button>
     <a href={waLink(`Namaste ${client.shop_name}, nenu order cheyali:\n• ${zoom.name} (${zoom.category||'General'}) — ${inr(zoom.price)}\nDelivery details confirm cheyandi.`)} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={btn}>{T.orderWa}</a>
    </div>
   </div>
  </div>}
  {bagOpen&&<div style={{position:'fixed',inset:0,zIndex:40,background:'rgba(0,0,0,.65)'}} onClick={()=>setBagOpen(false)}>
   <div onClick={e=>e.stopPropagation()} style={{position:'absolute',left:0,right:0,bottom:0,maxHeight:'85vh',overflowY:'auto',background:'#20160d',borderTop:`2px solid ${gold}`,borderRadius:'20px 20px 0 0',padding:18,maxWidth:640,margin:'0 auto'}}>
    <div style={{display:'flex',alignItems:'center'}}><h3 style={{fontFamily:'Georgia,serif',flex:1,margin:0}}>🛍️ Mee Bag</h3>
     <button onClick={()=>setBagOpen(false)} style={{...ghost,padding:'6px 14px'}}>Close</button></div>
    {bagItems.length===0?<p style={{opacity:.9}}>Bag empty — collection nundi items add cheyandi.</p>:<>
     {bagItems.map(({item,qty})=><div key={item.id} style={{display:'flex',alignItems:'center',gap:10,padding:'12px 0',borderBottom:`1px solid ${line}`}}>
      {item.image?<img src={item.image} alt={item.name} style={{width:52,height:52,objectFit:'cover',borderRadius:10}}/>
       :<div style={{width:52,height:52,display:'grid',placeItems:'center',fontSize:26,background:card,borderRadius:10}}>💎</div>}
      <div style={{flex:1}}><div style={{fontWeight:700}}>{item.name}</div><div style={{opacity:.85,fontSize:13}}>{inr(item.price)} each</div></div>
      <div style={{display:'flex',alignItems:'center',gap:8}}>
       <button onClick={()=>setQty(item.id,qty-1)} style={{...ghost,padding:'4px 12px'}}>-</button><b>{qty}</b>
       <button onClick={()=>setQty(item.id,qty+1)} style={{...ghost,padding:'4px 12px'}}>+</button>
      </div>
      <div style={{minWidth:72,textAlign:'right',fontWeight:800}}>{inr((Number(item.price)||0)*qty)}</div>
     </div>)}
     <div style={{padding:'12px 0',fontSize:15}}>
      <div style={{display:'flex',justifyContent:'space-between'}}><span>Subtotal</span><span>{inr(subtotal)}</span></div>
      <div style={{display:'flex',justifyContent:'space-between',marginTop:4}}><span>Delivery ({d.delivery_radius_km} km)</span><span>{deliveryCharge===0?'FREE':inr(deliveryCharge)}</span></div>
      <div style={{display:'flex',justifyContent:'space-between',marginTop:8,fontSize:19,fontWeight:800,color:gold}}><span>Total</span><span>{inr(total)}</span></div>
      {belowMin&&<p style={{color:'#ffb4a2'}}>Minimum order {inr(d.min_order)} — inka {inr(Number(d.min_order)-subtotal)} items add chesthe better.</p>}
      <p style={{opacity:.8,fontSize:13}}>Delivery address & payment WhatsApp lo confirm avuthayi.</p>
     </div>
     <a href={waLink(orderText)} target="_blank" rel="noreferrer"
        style={{display:'block',background:'#25d366',color:'#fff',borderRadius:999,padding:'14px',fontWeight:800,textAlign:'center',textDecoration:'none',fontSize:16}}>
      {T.sendOrder}</a>
    </>}
   </div>
  </div>}
 </div>;
}

export default function App(){
 const [tab,setTab]=useState('Pitch & Demo');
 const [clients,setClients]=useState(()=>load('clients',seedClients).map(migrateClient));
 const [payments,setPayments]=useState(()=>load('payments',[]));
 const [payForm,setPayForm]=useState({amount:'',date:todayStr(),method:'UPI',note:''});
 const [billClientId,setBillClientId]=useState(null);
 const [menu,setMenu]=useState(()=>migrateMenu(load('menu',seedMenu)));
 const [orders,setOrders]=useState(()=>load('orders',[]));
 const [biz,setBiz]=useState(()=>({...seedBiz,...load('settings',{})}));
 const [selectedClientId,setSelectedClientId]=useState(()=>load('clients',seedClients)[0]?.id);
 const [demoCategory,setDemoCategory]=useState('All');
 const [demoFulfillment,setDemoFulfillment]=useState('delivery');
 const [demoPayment,setDemoPayment]=useState('online');
 const [lastOrderPay,setLastOrderPay]=useState(null);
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
 const [geoMsg,setGeoMsg]=useState('');
 const [syncStatus,setSyncStatus]=useState(SB_ON?'☁️ Cloud sync connect avuthundi…':'📱 Local mode — ee phone lone save avuthundi (Supabase connect cheyaledu)');
 const syncReady=useRef(false);
 const [demoLoc,setDemoLoc]=useState({address:'',landmark:'',latitude:'',longitude:'',msg:''});

 useEffect(()=>{save('clients',clients)},[clients]);
 useEffect(()=>{save('payments',payments)},[payments]);
 useEffect(()=>{save('menu',menu)},[menu]);
 useEffect(()=>{save('orders',orders)},[orders]);
 useEffect(()=>{save('settings',biz)},[biz]);
 // Cloud pull once on open: cloud data unte adi teeskuntundi, lekapothe ee phone data upload chestundi.
 // IMPORTANT: Sri Surya catalog unna Ramesh phone tho FIRST open cheyali.
 useEffect(()=>{ if(!SB_ON) return; let live=true;
   sbPull().then(async cloud=>{
     if(!live) return;
     if(cloud.clients){ setClients(cloud.clients.map(migrateClient)); if(cloud.menu)setMenu(migrateMenu(cloud.menu));
       if(cloud.orders)setOrders(cloud.orders); if(cloud.payments)setPayments(cloud.payments);
       if(cloud.settings)setBiz(b=>({...seedBiz,...cloud.settings}));
       setSyncStatus('☁️ Cloud sync ON — anni phones lo same data kanipistundi'); }
     else if(!SHOP_MODE) { await Promise.all([sbPush('clients',clients),sbPush('menu',menu),sbPush('orders',orders),sbPush('payments',payments),sbPush('settings',biz)]);
       setSyncStatus('☁️ Cloud sync ON — ee phone data cloud ki upload ayyindi'); }
     // Public shop page is read-only: never mark sync ready, never push seed/local data.
     if(!SHOP_MODE) syncReady.current=true;
   }).catch(()=>{ if(live) setSyncStatus('⚠️ Cloud sync fail — local ga save avuthundi, Supabase keys/SQL check cheyandi'); });
   return ()=>{live=false};
 },[]);
 // Cloud push (debounced) after initial pull
 useEffect(()=>{ if(SHOP_MODE||!SB_ON||!syncReady.current) return;
   const t=setTimeout(()=>{ Promise.all([sbPush('clients',clients),sbPush('menu',menu),sbPush('orders',orders),sbPush('payments',payments),sbPush('settings',biz)])
     .then(()=>setSyncStatus('☁️ Cloud sync ON — save ayyindi '+new Date().toLocaleTimeString()))
     .catch(()=>setSyncStatus('⚠️ Cloud save fail — local ga undi, internet/keys check cheyandi')); },1200);
   return ()=>clearTimeout(t);
 },[clients,menu,orders,payments,biz]);
 function save(key,val){
   if(SHOP_MODE) return; // public shop page must not overwrite local dashboard data either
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

 const paidFor=id=>payments.filter(p=>p.client_id===id).reduce((s,p)=>s+(Number(p.amount)||0),0);
 const pendingFor=c=>Math.max((Number(c.amount_due)||0)-paidFor(c.id),0);
 const autoStopDate=c=>c.due_date?addDays(c.due_date,(Number(c.grace_days)||0)+1):'';
 const isAutoStopped=c=>!c.auto_stop_override && pendingFor(c)>0 && !!c.due_date && todayStr()>addDays(c.due_date,Number(c.grace_days)||0);
 const isStopped=c=>!!c.service_stopped||isAutoStopped(c);
 const paymentDetailsText=c=>{const pend=pendingFor(c);const lines=[`Payment details (₹${pend} pending):`];
   if(biz.upi_id)lines.push(`UPI ID: ${biz.upi_id}`);
   if(biz.phonepe_number)lines.push(`PhonePe: ${biz.phonepe_number}`);
   if(biz.gpay_number)lines.push(`Google Pay: ${biz.gpay_number}`);
   if(biz.paytm_number)lines.push(`Paytm: ${biz.paytm_number}`);
   if(biz.account_holder)lines.push(`Account holder: ${biz.account_holder}`);
   return lines.join('\n');};
 const upiPayLink=c=>{if(!biz.upi_id)return '';const pend=pendingFor(c);
   return `upi://pay?pa=${encodeURIComponent(biz.upi_id)}&pn=${encodeURIComponent(biz.account_holder||biz.owner||'Ramesh')}&am=${pend}&cu=INR&tn=${encodeURIComponent(c.shop_name+' WhatsApp AI Assistant payment')}`;};
 function copyText(t,label){if(!t)return; if(navigator.clipboard)navigator.clipboard.writeText(t); alert((label||'Copied')+': '+t);}
 function payStatus(c){ if(isStopped(c)) return isAutoStopped(c)&&!c.service_stopped?'service stopped (auto)':'service stopped'; const pend=pendingFor(c);
   if(pend<=0) return 'paid';
   if(c.plan==='trial' && todayStr()<=c.trial_end) return 'trial';
   if(c.due_date && todayStr()>addDays(c.due_date,Number(c.grace_days)||0)) return 'overdue';
   return 'pending'; }
 const billClient=clients.find(c=>c.id===billClientId)||clients[0];
 const mrr=clients.filter(c=>!isStopped(c)&&c.plan!=='trial').reduce((s,c)=>s+(Number(c.monthly_fee)||0),0);
 const potentialMrr=clients.filter(c=>!isStopped(c)).reduce((s,c)=>s+(Number(c.monthly_fee)||0),0);
 function updateClientField(c,field,value){ setClients(x=>x.map(y=>y.id===c.id?{...y,[field]:value}:y)); }
 function updateClientFields(c,obj){ setClients(x=>x.map(y=>y.id===c.id?{...y,...obj}:y)); }
 // Recalculate billing when type / duration / fees change: amount due = setup + plan total
 function billingCalc(c,patch){ const m={...c,...patch}; const dur=DURATIONS[m.plan_duration]?m.plan_duration:'monthly';
   const plan_total=planTotalFor(m.monthly_fee,dur);
   return {...patch,plan_duration:dur,plan_total,amount_due:(Number(m.setup_fee)||0)+plan_total,
     renewal_date:addMonths(m.due_date||addDays(m.trial_end||todayStr(),1),DURATIONS[dur].months)}; }
 function recordPayment(e){ e.preventDefault(); if(!billClient||!(Number(payForm.amount)>0))return;
   const amt=Number(payForm.amount); const cleared=amt>=pendingFor(billClient);
   setPayments(p=>[{id:Date.now(),client_id:billClient.id,amount:amt,date:payForm.date,method:payForm.method,note:payForm.note},...p]);
   if(cleared) setClients(x=>x.map(y=>y.id===billClient.id?{...y,service_stopped:false,auto_stop_override:false,status:y.plan==='trial'?'active':y.status}:y));
   setPayForm({amount:'',date:todayStr(),method:'UPI',note:''}); alert(cleared?'Payment record ayyindi ✅ Service auto REACTIVATE ayyindi ▶':'Payment record ayyindi ✅'); }
 function reminderLink(c){ const pend=pendingFor(c);
   const dur=DURATIONS[c.plan_duration]||DURATIONS.monthly; const msg=`Namaste ${c.owner_name||''} anna, ${c.shop_name} WhatsApp AI Assistant payment reminder. Plan: ${TIER_LABEL[c.plan_tier]||'Starter'} ${dur.label} — setup ₹${c.setup_fee} + plan ₹${c.plan_total??planTotalFor(c.monthly_fee,c.plan_duration)} (₹${c.monthly_fee}/month), pending amount: ₹${pend}, due date: ${c.due_date}, renewal date: ${c.renewal_date||''}. Free trial: ${c.trial_start} to ${c.trial_end}. Dayachesi payment cheyandi, lekapothe ${autoStopDate(c)} nundi service AUTO STOP avuthundi.\n${paymentDetailsText(c)}\n- ${biz.owner||'Ramesh'}`;
   const num=String(c.whatsapp_number||'').replace(/\D/g,''); const full=num.length===10?'91'+num:num;
   return `https://wa.me/${full}?text=${encodeURIComponent(msg)}`; }
 function sendReminder(c){ setClients(x=>x.map(y=>y.id===c.id?{...y,reminder_count:(y.reminder_count||0)+1,last_reminder:todayStr()}:y)); }
 function toggleService(c){ const stop=!isStopped(c);
   if(!window.confirm(stop?c.shop_name+' service STOP cheyana? Customer demo/catalog lo service stopped kanipisthundi.':c.shop_name+' service malli START (reactivate) cheyana? Payment pending unna manual ga start avuthundi.'))return;
   setClients(x=>x.map(y=>y.id===c.id?{...y,service_stopped:stop,auto_stop_override:!stop,status:stop?'paused':(y.plan==='trial'?'trial':'active')}:y)); }

 function getCurrentGeo(onOk,onErr){ if(!navigator.geolocation){onErr('Ee browser lo location support ledu. Latitude/longitude manual ga enter cheyandi.');return;}
   navigator.geolocation.getCurrentPosition(pos=>onOk({latitude:+pos.coords.latitude.toFixed(6),longitude:+pos.coords.longitude.toFixed(6)}),
     ()=>onErr('Location permission ivvaledu / location dorakaledu. Phone location ON chesi permission ivvandi, leka manual ga enter cheyandi.'),
     {enableHighAccuracy:true,timeout:10000,maximumAge:60000}); }
 function useFormLocation(){ setGeoMsg('📍 Location teesukuntunnam... shop daggara undi button tap cheyandi.');
   getCurrentGeo(g=>{setForm(f=>({...f,...g,maps_url:''}));setGeoMsg('✅ Location set ayyindi: '+g.latitude+', '+g.longitude);},setGeoMsg); }
 function shareCustomerLocation(){ setDemoLoc(d=>({...d,msg:'📍 Mee location teesukuntunnam... permission ivvandi.'}));
   getCurrentGeo(g=>setDemoLoc(d=>({...d,...g,msg:'✅ Location share ayyindi: '+g.latitude+', '+g.longitude})),
     e=>setDemoLoc(d=>({...d,msg:'⚠️ '+e}))); }
 const demoDistanceKm=selectedClient?haversineKm(selectedClient.latitude,selectedClient.longitude,demoLoc.latitude,demoLoc.longitude):null;
 const demoWithinRadius=demoDistanceKm!=null&&selectedClient?demoDistanceKm<=Number(deliveryOf(selectedClient).delivery_radius_km||0):null;
 function demoOrder(item){ if(isStopped(selectedClient||{})){alert('Service stopped — payment pending.');return;}
   const d=deliveryOf(selectedClient); const subtotal=Number(item.price)||0;
   const wantDelivery=demoFulfillment==='delivery'&&d.delivery_available!==false;
   const charge=wantDelivery?((Number(d.free_delivery_above)>0&&subtotal>=Number(d.free_delivery_above))?0:(Number(d.delivery_charge)||0)):0;
   const total=subtotal+charge;
   const minNote=(Number(d.min_order)>0&&subtotal<Number(d.min_order))?` Note: minimum order ₹${d.min_order}, inka ₹${Number(d.min_order)-subtotal} items add chesthe better.`:'';
   const dist=haversineKm(selectedClient?.latitude,selectedClient?.longitude,demoLoc.latitude,demoLoc.longitude);
   if(wantDelivery&&dist!=null&&dist>Number(d.delivery_radius_km||0)){
     setChat(c=>[...c,{from:'me',text:`1 ${item.name} kavali (Delivery)`},
       {from:'ai',text:`Sorry andi, mee location shop nundi ${dist.toFixed(1)} km dooram undi. Maa delivery radius ${d.delivery_radius_km} km matrame, anduke delivery cheyalemu. 🏪 Pickup ayithe order confirm chestham, leka radius lopala address ivvandi.`}]);
     alert(`⚠️ Delivery radius bayata: ${dist.toFixed(1)} km (radius ${d.delivery_radius_km} km). Pickup select cheyandi.`); return; }
   const distNote=dist!=null?` Mee location shop nundi ${dist.toFixed(1)} km — delivery radius (${d.delivery_radius_km} km) lopale undi ✅.`:'';
   const addrNote=demoLoc.address?` Address: ${demoLoc.address}${demoLoc.landmark?', Landmark: '+demoLoc.landmark:''}.`:'';
   const mode=paymentModeOf(selectedClient); const payMethod=mode==='online'?'online':mode==='cod'?'cod':demoPayment; const payNote=payMethod==='online'?` 💳 Payment: Online UPI lo pay cheyandi${mode==='online'?' (COD ledu — Online Only)':''}.${selectedClient.client_upi_id?' UPI ID: '+selectedClient.client_upi_id+'. Kindha Pay Now button / QR chudandi.':' Shop UPI ID inka add cheyaledu — shop confirm chestharu.'} Payment ayyaka screenshot pampandi, shop confirm chestharu.`:' 💵 Payment: COD — delivery/pickup appudu cash ivvandi.';
   const how=wantDelivery?`Delivery (${d.delivery_radius_km} km radius, ~${d.delivery_time_mins} mins)`:'Pickup (shop ki vachi teesukondi)';
   setChat(c=>[...c,{from:'me',text:`1 ${item.name} kavali (${wantDelivery?'Delivery':'Pickup'})`},
     {from:'ai',text:`Ok! 1 x ${item.name} = ₹${subtotal}${wantDelivery?(charge>0?` + delivery charge ₹${charge}`:' + FREE delivery'):''} = Total ₹${total}. ${how}.${minNote} Mee peru, phone, address cheppandi. Order confirm chestha.${distNote}${addrNote}${payNote}`}]);
   setOrders(o=>[{id:Date.now(),client_id:item.client_id,customer_name:'Demo Customer',customer_phone:'',
     items:[{name:item.name,qty:1,price:item.price}],subtotal,delivery_charge:charge,fulfillment:wantDelivery?'delivery':'pickup',customer_address:demoLoc.address,customer_landmark:demoLoc.landmark,customer_latitude:demoLoc.latitude,customer_longitude:demoLoc.longitude,distance_km:dist!=null?+dist.toFixed(2):null,within_radius:dist!=null?dist<=Number(d.delivery_radius_km||0):null,total,status:'pending',source:'demo',payment_method:payMethod,payment_status:'pending',
     created_at:new Date().toISOString()},...o]); setLastOrderPay({client:selectedClient,total,payMethod});
 }
 function pickClient(id){ setSelectedClientId(id); setDemoCategory('All');
   const c=clients.find(x=>x.id===id);
   if(c){setDemoFulfillment(deliveryOf(c).delivery_available!==false?'delivery':'pickup');setDemoPayment(paymentModeOf(c)==='cod'?'cod':'online');setLastOrderPay(null);setChat([{from:'ai',text:`Namaste! ${c.shop_name} ki swagatam. ${c.timings||''} ${deliveryText(c)}. ${paymentText(c)}. Menu chudandi.`}]);}
 }

 function saveClient(e){ e.preventDefault();
   const dur=DURATIONS[form.plan_duration]?form.plan_duration:'monthly'; const clean={...form,plan_tier:TIER_LABEL[form.plan_tier]?form.plan_tier:'starter',plan_duration:dur,setup_fee:Number(form.setup_fee)||0,monthly_fee:Number(form.monthly_fee)||0,plan_total:planTotalFor(form.monthly_fee,dur),amount_due:Number(form.amount_due)||0,renewal_date:addMonths(form.due_date||addDays(form.trial_end,1),DURATIONS[dur].months),grace_days:Number(form.grace_days)||0,delivery_available:form.delivery_available!==false,delivery_radius_km:Number(form.delivery_radius_km)||0,delivery_charge:Number(form.delivery_charge)||0,free_delivery_above:Number(form.free_delivery_above)||0,min_order:Number(form.min_order)||0,delivery_time_mins:Number(form.delivery_time_mins)||0,pickup_available:form.pickup_available!==false,latitude:form.latitude===''?'':Number(form.latitude),longitude:form.longitude===''?'':Number(form.longitude),maps_url:(form.maps_url||'').trim(),location_note:form.location_note||'',payment_mode:paymentModeOf(form),client_upi_id:(form.client_upi_id||'').trim(),client_qr_image:form.client_qr_image||'',client_account_holder:form.client_account_holder||form.shop_name||''};
   if(clean.maps_url&&!validGeo(clean.latitude,clean.longitude)){const g=parseMapsLink(clean.maps_url);if(g){clean.latitude=g.latitude;clean.longitude=g.longitude;}}
   if(editingId){ setClients(x=>x.map(c=>c.id===editingId?{...c,...clean}:c)); alert('Client updated: '+form.shop_name); }
   else { const c=migrateClient({id:Date.now(),...clean,service_stopped:false,reminder_count:0,last_reminder:''}); setClients(x=>[...x,c]); setSelectedClientId(c.id); alert('Client added: '+form.shop_name); }
   setForm(emptyForm); setEditingId(null);
 }
 function editClient(c){ setEditingId(c.id);
   setForm({shop_name:c.shop_name||'',owner_name:c.owner_name||'',whatsapp_number:c.whatsapp_number||'',
     address:c.address||'',timings:c.timings||'',shop_type:c.shop_type||'restaurant',
     plan:c.plan||'trial',plan_tier:c.plan_tier||'starter',plan_duration:c.plan_duration||'monthly',status:c.status||'trial',template:c.template||'restaurant',trial_start:c.trial_start||todayStr(),trial_end:c.trial_end||'',setup_fee:c.setup_fee??pricingForType(c.shop_type).setup,monthly_fee:c.monthly_fee??pricingForType(c.shop_type).monthly,plan_total:c.plan_total??planTotalFor(c.monthly_fee,c.plan_duration),amount_due:c.amount_due??6500,due_date:c.due_date||'',renewal_date:c.renewal_date||'',grace_days:c.grace_days??3,delivery_available:c.delivery_available!==false,delivery_radius_km:c.delivery_radius_km??3,delivery_charge:c.delivery_charge??30,free_delivery_above:c.free_delivery_above??300,min_order:c.min_order??100,delivery_time_mins:c.delivery_time_mins??30,pickup_available:c.pickup_available!==false,latitude:c.latitude??'',longitude:c.longitude??'',maps_url:c.maps_url||'',location_note:c.location_note||'',payment_mode:paymentModeOf(c),client_upi_id:c.client_upi_id||'',client_qr_image:c.client_qr_image||'',client_account_holder:c.client_account_holder||''}); setGeoMsg('');
   setTab('Clients'); setTimeout(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'}),50);
 }
 function deleteClient(c){
   if(!window.confirm('Delete client "'+c.shop_name+'"? Catalog kuda delete avuthundi.')) return;
   setClients(x=>x.filter(y=>y.id!==c.id)); setMenu(x=>x.filter(m=>m.client_id!==c.id)); setPayments(x=>x.filter(p=>p.client_id!==c.id));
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
 function setOrderPayment(id,payment_status){ setOrders(o=>o.map(x=>x.id===id?{...x,payment_status}:x)); }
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
   setClients(seedClients.map(migrateClient)); setMenu(seedMenu); setOrders([]); setPayments([]); setSelectedClientId(1);
 }
 function clearAll(){
   if(!window.confirm('Anni data delete cheyana?')) return;
   setClients([]); setMenu([]); setOrders([]); setPayments([]);
 }

 const Thumb=({m,size=56})=> m.image
   ? <img src={m.image} alt={m.name} style={{width:size,height:size,objectFit:'cover',borderRadius:10,flexShrink:0}}/>
   : <div style={{width:size,height:size,borderRadius:10,background:'#e7f6f0',display:'grid',placeItems:'center',fontSize:24,flexShrink:0}}>🛍️</div>;

 if(SHOP_MODE) return <ShopPage clients={clients} menu={menu}/>;

 return <div>
  <header><h1>💬 {biz.business_name}</h1><div>WhatsApp AI Assistant for shops — orders & bookings 24×7</div></header>
  <nav>{tabs.map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</nav>
  <main>
   {storageWarn && <div className="demo">{storageWarn}</div>}

   {tab==='Pitch & Demo' && <div>
     <div className="demo">DEMO SIMULATION — real WhatsApp API not connected yet.</div>
     <div className="card"><h2>Customer orders on WhatsApp, AI replies instantly</h2>
     <p>No missed orders. Owner gets order list. 7-day FREE trial. Food/Salon/Bike Service/Flower Bouquet/Clinic: setup ₹4,000 + ₹2,500/month. Jewellery/Fashion/Footwear: setup ₹5,000 + ₹3,500/month. 6 months plan = 1 month FREE, 1 year plan = 2 months FREE.</p>
     <p><b>Plans:</b> 🎁 Free Trial 7 days — catalog demo, photos, order demo, setup fee ledu. <b>Starter</b> — catalog, orders, customers, reminders, basic reports. <b>Growth</b> — Starter anni + CSV import, billing, delivery settings, offers templates. <b>Pro</b> — Growth anni + multiple shops, advanced reports, dedicated support. Full details Pricing tab lo.</p>
     <label><b>Business select cheyandi:</b></label>
     <select value={selectedClient?selectedClient.id:''} onChange={e=>pickClient(Number(e.target.value))}>
       {clients.map(c=><option key={c.id} value={c.id}>{c.shop_name} ({c.shop_type})</option>)}
     </select>
     {selectedClient && <div style={{background:'#f0fdf4',border:'1px solid #25d366',borderRadius:12,padding:12,marginTop:10}}>
       <b>{deliveryText(selectedClient)}</b>
       <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
         {deliveryOf(selectedClient).delivery_available!==false && <button onClick={()=>setDemoFulfillment('delivery')} style={{flex:1,padding:'10px',borderRadius:10,border:'1px solid #128c7e',fontWeight:800,background:demoFulfillment==='delivery'?'#128c7e':'#fff',color:demoFulfillment==='delivery'?'#fff':'#128c7e'}}>🛵 Delivery</button>}
         {deliveryOf(selectedClient).pickup_available!==false && <button onClick={()=>setDemoFulfillment('pickup')} style={{flex:1,padding:'10px',borderRadius:10,border:'1px solid #128c7e',fontWeight:800,background:demoFulfillment==='pickup'?'#128c7e':'#fff',color:demoFulfillment==='pickup'?'#fff':'#128c7e'}}>🏪 Pickup</button>}
       </div>
       <small>Order tap chesthe delivery charge total lo add avuthundi (free delivery limit paina unte charge ledu).</small>
      <div style={{marginTop:12,background:'#fff',border:'1px solid #bbf7d0',borderRadius:12,padding:10}}>
        <b>💳 Payment option</b><br/><small>{paymentText(selectedClient)}</small>
        <div style={{display:'flex',gap:8,marginTop:8,flexWrap:'wrap'}}>
          {paymentModeOf(selectedClient)!=='cod' && <button onClick={()=>setDemoPayment('online')} style={{flex:1,padding:'10px',borderRadius:10,border:'1px solid #128c7e',fontWeight:800,background:demoPayment==='online'||paymentModeOf(selectedClient)==='online'?'#128c7e':'#fff',color:demoPayment==='online'||paymentModeOf(selectedClient)==='online'?'#fff':'#128c7e'}}>💳 Pay Online (UPI)</button>}
          {paymentModeOf(selectedClient)!=='online' && <button onClick={()=>setDemoPayment('cod')} style={{flex:1,padding:'10px',borderRadius:10,border:'1px solid #128c7e',fontWeight:800,background:demoPayment==='cod'||paymentModeOf(selectedClient)==='cod'?'#128c7e':'#fff',color:demoPayment==='cod'||paymentModeOf(selectedClient)==='cod'?'#fff':'#128c7e'}}>💵 COD (Cash)</button>}
        </div>
        {paymentModeOf(selectedClient)==='online' && <p style={{margin:'8px 0 0'}}><b>⚠️ Ee shop lo COD ledu — Online payment matrame.</b></p>}
        {paymentModeOf(selectedClient)!=='cod' && (selectedClient.client_upi_id?<p style={{margin:'8px 0 0'}}><small>Shop UPI ID: <b>{selectedClient.client_upi_id}</b>{selectedClient.client_account_holder?' · '+selectedClient.client_account_holder:''}</small></p>:<p style={{margin:'8px 0 0'}}><small>Shop UPI ID inka add cheyaledu — Clients → Edit lo add cheyandi.</small></p>)}
        {paymentModeOf(selectedClient)!=='cod' && selectedClient.client_qr_image && <div style={{textAlign:'center',marginTop:8}}><img src={selectedClient.client_qr_image} alt="Shop payment QR" style={{width:180,height:180,objectFit:'contain',borderRadius:12,background:'#fff'}}/><br/><small>QR scan chesi pay cheyandi</small></div>}
        {lastOrderPay && lastOrderPay.payMethod==='online' && <div style={{marginTop:10,background:'#f0fdf4',borderRadius:10,padding:10}}><b>Order total ₹{lastOrderPay.total} — ippudu pay cheyandi</b><br/>
          {orderUpiLink(lastOrderPay.client,lastOrderPay.total)?<a className="btn" style={{display:'block',textAlign:'center',textDecoration:'none',marginTop:8}} href={orderUpiLink(lastOrderPay.client,lastOrderPay.total)}>💳 Pay Now ₹{lastOrderPay.total} (UPI)</a>:<small>UPI ID ledu, QR scan cheyandi leka shop ki call cheyandi.</small>}
          <small>Payment ayyaka screenshot pampandi — shop Orders lo Paid ga confirm chestharu. Payment status ippudu: <b>Pending</b></small></div>}
        {lastOrderPay && lastOrderPay.payMethod==='cod' && <p style={{marginTop:10}}><b>💵 COD select chesaru — delivery/pickup appudu ₹{lastOrderPay.total} cash ivvandi.</b></p>}
      </div>
       <div style={{marginTop:10}}><b>🏪 {selectedClient.shop_name}</b> · {selectedClient.address}<br/><small>{locationText(selectedClient)}</small>
       {mapsLinkFor(selectedClient) && <div style={{marginTop:6}}><a href={mapsLinkFor(selectedClient)} target="_blank" rel="noreferrer"><button type="button">📍 Shop location — Google Maps lo chudandi</button></a></div>}
       </div>
       <h4 style={{margin:'14px 0 4px'}}>📍 Mee delivery address</h4>
       <input placeholder="Mee address (house no, street, area)" value={demoLoc.address} onChange={e=>setDemoLoc({...demoLoc,address:e.target.value})}/>
       <input placeholder="Landmark (ex: school daggara, temple opposite)" value={demoLoc.landmark} onChange={e=>setDemoLoc({...demoLoc,landmark:e.target.value})}/>
       <button type="button" className="ghost" onClick={shareCustomerLocation}>📍 Share my location</button>
       {demoLoc.msg && <p><small><b>{demoLoc.msg}</b></small></p>}
       {demoDistanceKm!=null && <p style={{background:demoWithinRadius?'#dcfce7':'#fee2e2',borderRadius:10,padding:10}}><b>{demoWithinRadius?'✅ Delivery radius lopale unnaru':'❌ Delivery radius bayata unnaru'}</b> — shop nundi mee location <b>{demoDistanceKm.toFixed(1)} km</b>, delivery radius {deliveryOf(selectedClient).delivery_radius_km} km.{demoWithinRadius?' Order cheyachu.':' Delivery cheyalemu, 🏪 Pickup select cheyandi leka radius lopala address ivvandi.'}</p>}
       {demoDistanceKm==null && <p><small>Location share chesthe shop nundi distance chupistham, delivery radius lopala unnara leda telusthundi. Shop final ga confirm chestharu.</small></p>}
     </div>}
     </div>
     {isStopped(selectedClient||{}) && <div className="demo">⛔ SERVICE STOPPED — {selectedClient.shop_name} payment pending. Payment ayyaka reactivate chestham.</div>}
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
         <button className="btn" disabled={!!isStopped(selectedClient||{})} onClick={()=>demoOrder(m)}>{isStopped(selectedClient||{})?'Service Stopped':'Order'}</button>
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
       <div className="card"><div className="big">₹50,000</div>Monthly goal — {clients.length} client(s), potential ₹{potentialMrr}/month (20 clients at ₹2,500 leka ~15 at ₹3,500)</div>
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
       {c.timings}<br/>{deliveryText(c)}<br/>{paymentText(c)}{c.client_upi_id?' · UPI: '+c.client_upi_id:''}<br/>{locationText(c)}{mapsLinkFor(c)?<> · <a href={mapsLinkFor(c)} target="_blank" rel="noreferrer">📍 Google Maps</a></>:''}<br/>{TIER_LABEL[c.plan_tier]||'Starter'} · {(DURATIONS[c.plan_duration]||DURATIONS.monthly).label} · Setup ₹{c.setup_fee} + ₹{c.monthly_fee}/month · {c.status} · {menu.filter(m=>m.client_id===c.id).length} catalog items<br/>💰 Payment: <b>{payStatus(c)}</b> · Pending ₹{pendingFor(c)} · Due {c.due_date} · Renewal {c.renewal_date} · Trial {c.trial_start} to {c.trial_end}
       <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
         <button className="btn" style={{width:'auto',flex:1}} onClick={()=>editClient(c)}>✏️ Edit</button>
         <button className="btn" style={{width:'auto',flex:1,background:'#e7f6f0'}}
           onClick={()=>{setCatalogClientId(c.id);setSelectedClientId(c.id);setCatalogCategory('All');setTab('Catalog/Menu');}}>📦 Catalog</button>
         <button onClick={()=>deleteClient(c)} className="danger">🗑 Delete</button>
       </div></div>)}
     <form className="card" onSubmit={saveClient}><h3>{editingId?'Edit business':'Add business (manual entry)'}</h3>
       <input required placeholder="Shop / business name" value={form.shop_name} onChange={e=>setForm({...form,shop_name:e.target.value})}/>
       <input placeholder="Owner name" value={form.owner_name} onChange={e=>setForm({...form,owner_name:e.target.value})}/>
       <label><b>Business type (pricing auto ga vastundi):</b></label>
       <select value={form.shop_type} onChange={e=>{const t=e.target.value;const pr=pricingForType(t);const dur=form.plan_duration||'monthly';
         const mf=pr.tiers[form.plan_tier||'starter']||pr.monthly; setForm({...form,shop_type:t,template:TEMPLATES[t]?t:form.template,setup_fee:pr.setup,monthly_fee:mf,plan_total:planTotalFor(mf,dur),amount_due:pr.setup+planTotalFor(mf,dur)});}}>
         <option value="restaurant">Restaurant / Food — ₹4,000 + ₹2,500/mo</option>
         <option value="salon">Salon — ₹4,000 + ₹2,500/mo</option>
         <option value="bikeservice">Bike Service — ₹4,000 + ₹2,500/mo</option>
         <option value="flowerbouquet">Flower Bouquet — ₹4,000 + ₹2,500/mo</option>
         <option value="clinic">Clinic — ₹4,000 + ₹2,500/mo</option>
         <option value="jewellery">Jewellery — ₹5,000 + ₹3,500/mo</option>
         <option value="fashion">Fashion — ₹5,000 + ₹3,500/mo</option>
         <option value="footwear">Footwear — ₹5,000 + ₹3,500/mo</option>
         <option value="kirana">Kirana — ₹4,000 + ₹2,500/mo</option>
         <option value="panshop">Pan Shop — ₹4,000 + ₹2,500/mo</option>
         <option value="coaching">Coaching — ₹4,000 + ₹2,500/mo</option>
         <option value="other">Other — ₹4,000 + ₹2,500/mo</option>
       </select>
       <p>{PRICING[TYPE_GROUP[form.shop_type]||'A'].label}: setup ₹{pricingForType(form.shop_type).setup} · Starter ₹{pricingForType(form.shop_type).tiers.starter} · Growth ₹{pricingForType(form.shop_type).tiers.growth} · Pro ₹{pricingForType(form.shop_type).tiers.pro} /month</p>
       <input placeholder="WhatsApp number" value={form.whatsapp_number} onChange={e=>setForm({...form,whatsapp_number:e.target.value})}/>
       <input placeholder="Address / area" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/>
       <input placeholder="Timings (ex: Morning 7 AM to 12 PM)" value={form.timings} onChange={e=>setForm({...form,timings:e.target.value})}/>
       <h4>📍 Shop geo location</h4>
       <p><small>Shop daggara undi button tap chesthe exact location vastundi. Delivery radius check ki ee location use avuthundi.</small></p>
       <button type="button" className="ghost" onClick={useFormLocation}>📍 Use my current location (shop location)</button>
       {geoMsg && <p><small><b>{geoMsg}</b></small></p>}
       <label><b>Latitude</b></label><input placeholder="Latitude (ex: 17.415000)" value={form.latitude} onChange={e=>setForm({...form,latitude:e.target.value})}/>
       <label><b>Longitude</b></label><input placeholder="Longitude (ex: 78.434000)" value={form.longitude} onChange={e=>setForm({...form,longitude:e.target.value})}/>
       <label><b>Google Maps link paste cheyandi (optional)</b></label>
       <input placeholder="https://maps.app.goo.gl/... leka Google Maps link" value={form.maps_url} onChange={e=>{const v=e.target.value;const g=parseMapsLink(v);setForm(f=>({...f,maps_url:v,...(g||{})}));}}/>
       <input placeholder="Location note (optional, ex: exact location confirm cheyali)" value={form.location_note} onChange={e=>setForm({...form,location_note:e.target.value})}/>
       {mapsLinkFor(form) && <p>Maps link: <a href={mapsLinkFor(form)} target="_blank" rel="noreferrer">📍 Google Maps lo shop location chudandi</a><br/><small>{mapsLinkFor(form)}</small></p>}
       <select value={form.template} onChange={e=>setForm({...form,template:e.target.value})}>
         {Object.entries(TEMPLATES).map(([k,t])=><option key={k} value={k}>Catalog template: {t.label}</option>)}
       </select>
       <label><b>Plan tier select cheyandi:</b></label>
       <select value={form.plan_tier||'starter'} onChange={e=>{const tier=e.target.value;const mf=tierFee(form.shop_type,tier);const dur=form.plan_duration||'monthly';
         setForm({...form,plan_tier:tier,monthly_fee:mf,plan_total:planTotalFor(mf,dur),amount_due:(Number(form.setup_fee)||0)+planTotalFor(mf,dur)});}}>
         <option value="starter">Starter — ₹{tierFee(form.shop_type,'starter')}/month</option>
         <option value="growth">Growth — ₹{tierFee(form.shop_type,'growth')}/month</option>
         <option value="pro">Pro — ₹{tierFee(form.shop_type,'pro')}/month</option>
       </select>
       <p><small>{TIER_FEATURES[form.plan_tier||'starter'].join(' • ')}</small></p>
       <label><b>Plan duration (7 days free trial tarvata):</b></label>
       <select value={form.plan_duration||'monthly'} onChange={e=>{const dur=e.target.value;
         setForm({...form,plan_duration:dur,plan_total:planTotalFor(form.monthly_fee,dur),amount_due:(Number(form.setup_fee)||0)+planTotalFor(form.monthly_fee,dur),renewal_date:addMonths(form.due_date||addDays(form.trial_end,1),DURATIONS[dur].months)});}}>
         <option value="monthly">Monthly — ₹{form.monthly_fee}/month</option>
         <option value="6months">6 Months — ₹{planTotalFor(form.monthly_fee,'6months')} (5 months pay, 1 month FREE)</option>
         <option value="1year">1 Year — ₹{planTotalFor(form.monthly_fee,'1year')} (10 months pay, 2 months FREE)</option>
       </select>
       <p>💰 Total amount due = setup ₹{form.setup_fee} + plan ₹{planTotalFor(form.monthly_fee,form.plan_duration||'monthly')} = <b>₹{(Number(form.setup_fee)||0)+planTotalFor(form.monthly_fee,form.plan_duration||'monthly')}</b>{(DURATIONS[form.plan_duration||'monthly'].free)>0?' · Saving ₹'+((Number(form.monthly_fee)||0)*DURATIONS[form.plan_duration].free)+' FREE':''} · Renewal date: {form.renewal_date}</p>
       <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
         <option value="trial">Status: Trial</option><option value="active">Status: Active</option>
         <option value="paused">Status: Paused</option>
       </select>
       <label><b>Trial start date</b></label><input type="date" value={form.trial_start} onChange={e=>setForm({...form,trial_start:e.target.value,trial_end:addDays(e.target.value,6),due_date:addDays(e.target.value,7),renewal_date:addMonths(addDays(e.target.value,7),DURATIONS[form.plan_duration||'monthly'].months)})}/>
       <label><b>Trial end date (7 days)</b></label><input type="date" value={form.trial_end} onChange={e=>setForm({...form,trial_end:e.target.value})}/>
       <label><b>Setup fee ₹</b></label><input type="number" placeholder="Setup fee ₹" value={form.setup_fee} onChange={e=>setForm({...form,setup_fee:e.target.value,amount_due:(Number(e.target.value)||0)+planTotalFor(form.monthly_fee,form.plan_duration||'monthly')})}/>
       <label><b>Monthly fee ₹</b></label><input type="number" placeholder="Monthly fee ₹" value={form.monthly_fee} onChange={e=>setForm({...form,monthly_fee:e.target.value,plan_total:planTotalFor(e.target.value,form.plan_duration||'monthly'),amount_due:(Number(form.setup_fee)||0)+planTotalFor(e.target.value,form.plan_duration||'monthly')})}/>
       <label><b>Amount due ₹ (setup + plan total, auto)</b></label><input type="number" placeholder="Amount due ₹" value={form.amount_due} onChange={e=>setForm({...form,amount_due:e.target.value})}/>
       <label><b>Payment due date</b></label><input type="date" value={form.due_date} onChange={e=>setForm({...form,due_date:e.target.value})}/>
       <input type="number" placeholder="Grace period days" value={form.grace_days} onChange={e=>setForm({...form,grace_days:e.target.value})}/>
       <h4>🛵 Delivery settings</h4>
       <p><small>Client delivery ela chestharu, entha radius lo chestharu ikkada set cheyandi. Customer demo lo kanipisthundi.</small></p>
       <label style={{display:'flex',gap:8,alignItems:'center',margin:'8px 0'}}><input type="checkbox" style={{width:'auto'}} checked={form.delivery_available!==false} onChange={e=>setForm({...form,delivery_available:e.target.checked})}/> Delivery available</label>
       <label><b>Delivery radius (km)</b></label>
       <select value={form.delivery_radius_km} onChange={e=>setForm({...form,delivery_radius_km:e.target.value})}>
         <option value={1}>1 km</option><option value={2}>2 km</option><option value={3}>3 km</option><option value={5}>5 km</option><option value={10}>10 km</option><option value={15}>15 km</option>
       </select>
       <label><b>Delivery charge ₹</b></label><input type="number" min="0" value={form.delivery_charge} onChange={e=>setForm({...form,delivery_charge:e.target.value})}/>
       <label><b>Free delivery above ₹ (0 = free delivery ledu)</b></label><input type="number" min="0" value={form.free_delivery_above} onChange={e=>setForm({...form,free_delivery_above:e.target.value})}/>
       <label><b>Minimum order ₹</b></label><input type="number" min="0" value={form.min_order} onChange={e=>setForm({...form,min_order:e.target.value})}/>
       <label><b>Delivery time (minutes)</b></label><input type="number" min="0" value={form.delivery_time_mins} onChange={e=>setForm({...form,delivery_time_mins:e.target.value})}/>
       <label style={{display:'flex',gap:8,alignItems:'center',margin:'8px 0'}}><input type="checkbox" style={{width:'auto'}} checked={form.pickup_available!==false} onChange={e=>setForm({...form,pickup_available:e.target.checked})}/> Pickup available (customer shop ki vachi teesukovachu)</label>
       <p>Customer ki ila kanipisthundi: <b>{deliveryText(form)}</b></p>
      <h4>💳 Customer payment settings</h4>
      <p><small>Customer order place chesaka payment option kanipisthundi. Online Only select chesthe COD kanipinchadu.</small></p>
      <label><b>Payment mode</b></label>
      <select value={form.payment_mode||'both'} onChange={e=>setForm({...form,payment_mode:e.target.value})}>
        <option value="online">💳 Online Only (UPI) — COD ledu</option>
        <option value="cod">💵 COD Only (Cash on Delivery)</option>
        <option value="both">💳 Online (UPI) + 💵 COD rendu</option>
      </select>
      {(form.payment_mode||'both')!=='cod' && <>
      <label><b>Shop UPI ID</b></label><input value={form.client_upi_id||''} onChange={e=>setForm({...form,client_upi_id:e.target.value})} placeholder="Shop UPI ID (ex: shopname@okhdfcbank)"/>
      <label><b>Account holder name</b></label><input value={form.client_account_holder||''} onChange={e=>setForm({...form,client_account_holder:e.target.value})} placeholder="Account holder / shop name"/>
      <label><b>Shop payment QR photo upload:</b></label>
      <input type="file" accept="image/*" onChange={e=>onItemImage(e,url=>setForm(f=>({...f,client_qr_image:url})))}/>
      {form.client_qr_image && <div style={{margin:'8px 0',textAlign:'center'}}><img src={form.client_qr_image} alt="Shop QR" style={{width:180,height:180,objectFit:'contain',borderRadius:12,background:'#fff'}}/><br/><button type="button" className="ghost" onClick={()=>setForm({...form,client_qr_image:''})}>Remove QR</button></div>}
      </>}
      <p>Customer ki ila kanipisthundi: <b>{paymentText(form)}</b></p>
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
     {isStopped(catalogClient) && <div className="demo">⛔ SERVICE STOPPED — payment pending, catalog customer ki pani cheyadu.</div>}
     <div className="card"><h3>🛵 Delivery settings — {catalogClient.shop_name}</h3>
       <p><b>{deliveryText(catalogClient)}</b><br/><b>{paymentText(catalogClient)}</b>{catalogClient.client_upi_id?' · UPI: '+catalogClient.client_upi_id:''}</p>
       <p><small>Radius / charge / free delivery / minimum order / time change cheyalante Clients tab lo Edit lo set cheyandi. Customer demo lo ee details kanipistayi, order total lo delivery charge add avuthundi.</small></p>
       <p>{locationText(catalogClient)}{mapsLinkFor(catalogClient)?<> · <a href={mapsLinkFor(catalogClient)} target="_blank" rel="noreferrer">📍 Google Maps lo chudandi</a></>:''}</p>
       <button className="ghost" onClick={()=>editClient(catalogClient)}>✏️ Delivery + geo location settings edit cheyandi</button>
     </div>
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
       {(o.customer_address||o.distance_km!=null) && <div><small>{o.customer_address?'📍 '+o.customer_address:''}{o.customer_landmark?', Landmark: '+o.customer_landmark:''}{o.distance_km!=null?' · Distance '+o.distance_km+' km ('+(o.within_radius?'radius lopala ✅':'radius bayata ❌')+')':''}</small></div>}
       {(o.fulfillment||o.delivery_charge!=null) && <div><small>{o.fulfillment==='pickup'?'🏪 Pickup':'🛵 Delivery'}{o.subtotal!=null?' · Items ₹'+o.subtotal:''}{o.delivery_charge!=null?' · Delivery charge ₹'+o.delivery_charge:''} · <b>Total ₹{o.total}</b></small></div>}
       <div style={{marginTop:6}}><span style={{background:(o.payment_status||'pending')==='paid'?'#dcfce7':'#fef9c3',borderRadius:8,padding:'4px 8px',fontWeight:800}}>{o.payment_method==='cod'?'💵 COD':'💳 Online UPI'} · Payment {(o.payment_status||'pending')==='paid'?'✅ Paid':'⏳ Pending'}</span></div>
       <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
         {['pending','confirmed','delivered','cancelled'].map(s=>
           <button key={s} onClick={()=>setStatus(o.id,s)}
             style={o.status===s?{background:'#25d366',fontWeight:800}:{}}>{s}</button>)}
         <button onClick={()=>setOrderPayment(o.id,'paid')} style={(o.payment_status||'pending')==='paid'?{background:'#25d366',fontWeight:800}:{}}>✅ Mark Paid</button>
         <button onClick={()=>setOrderPayment(o.id,'pending')} style={(o.payment_status||'pending')!=='paid'?{background:'#fde68a',fontWeight:800}:{}}>⏳ Pending</button>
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
       <p>Goal: ₹50,000/month = 20 clients x ₹2,500 leka ~15 clients x ₹3,500. Current clients: {clients.length}, potential ₹{potentialMrr}/month.</p>
       <div style={{background:'#eee',borderRadius:10,height:16,overflow:'hidden'}}>
         <div style={{background:'#25d366',height:'100%',width:Math.min(100,potentialMrr/50000*100)+'%'}}/></div>
       <p>₹{potentialMrr} / ₹50,000 per month ({Math.round(potentialMrr/50000*100)}%)</p>
     </div>
     <div className="card"><h3>Per-shop revenue</h3>
       {clients.map(c=>{ const co=orders.filter(o=>o.client_id===c.id&&o.status!=='cancelled');
         return <div className="row" key={c.id}><span><b>{c.shop_name}</b></span>
           <span>{co.length} orders · ₹{co.reduce((s,o)=>s+(Number(o.total)||0),0)}</span></div>;})}
     </div></div>}

   {tab==='Client Reports' && <div>
     <div className="grid">
       <div className="card"><div className="big">{clients.length}</div>Total clients</div>
       <div className="card"><div className="big">{clients.filter(c=>payStatus(c)==='trial').length}</div>Trial clients</div>
       <div className="card"><div className="big">{clients.filter(c=>payStatus(c)==='paid').length}</div>Paid</div>
       <div className="card"><div className="big">₹{clients.reduce((s,c)=>s+pendingFor(c),0)}</div>Pending amount</div>
       <div className="card"><div className="big">{clients.filter(c=>payStatus(c)==='overdue').length}</div>Overdue</div>
       <div className="card"><div className="big">{clients.filter(c=>isStopped(c)).length}</div>Service stopped</div>
       <div className="card"><div className="big">₹{mrr}</div>Monthly recurring revenue (MRR)</div>
       <div className="card"><div className="big">₹{payments.reduce((s,p)=>s+(Number(p.amount)||0),0)}</div>Total collected</div>
     </div>
     {clients.map(c=>{const st=payStatus(c);return <div className="card" key={c.id} style={isStopped(c)?{border:'2px solid #dc2626'}:{}}>
       <div className="row"><b>{c.shop_name}</b><span style={{fontWeight:800,color:st==='paid'?'green':st==='trial'?'#128c7e':'#dc2626'}}>{st.toUpperCase()}</span></div>
       Owner: {c.owner_name} · WhatsApp: {c.whatsapp_number}<br/>
       Free trial: {c.trial_start} to {c.trial_end}<br/>
       Plan: {TIER_LABEL[c.plan_tier]||'Starter'} · {(DURATIONS[c.plan_duration]||DURATIONS.monthly).label} · {PRICING[TYPE_GROUP[c.shop_type]||'A'].label.split('—')[0]}<br/>
       Setup ₹{c.setup_fee} + Plan ₹{c.plan_total??planTotalFor(c.monthly_fee,c.plan_duration)} (₹{c.monthly_fee}/month x {(DURATIONS[c.plan_duration]||DURATIONS.monthly).payMonths} months{(DURATIONS[c.plan_duration]||DURATIONS.monthly).free?' + '+(DURATIONS[c.plan_duration]).free+' month FREE, saving ₹'+(Number(c.monthly_fee)||0)*(DURATIONS[c.plan_duration]).free:''})<br/>
       Amount due: ₹{c.amount_due} · Paid: ₹{paidFor(c.id)} · <b>Pending: ₹{pendingFor(c)}</b><br/>
       Due date: {c.due_date} · Renewal date: {c.renewal_date} · Grace: {c.grace_days} days<br/>
       Reminders: {c.reminder_count||0}{c.last_reminder?' · Last: '+c.last_reminder:''}<br/>
       ⛔ Auto-stop date: <b>{autoStopDate(c)||'-'}</b>{isAutoStopped(c)?' — AUTO STOPPED (payment pending, grace ayipoyindi)':pendingFor(c)>0?' — aa date ki payment rakpothe service automatic ga stop avuthundi':' — payment clear, auto-stop ledu'}
       <div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}>
         <button className="btn" style={{width:'auto',flex:1}} onClick={()=>setBillClientId(c.id)}>💰 Payment / Edit billing</button>
         <a className="btn" style={{width:'auto',flex:1,textAlign:'center',textDecoration:'none',background:'#25d366'}} href={reminderLink(c)} target="_blank" rel="noreferrer" onClick={()=>sendReminder(c)}>📲 WhatsApp Reminder</a>
         <button className={isStopped(c)?'btn':'danger'} style={{width:'auto',flex:1}} onClick={()=>toggleService(c)}>{isStopped(c)?'▶ Reactivate Service':'⛔ Service Stop'}</button>
       </div>
       {pendingFor(c)>0 && <div style={{background:'#f0fdf4',border:'1px solid #25d366',borderRadius:12,padding:12,marginTop:10}}>
         <b>💳 Pay Now — ₹{pendingFor(c)} pending</b><br/>
         {biz.account_holder && <span>Account holder: {biz.account_holder}<br/></span>}
         {biz.upi_id?<span>UPI ID: <b>{biz.upi_id}</b><br/></span>:<span>UPI ID inka add cheyaledu — Settings lo add cheyandi.<br/></span>}
         {biz.phonepe_number && <span>PhonePe: <b>{biz.phonepe_number}</b><br/></span>}
         {biz.gpay_number && <span>Google Pay: <b>{biz.gpay_number}</b><br/></span>}
         {biz.paytm_number && <span>Paytm: <b>{biz.paytm_number}</b><br/></span>}
         {biz.qr_image && <div style={{textAlign:'center',margin:'8px 0'}}><img src={biz.qr_image} alt="Payment QR code" style={{width:180,height:180,objectFit:'contain',borderRadius:12,background:'#fff'}}/><br/><small>QR scan chesi pay cheyandi</small></div>}
         <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
           {biz.upi_id && <a className="btn" style={{width:'auto',flex:1,textAlign:'center',textDecoration:'none'}} href={upiPayLink(c)}>💳 UPI Pay ₹{pendingFor(c)}</a>}
           {biz.upi_id && <button style={{flex:1}} onClick={()=>copyText(biz.upi_id,'UPI ID copy ayyindi')}>Copy UPI ID</button>}
           {biz.phonepe_number && <button style={{flex:1}} onClick={()=>copyText(biz.phonepe_number,'PhonePe number copy ayyindi')}>Copy PhonePe</button>}
           {biz.gpay_number && <button style={{flex:1}} onClick={()=>copyText(biz.gpay_number,'GPay number copy ayyindi')}>Copy GPay</button>}
         </div>
         <small>Payment ayyaka kindha Record Payment lo amount enter cheyandi — pending clear ayithe service auto reactivate avuthundi.</small>
       </div>}
       <details style={{marginTop:10}}><summary><b>Reminder message chudandi</b></summary>
         <p style={{whiteSpace:'pre-wrap'}}>{decodeURIComponent(reminderLink(c).split('text=')[1]||'')}</p></details>
     </div>;})}
     {billClient && <div>
       <form className="card" onSubmit={recordPayment}><h3>Record payment — {billClient.shop_name}</h3>
         <label><b>Client select cheyandi:</b></label>
         <select value={billClient.id} onChange={e=>setBillClientId(Number(e.target.value))}>{clients.map(c=><option key={c.id} value={c.id}>{c.shop_name} — pending ₹{pendingFor(c)}</option>)}</select>
         <input required type="number" min="1" placeholder="Amount paid ₹" value={payForm.amount} onChange={e=>setPayForm({...payForm,amount:e.target.value})}/>
         <input type="date" value={payForm.date} onChange={e=>setPayForm({...payForm,date:e.target.value})}/>
         <select value={payForm.method} onChange={e=>setPayForm({...payForm,method:e.target.value})}><option>UPI</option><option>Cash</option><option>Bank Transfer</option></select>
         <input placeholder="Note (optional)" value={payForm.note} onChange={e=>setPayForm({...payForm,note:e.target.value})}/>
         <button className="btn">+ Record Payment</button>
       </form>
       <div className="card"><h3>Billing edit — {billClient.shop_name}</h3>
         <p>{PRICING[TYPE_GROUP[billClient.shop_type]||'A'].label}<br/>Setup ₹{pricingForType(billClient.shop_type).setup} · Starter ₹{pricingForType(billClient.shop_type).tiers.starter} · Growth ₹{pricingForType(billClient.shop_type).tiers.growth} · Pro ₹{pricingForType(billClient.shop_type).tiers.pro} /month (business type batti auto)</p>
         <label>Plan tier</label><select value={billClient.plan_tier||'starter'} onChange={e=>{const tier=e.target.value;updateClientFields(billClient,billingCalc(billClient,{plan_tier:tier,monthly_fee:tierFee(billClient.shop_type,tier)}));}}>
           <option value="starter">Starter — ₹{tierFee(billClient.shop_type,'starter')}/month</option>
           <option value="growth">Growth — ₹{tierFee(billClient.shop_type,'growth')}/month</option>
           <option value="pro">Pro — ₹{tierFee(billClient.shop_type,'pro')}/month</option></select>
         <p><small>{TIER_FEATURES[billClient.plan_tier||'starter'].join(' • ')}</small></p>
         <label>Plan duration</label><select value={billClient.plan_duration||'monthly'} onChange={e=>updateClientFields(billClient,billingCalc(billClient,{plan_duration:e.target.value}))}>
           <option value="monthly">Monthly — ₹{billClient.monthly_fee}/month</option>
           <option value="6months">6 Months — ₹{planTotalFor(billClient.monthly_fee,'6months')} (5 months pay, 1 month FREE)</option>
           <option value="1year">1 Year — ₹{planTotalFor(billClient.monthly_fee,'1year')} (10 months pay, 2 months FREE)</option></select>
         <p>💰 Amount due = setup ₹{billClient.setup_fee} + plan ₹{billClient.plan_total??planTotalFor(billClient.monthly_fee,billClient.plan_duration)} = <b>₹{billClient.amount_due}</b> · Renewal date: {billClient.renewal_date}</p>
         <label>Trial start</label><input type="date" value={billClient.trial_start} onChange={e=>updateClientField(billClient,'trial_start',e.target.value)}/>
         <label>Trial end</label><input type="date" value={billClient.trial_end} onChange={e=>updateClientField(billClient,'trial_end',e.target.value)}/>
         <label>Setup fee ₹</label><input type="number" value={billClient.setup_fee} onChange={e=>updateClientFields(billClient,billingCalc(billClient,{setup_fee:Number(e.target.value)||0}))}/>
         <label>Monthly fee ₹</label><input type="number" value={billClient.monthly_fee} onChange={e=>updateClientFields(billClient,billingCalc(billClient,{monthly_fee:Number(e.target.value)||0}))}/>
         <label>Amount due ₹</label><input type="number" value={billClient.amount_due} onChange={e=>updateClientField(billClient,'amount_due',Number(e.target.value)||0)}/>
         <label>Due date</label><input type="date" value={billClient.due_date} onChange={e=>updateClientFields(billClient,billingCalc(billClient,{due_date:e.target.value}))}/>
         <label>Renewal date (auto)</label><input type="date" value={billClient.renewal_date||''} onChange={e=>updateClientField(billClient,'renewal_date',e.target.value)}/>
         <label>Grace period days</label><input type="number" value={billClient.grace_days} onChange={e=>updateClientField(billClient,'grace_days',Number(e.target.value)||0)}/>
         <p>Payment pending ayithe reminder pampandi. Due date + grace period ayipothe service <b>AUTO STOP</b> avuthundi ({autoStopDate(billClient)}). Payment record chesi pending clear chesthe auto reactivate avuthundi.</p>
       </div>
       <div className="card"><h3>Payment history — {billClient.shop_name}</h3>
         {payments.filter(p=>p.client_id===billClient.id).map(p=><div className="row" key={p.id} style={{padding:'6px 0',borderBottom:'1px solid #eee'}}>
           <span>{p.date} · {p.method}{p.note?' · '+p.note:''}</span><span><b>₹{p.amount}</b> <button className="danger" onClick={()=>{if(window.confirm('Delete payment?'))setPayments(x=>x.filter(y=>y.id!==p.id));}}>🗑</button></span></div>)}
         {payments.filter(p=>p.client_id===billClient.id).length===0 && <p>Inka payment record ledu.</p>}
       </div>
     </div>}
   </div>}

   {tab==='Pricing' && <div>
     <div className="card"><h3>🎁 Free Trial — ₹0 (7 days)</h3><ul>{TRIAL_FEATURES.map(f=><li key={f}>✅ {f}</li>)}</ul><p>Trial tarvata plan select cheyali, lekapothe service stop.</p></div>
     {Object.entries(PRICING).map(([g,pr])=><div className="card" key={g}>
       <h3>{pr.label}</h3>
       <p>Setup (one time): <b>₹{pr.setup}</b> · 6 months = 5 months pay (1 FREE) · 1 year = 10 months pay (2 FREE)</p>
       {Object.entries(pr.tiers).map(([tier,fee])=><div key={tier} style={{borderTop:'1px solid #eee',padding:'10px 0'}}>
         <div className="row"><b>{TIER_LABEL[tier]}{tier==='growth'?' ⭐':tier==='pro'?' ⭐⭐':''}</b><span className="big" style={{fontSize:22}}>₹{fee}/month</span></div>
         <ul style={{margin:'6px 0',paddingLeft:20}}>{TIER_FEATURES[tier].map(f=><li key={f}>✅ {f}</li>)}</ul>
         <div className="row"><span>Monthly</span><span>₹{pr.setup} setup + ₹{fee} = <b>₹{pr.setup+fee}</b></span></div>
         <div className="row"><span>6 Months (1 month FREE, saving ₹{fee})</span><span>₹{pr.setup} + ₹{fee*5} = <b>₹{pr.setup+fee*5}</b></span></div>
         <div className="row"><span>1 Year (2 months FREE, saving ₹{fee*2})</span><span>₹{pr.setup} + ₹{fee*10} = <b>₹{pr.setup+fee*10}</b></span></div>
       </div>)}
     </div>)}
     <div className="card"><p><small>Note: Real WhatsApp API provider cost separate ga untundi, inka connect cheyaledu — ippudu demo simulation matrame. First paying client tarvata API connect chestham.</small></p><p>Example: RK Foods (Food) — setup ₹4,000 + ₹2,500/month. Monthly first payment ₹6,500, 6 months ₹16,500, 1 year ₹29,000. Jewellery shop — setup ₹5,000 + ₹3,500/month, 1 year ₹40,000.</p></div>
   </div>}

   {tab==='Settings' && <div className="card"><h3>Your business</h3>
     <input value={biz.business_name} onChange={e=>setBiz({...biz,business_name:e.target.value})} placeholder="Business name"/>
     <input value={biz.owner} onChange={e=>setBiz({...biz,owner:e.target.value})} placeholder="Your name"/>
     <input value={biz.city} onChange={e=>setBiz({...biz,city:e.target.value})} placeholder="City"/>
     <input value={biz.whatsapp_number} onChange={e=>setBiz({...biz,whatsapp_number:e.target.value})} placeholder="Your WhatsApp number"/>
     <h3>💳 Payment methods (client payment kosam)</h3>
     <p>Client Reports lo Pay Now + WhatsApp reminder lo ee details kanipistayi. UPI ID mee bank app lo chusi add cheyandi.</p>
     <label><b>UPI ID</b></label><input value={biz.upi_id||''} onChange={e=>setBiz({...biz,upi_id:e.target.value})} placeholder="UPI ID (ex: name@okhdfcbank)"/>
     <label><b>PhonePe number</b></label><input value={biz.phonepe_number||''} onChange={e=>setBiz({...biz,phonepe_number:e.target.value})} placeholder="PhonePe number"/>
     <label><b>Google Pay number</b></label><input value={biz.gpay_number||''} onChange={e=>setBiz({...biz,gpay_number:e.target.value})} placeholder="Google Pay number"/>
     <label><b>Paytm number (optional)</b></label><input value={biz.paytm_number||''} onChange={e=>setBiz({...biz,paytm_number:e.target.value})} placeholder="Paytm number"/>
     <label><b>Account holder name</b></label><input value={biz.account_holder||''} onChange={e=>setBiz({...biz,account_holder:e.target.value})} placeholder="Account holder name"/>
     <label><b>Payment QR code photo upload:</b></label>
     <input type="file" accept="image/*" onChange={e=>onItemImage(e,url=>setBiz(b=>({...b,qr_image:url})))}/>
     {biz.qr_image && <div style={{margin:'8px 0',textAlign:'center'}}><img src={biz.qr_image} alt="Payment QR" style={{width:180,height:180,objectFit:'contain',borderRadius:12,background:'#fff'}}/>
       <button type="button" className="ghost" onClick={()=>setBiz({...biz,qr_image:''})}>Remove QR</button></div>}
     <p>{syncStatus}</p><p>Supabase connect cheste clients/catalog/orders anni phones lo same ga kanipistayi. Connect cheyakapothe ee phone lone save avuthayi.</p>
     <p className="demo">DEMO SIMULATION — real WhatsApp API not connected yet. First paying client tarvata API connect cheyali.</p>
     <button className="ghost" onClick={restoreDemo}>Restore RK Foods demo data</button>
     <button className="danger" style={{width:'100%',marginTop:8}} onClick={clearAll}>Delete all data</button>
   </div>}
  </main></div>;
}
