"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { currentProfile, demo } from "@/lib/demoAuth";
import { money, useSaved, type Order } from "@/app/dashboard/store";
import "./service.css";

type View = "home" | "order" | "menu" | "cart" | "tracking";
const dishes = [
  {name:"Idli sambar",info:"Steamed rice cakes, chutney",price:75,image:"idli",group:"Breakfast"},
  {name:"Medu vada",info:"Crisp lentil fritters",price:85,image:"vada",group:"Breakfast"},
  {name:"Poha",info:"Lemon, peanuts and herbs",price:70,image:"poha",group:"Breakfast"},
  {name:"Apple juice",info:"Freshly pressed",price:199,image:"",group:"Drinks"},
  {name:"Cappuccino",info:"Espresso and steamed milk",price:179,image:"",group:"Drinks"},
  {name:"Gulab jamun",info:"Two pieces in cardamom syrup",price:90,image:"",group:"Desserts"},
];
const sample = {id:1042,table:"T06",type:"Dine-in",amount:846.30,status:"Preparing",items:["2 × Apple juice","1 × Cappuccino","1 × Banana shake"]};
const clock = () => new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});

export default function ServiceScreen({view}:{view:View}) {
  const [email,setEmail]=useState("");
  useEffect(()=>{
    const refresh=()=>setEmail(currentProfile()?.email ?? demo.email);
    refresh();
    window.addEventListener("storage",refresh);
    return ()=>window.removeEventListener("storage",refresh);
  },[]);
  return email ? <Service key={email+view} email={email} view={view}/> : null;
}

