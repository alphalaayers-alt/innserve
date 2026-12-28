import { useCustomers } from "./customerData";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { tableStatus } from "./floor";
import type { Props } from "./Modules";
import { useCatalog } from "./catalog";
import { defaultWaiters } from "./Directory";
import { money, orderTime, useSaved } from "./store";
import "./new-order.css";

const bill = (amount:number) => "₹"+amount.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});

export function NewOrder({user,floor,orders,nextId,saveTickets}:Props) {
  const router = useRouter();
  const requested = useSearchParams().get("table");
  const [menu] = useCatalog(user.email);
  const [category,setCategory] = useState("All");
  const [query,setQuery] = useState("");
  const [type,setType] = useState("Dine-in");
  const [roster] = useSaved(user.email,"Waiters",defaultWaiters);
  const waiters = roster.filter(row=>row[3]==="On duty").map(row=>row[0]);
  const tables = floor.tables.filter(t=>tableStatus(t,orders)==="Available");
  const [selectedTable,setTable] = useState(requested ?? "");
  const [selectedWaiter,setWaiter] = useState("");
  const table = tables.find(t=>t.name===selectedTable)?.name ?? "";
  const waiter = waiters.includes(selectedWaiter) ? selectedWaiter : "";
  const [page,setPage] = useState(0);
  const [note,setNote] = useState("");
  const [sending,setSending] = useState(false);
  const [qty,setQty] = useState<Record<string,number>>({});
  const available = menu.map(([name,group,price,status,kind,rate],i)=>({
    name,group,kind,rate:Number(rate),price:Number(price),status,code:String(i+1).padStart(3,"0")
  })).filter(item=>item.status==="Available");
  const categories = ["All",...new Set(available.map(item=>item.group))];
  const visible = available.filter(({name,group,code})=>
    (category==="All" || category===group) && [name,group,code].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const pageSize = 7;
  const pages = Math.ceil(visible.length/pageSize);
  const current = Math.min(page,Math.max(0,pages-1));
  const lines = available.filter(item=>qty[item.name]>0);
  const subtotal = lines.reduce((sum,item)=>sum+Math.round(item.price*100)*qty[item.name],0);
  const gst = Math.round(lines.reduce((sum,item)=>sum+Math.round(item.price*100)*qty[item.name]*item.rate/100,0));
  const total = (subtotal+gst)/100;
  const seated = type==="Dine-in" || type==="QR order";
  const [customers,saveCustomers]=useCustomers(user.email);
  const guest=seated&&table?customers.find(row=>row[8]===table):undefined;
  const canSend = lines.length>0 && !sending && (!seated || Boolean(table && waiter));
  function adjust(name:string,delta:number) {
    setQty(prev=>({...prev,[name]:Math.max(0,(prev[name]||0)+delta)}));
  }
  function quantityControl(name:string) {
    return <div className="entry-step">
      <button aria-label={"Remove "+name} onClick={()=>adjust(name,-1)}>−</button>
      {qty[name]}
      <button aria-label={"Increase "+name} onClick={()=>adjust(name,1)}>+</button>
    </div>;
  }
  function send() {
    if (!canSend) return;
    const items = lines.map(({name})=>qty[name]+" × "+name);
    if (note.trim()) items.push("Note: "+note.trim());
    if (saveTickets([{id:nextId,type,table:seated?table:"Guest",waiter:seated?waiter:"Counter",
      customer:guest?.[0],customerId:guest?.[7],visitDate:new Date().toLocaleDateString("sv-SE"),
      status:"Confirmed",sentAt:Date.now(),created:orderTime(),items,prices:lines.map(item=>item.price),tax:gst/100,amount:total}])) {
      if(guest)saveCustomers(customers.map(r=>r===guest?[...r.slice(0,8),"",...r.slice(9)]:r));
      setSending(true);
      router.replace("/dashboard/kitchen");
    }
  }
  return <>
    <div className="dash-title"><div><h1>New order</h1>
      <p>{type}{seated && table && " · "+table.replace(/^T(?=\d)/,"Table ")} · {user.role} order entry</p>
    </div></div>
    <div className="entry-grid">
      <div className="entry-menu">
        <div className="entry-tabs">{categories.map(c=>
          <button key={c} aria-pressed={category===c} onClick={()=>{setCategory(c);setPage(0)}}>{c}</button>)}</div>
        <section className="panel">
          <h2>Menu items</h2><p>Search or select a category to add dishes</p>
          <label className="entry-search">
            <svg aria-hidden viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
            <input type="search" aria-label="Search menu" placeholder="Search name, category or item code…" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/>
          </label>
          {visible.slice(current*pageSize,(current+1)*pageSize).map(({name,group,kind,price,code})=><div className="entry-dish" key={code}>
            <div><b>{name}</b><small>{group}{kind!=="Drink" && " · "+kind}</small></div>
            <b>{money(price)}</b>
            {qty[name]>0 ? quantityControl(name) :
              <button aria-label={"Add "+name} onClick={()=>adjust(name,1)}>+</button>}
          </div>)}
          {!visible.length && <p>No matching dishes.</p>}
          {pages>1 && <div className="entry-pages">
            <button disabled={!current} onClick={()=>setPage(current-1)}>Previous</button>
            <span>Page {current+1} of {pages}</span>
            <button disabled={current+1===pages} onClick={()=>setPage(current+1)}>Next</button>
          </div>}
        </section>
      </div>
      <section className="entry-cart" aria-label="Current order">
        <div className="entry-head">
          <div className="entry-type">
            <select aria-label="Order type" value={type} onChange={e=>setType(e.target.value)}>
              {["Dine-in","Walk-in","QR order","Takeaway","Delivery"].map(t=><option key={t}>{t}</option>)}
            </select>
          </div>
          {guest&&<div>Customer · {guest[0]}</div>}
          <small>CURRENT ORDER</small>{lines.length>0 && <strong>#{nextId}</strong>}
          {seated && <div className="entry-assignment">
            <label><span><svg aria-hidden viewBox="0 0 24 24"><rect x="5" y="6" width="14" height="12" rx="3"/><path d="M9 3h6M9 21h6M2 10v4m20-4v4"/></svg>Available table</span>
              <select value={table} onChange={e=>setTable(e.target.value)}>
                <option value="">{tables.length?"Select table":"No tables available"}</option>
                {tables.map(t=><option key={t.name} value={t.name}>{t.name} · {t.seats} seats</option>)}
              </select>
            </label>
            <label><span><svg aria-hidden viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/></svg>Waiter</span>
              <select value={waiter} onChange={e=>setWaiter(e.target.value)}>
                <option value="">{waiters.length?"Select waiter":"No waiters on duty"}</option>
                {waiters.map(name=><option key={name}>{name}</option>)}
              </select>
            </label>
          </div>}
        </div>
        <div className="entry-lines">
          {lines.map(({name,price})=><div className="entry-line" key={name}>
            <div><b>{name}</b><small>{qty[name]} × {money(price)}</small></div>
            <div><b>{money(qty[name]*price)}</b>
              {quantityControl(name)}
            </div>
          </div>)}
          {!lines.length && <div className="entry-line">Select dishes to start your order.</div>}
        </div>
        <details><summary>Add order note</summary>
          <textarea aria-label="Order note" value={note} onChange={e=>setNote(e.target.value)} placeholder="Instructions for the kitchen"/>
        </details>
        <div className="entry-costs">
          <div>Subtotal <b>{bill(subtotal/100)}</b></div>
          <div>Discount <b>₹0.00</b></div>
          <div>GST{lines.length>0 && lines.every(item=>item.rate===lines[0].rate) && " ("+lines[0].rate+"%)"} <b>{bill(gst/100)}</b></div>
        </div>
        <small>TOTAL BILL</small><strong aria-live="polite">{bill(total)}</strong>
        <button className="primary" disabled={!canSend} onClick={send}>Send to kitchen
          <svg aria-hidden viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
        </button>
      </section>
    </div>
  </>;
}