function Service({email,view}:{email:string;view:View}) {
  const router=useRouter();
  const requested=new URLSearchParams(window.location.search).get("table")??"";
  const table=/^T\d{2,5}$/.test(requested)?requested:"T06";
  const tableLabel="Table "+table.slice(1);
  const suffix=table==="T06"?"":"?table="+table;
  const scope=table==="T06"?email:email+"."+table;
  const waiter=view==="home"||view==="order";
  const [cart,saveCart]=useSaved<Record<string,number>>(scope,"cart",table==="T06"?{"Idli sambar":1,"Medu vada":1}:{});
  const [orders,saveOrders]=useSaved<Order[]>(email,"orders",[]);
  const [orderId,setId]=useSaved(scope,"lastGuest",0);
  const [status,saveStatus]=useSaved<Record<number,string>>(email,"status",{});
  const [requests,saveRequests]=useSaved<string[]>(email,"requests",[]);
  const [profile]=useSaved<Record<string,string>>(email,"profile",{});
  const [note,setNote]=useSaved(scope,"instructions","");
  const [category,setCategory]=useState("All");
  const [query,setQuery]=useState("");
  const [tab,setTab]=useState(()=>new URLSearchParams(window.location.search).get("tab")||"Home");
  const [tableInfo,setTable]=useState("");
  const [orderTime,setTime]=useSaved(scope,"orderTime","");
  const guest=orders.find(o=>o.id===orderId);
  const requestKey=(action:string)=>table==="T06"?action:table+" · "+action;
  const order=guest??sample;
  const state=status[order.id]??order.status;
  const served=state==="Served"||state==="Paid";
  const outlet=profile["Restaurant name"]||currentProfile()?.restaurant||"Little Amsterdam";
  const items=dishes.filter(d=>cart[d.name]>0);
  const count=items.reduce((sum,d)=>sum+cart[d.name],0);
  const subtotal=items.reduce((sum,d)=>sum+cart[d.name]*d.price,0);
  const tax=subtotal*.05;
  const change=(name:string,by:number)=>saveCart({...cart,[name]:Math.max(0,(cart[name]||0)+by)});
  function place() {
    const id=Math.max(1042,...orders.map(o=>o.id))+1;
    const lines=items.map(d=>cart[d.name]+" × "+d.name);
    if(note.trim()) lines.push("Note: "+note.trim());
    if(!saveOrders([{id,table,type:"QR order",amount:Number((subtotal+tax).toFixed(2)),status:"Preparing",items:lines,prices:items.map(d=>d.price),tax,created:clock()},...orders])) return;
    setId(id);setTime(clock());saveCart({});setNote("");saveRequests([]);
    router.push("/customer/tracking"+suffix);
  }
  const titles={home:"Good afternoon, Ankit",order:"Order #"+order.id,menu:"Discover our menu",cart:"Your cart",tracking:"Order received!"};
  const subtitles={
    home:new Date().toLocaleDateString("en-GB",{weekday:"long",month:"long",day:"numeric"}),
    order:"Table 06 · 2 guests",menu:outlet+" · "+tableLabel,cart:tableLabel+" · Review and confirm order",tracking:"Order #"+order.id+" · "+tableLabel
  };
  const sales=[["Today’s sales","₹14,520","31 orders"],["My tables","6","2 billing requests"]];
  const stages=["Order received","Confirmed by waiter","Preparing in kitchen","Ready to serve","Served"];
  const step=served?4:state==="Ready"?3:2;
  return <div className="service"><div className="phone">
    <header><Link href={waiter?"/waiter":"/customer/menu"+suffix}><Image src="/brand/logo.png" width={145} height={33} alt="InnServe" unoptimized/></Link>
      <span>{waiter?"Waiter":"Guest"}</span>
    </header>
    <main>
      <h1>{titles[view]}</h1><p>{subtitles[view]}</p>
      {view==="menu" && <>
        <section className="black promo"><small>FRESHLY PREPARED</small><h2>Good food, good mood.</h2><p>Add your favourites to the cart.</p></section>
        <input type="search" placeholder="Search the menu" aria-label="Search the menu" value={query} onChange={e=>setQuery(e.target.value)}/>
        <div className="categories">{["All","Breakfast","Drinks","Desserts"].map(group=>
          <button aria-pressed={category===group} key={group} onClick={()=>setCategory(group)}>{group}</button>)}</div>
        <div className="dish-list" key={category+query} aria-label="Menu items" role="region" tabIndex={0}>
        {dishes.filter(d=>(category==="All"||category===d.group)&&d.name.toLowerCase().includes(query.trim().toLowerCase())).map(d=>
          <article className="food" key={d.name}>
            {d.image&&<Image src={"/brand/"+d.image+".jpeg"} width={98} height={81} alt="" unoptimized/>}
            <div><b>{d.name}</b><p>{d.info}</p><strong>{money(d.price)}</strong></div>
            <button aria-label={"Add "+d.name} onClick={()=>change(d.name,1)}>+</button>
          </article>)}
        {!dishes.some(d=>(category==="All"||category===d.group)&&d.name.toLowerCase().includes(query.trim().toLowerCase()))&&<p>No matching dishes</p>}
        </div>
        <Link className="cta dock" href={"/customer/cart"+suffix}>View cart · {count} items · {money(subtotal)}<span>→</span></Link>
        {guest&&<Link className="back" href={"/customer/tracking"+suffix}>Track order #{guest.id}</Link>}
      </>}
      {view==="cart" && <>
        {items.map(d=><article className="line" key={d.name}>
          <div><b>{d.name}</b><p>{cart[d.name]} × {money(d.price)}</p></div>
          <div><b>{money(cart[d.name]*d.price)}</b><div className="counter">
            <button aria-label={"Remove "+d.name} onClick={()=>change(d.name,-1)}>−</button>{cart[d.name]}
            <button aria-label={"Add "+d.name} onClick={()=>change(d.name,1)}>+</button></div></div>
        </article>)}
        {!count&&<p>Your cart is empty.</p>}
        <section><label>Special instructions<input placeholder="No extra chilli, please." value={note} onChange={e=>setNote(e.target.value)}/></label></section>
        <section className="bill"><h2>Bill summary</h2><div>Subtotal<b>₹{subtotal.toFixed(2)}</b></div>
          <div>GST (5%)<b>₹{tax.toFixed(2)}</b></div><div>Total<b>₹{(subtotal+tax).toFixed(2)}</b></div></section>
        <button className="cta" disabled={!count} onClick={place}>Place order <span>→</span></button>
        <Link className="back" href={"/customer/menu"+suffix}>Back to menu</Link>
      </>}
      {view==="tracking" && <>
        <section className="black confirm"><h2>✓ &nbsp; {served?"Your order was served":"Your order is confirmed"}</h2><p>We’ll keep you updated.</p>
          <div>Estimated preparation<b>{step>2?state:"15–20 min"}</b></div></section>
        <section className="timeline"><h2>Live order tracking</h2>
          {stages.map((label,i)=><div key={label} className={i<=step?"done":""}>{label}<span>{i===0?orderTime||"Received":i>step?"Pending":i===step&&step===2?"In progress":"Complete"}</span></div>)}
        </section>
        {["Call waiter","Request bill"].map((action,i)=><button className={i?"cta":"cta secondary"} key={action} disabled={requests.includes(requestKey(action))}
          onClick={()=>saveRequests([...requests,requestKey(action)])}>{requests.includes(action)?(i?"Bill requested":"Waiter called"):action}<span>→</span></button>)}
        <Link href={"/customer/menu"+suffix} className="back">Return to menu</Link>
      </>}
      {view==="home" && <>
        {tab==="Home"&&<div className="sales">{sales.map(([title,value,detail],i)=>
          <section key={title} className={i?"":"black"}><p>{title}</p><strong>{value}</strong><small>{detail}</small></section>)}</div>}
        {tab==="Profile"?<section><h2>Ankit · Waiter</h2><p>{outlet}</p><Link className="cta" href="/dashboard">Dashboard →</Link></section>:<>
          {tab!=="Orders"&&<>
            <h2>My tables</h2><p>Assigned to you</p>
            <div className="tables">{["Available","Occupied","Ready","Kitchen","Available",served?"Served":guest?state:"Billing"].map((label,i)=>
              <button key={i} onClick={()=>i===5?router.push("/waiter/order"):setTable("T0"+(i+1)+" · "+label)}>
                T0{i+1}<small className={label==="Available"?"green":["Billing","Occupied"].includes(label)?"amber":"blue"}>{label}</small>
              </button>)}</div>
            {tableInfo&&<p>{tableInfo}</p>}
          </>}
          <h2>Service requests</h2>
          <Link href="/waiter/order" className="line">
            <div><b>Table 06 · {requests.includes("Request bill")||!guest?"Bill requested":state}</b><p>Order #{order.id} · 2 guests</p></div>
            <div><b>{money(order.amount)}</b><small className="amber">{served?"Served":guest?state:"Billing"}</small></div>
          </Link>
          {requests.map(action=><button className="cta secondary" key={action} onClick={()=>saveRequests(requests.filter(r=>r!==action))}>T06 · {action}<span>Done</span></button>)}
        </>}
      </>}
      {view==="order"&&<>
        <div className="tags"><small className="blue">{served?"Served":"Kitchen"}</small><small className="green">{order.type}</small></div>
        <h2>Order items</h2>
        {order.items?.map((item,i)=><article key={i} className="line">
          <div><b>{guest?item:["Apple juice","Cappuccino","Banana shake"][i]}</b>
            <p>{guest?"Guest order":["2 × ₹199","1 × ₹179","1 × ₹229"][i]}</p></div>
          <div>{!guest&&<b>{["₹398","₹179","₹229"][i]}</b>}<small className={served?"green":"amber"}>{!guest&&i===1&&!served?"Ready":state}</small></div>
        </article>)}
        <section className="black total"><small>TOTAL BILL</small><div><strong>₹{order.amount.toFixed(2)}</strong>GST included</div></section>
        <button className="cta" disabled={served} onClick={()=>saveStatus({...status,[order.id]:"Served"})}>{served?"Served":"Confirm served"}<span>→</span></button>
      </>}
    </main>
    {waiter&&<nav>{["Home","Tables","Orders","Profile"].map((name,i)=>
      <button key={name} aria-pressed={view==="home"?tab===name:i===2} onClick={()=>{
        if(view==="order") router.push("/waiter?tab="+name);
        else { setTab(name);setTable(""); }
      }}><svg viewBox="0 0 24 24" aria-hidden><path d={["M3 10l9-8 9 8v11h-7v-7h-4v7H3z","M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z","M5 3h14v18H5zM8 8h8M8 13h8","M4 21a8 8 0 0 1 16 0M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8"][i]}/></svg>{name}</button>)}</nav>}
  </div></div>;
}
