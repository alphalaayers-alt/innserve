import Link from "next/link";
import { useRef, useState } from "react";
import { closed, useSaved, type Order } from "./store";
import { route } from "./routes";
import "./orders.css";
import "./notifications.css";

const icons={
  New:"M4 6h16v15H4zM8 10a4 4 0 0 0 8 0M6 6l2-3h8l2 3",
  Ready:"M3 9h13v7q0 5-5 5H8q-5 0-5-5zM16 10h2a3 3 0 0 1 0 6h-2M6 3v3m4-3v3m4-3v3",
  Stock:"M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 4l9 5",
  Billing:"M2 5h20v14H2zM2 10h20",
  Review:"M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 6M18 15q4 1 4 6",
  Delayed:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2"
};
const tones={New:"Confirmed",Ready:"Ready",Stock:"Pending",Billing:"Pending",Review:"Confirmed",Delayed:"Cancelled"};
type Notice={
  title:string; info:string; group:string; badge:keyof typeof icons; time:string;
  message:string; field:string; value:string; action:string; target:string; sampleId?:number;
};
const samples:Notice[]=[
  {title:"Order #1045 placed",info:"QR order · Table 12 · 2 minutes ago",group:"Orders",badge:"New",time:"QR Order · 16:46",
    message:"Table 12 has placed an order for 3 items. Confirm and route it to the kitchen.",field:"Assigned waiter",value:"Meera Das",action:"Open order",target:"Orders",sampleId:1045},
  {title:"Kitchen order ready",info:"Order #1041 · Table 12 · 4 minutes ago",group:"Kitchen",badge:"Ready",time:"Kitchen · 16:44",
    message:"Order #1041 is ready for pickup. Serve the items at Table 12.",field:"Assigned waiter",value:"Meera Das",action:"Open kitchen",target:"Kitchen"},
  {title:"Low stock: Paneer",info:"2.5 kg remaining · 6 minutes ago",group:"Inventory",badge:"Stock",time:"Inventory · 16:42",
    message:"Paneer is below its minimum stock level. Review the stock before placing a purchase order.",field:"Minimum stock",value:"5 kg",action:"Open inventory",target:"Inventory"},
  {title:"Billing request",info:"Table 06 · 8 minutes ago",group:"Orders",badge:"Billing",time:"Billing · 16:40",
    message:"Table 06 has requested the bill. Review the invoice before collecting payment.",field:"Invoice",value:"INV-1042",action:"Open billing",target:"Billing"},
  {title:"Staff leave request",info:"Helper 01 · Today",group:"Staff",badge:"Review",time:"Staff · Today",
    message:"Helper 01 has requested leave. Check shift coverage before reviewing the request.",field:"Employee",value:"Helper 01",action:"Open attendance",target:"Attendance"},
  {title:"Delayed kitchen ticket",info:"Order #1043 · 28 minutes",group:"Kitchen",badge:"Delayed",time:"Kitchen · 16:20",
    message:"Order #1043 has been waiting for 28 minutes. Check the ticket with the kitchen team.",field:"Elapsed time",value:"28 minutes",action:"Open kitchen",target:"Kitchen",sampleId:1043}
];

export function useInbox(email:string,orders:Order[],added:Order[]){
  const [requests]=useSaved<string[]>(email,"requests",[]);
  const [seen,save]=useSaved<string[]>(email,"read",[]);
  const notices:Notice[]=[
    ...requests.map((title):Notice=>({title,info:"Table 06 · Guest request",group:"Staff",badge:"Review",time:"Service request",
      message:title,field:"Table",value:"T06",action:"Open waiters",target:"Waiters"})),
    ...orders.filter(o=>!closed(o)&&added.some(a=>a.id===o.id)).map((o):Notice=>({
      title:"Order #"+o.id+" · "+o.status,info:o.type+" · "+o.table,group:o.status==="Ready"?"Kitchen":"Orders",
      badge:o.status==="Ready"?"Ready":"New",time:[o.type,o.created].filter(Boolean).join(" · "),
      message:o.items?.join(", ")||o.status,field:"Assigned waiter",value:o.waiter||"Unassigned",action:"Open order",target:"Orders?order="+o.id
    })),
    ...samples.filter(n=>!added.some(o=>o.id===n.sampleId))
  ];
  const unread=notices.filter(n=>!seen.includes(n.title)).length;
  function mark(items:Notice[]){save([...new Set([...seen,...items.map(n=>n.title)])])}
  return {notices,seen,unread,mark};
}

export function Notifications({notices,seen,unread,mark}:ReturnType<typeof useInbox>){
  const [filter,setFilter]=useState("All");
  const [selected,select]=useState("");
  const preview=useRef<HTMLDialogElement>(null);
  const visible=notices.filter(n=>filter==="All"||(filter==="Unread"?!seen.includes(n.title):n.group===filter));
  const current=visible.find(n=>n.title===selected)??visible[0];
  const check=<svg aria-hidden viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg>;
  const arrow=<svg aria-hidden viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>;
  return <div className="orders-view inbox">
    <div className="dash-title"><div><h1>Notifications</h1><p>Operational updates for orders, kitchen, billing, stock, leave and service requests.</p></div></div>
    <div className="order-filters">
      {["All","Unread","Orders","Kitchen","Inventory","Staff"].map(label=><button key={label} aria-pressed={filter===label} onClick={()=>{setFilter(label);select("")}}>{label}{label==="Unread"?" · "+unread:""}</button>)}
      <button className="inbox-action" disabled={!unread} onClick={()=>mark(notices)}>Mark all read{check}</button>
    </div>
    <div className="inbox-columns">
      <section className="panel register"><h2>Today</h2><p aria-live="polite">{unread} unread {unread===1?"update":"updates"}</p>
        {visible.map(n=><button key={n.title} className="notice" aria-pressed={current===n} onClick={()=>{select(n.title);if(matchMedia("(max-width: 900px)").matches)document.getElementById("notice-detail")?.scrollIntoView({block:"center"})}}>
          <span className="notice-icon"><svg aria-hidden viewBox="0 0 24 24"><path d={icons[n.badge]}/></svg></span>
          <span><b>{n.title}</b><small>{n.info}</small></span>
          <span className={"pill "+tones[n.badge]}>{seen.includes(n.title)?"Read":n.badge}</span>
        </button>)}
        {!current&&<p className="empty">No unread notifications</p>}
      </section>
      {current&&<section className="panel register" id="notice-detail" aria-live="polite">
        <h2>{current.title}</h2><p>{current.time}</p>
        <span className={"pill "+tones[current.badge]}>{current.badge==="New"?"New order":current.badge}</span>
        <div className="notice-message">{current.message}</div>
        <div className="notice-field">{current.field}<div>{current.value}</div></div>
        {current.sampleId===1045?<button className="primary" onClick={()=>{mark([current]);preview.current?.showModal()}}>Open order{arrow}</button>:
          <Link className="primary" href={route(current.target)} onClick={()=>mark([current])}>{current.action}{arrow}</Link>}
        <button className="inbox-action" disabled={seen.includes(current.title)} onClick={()=>mark([current])}>{seen.includes(current.title)?"Read":"Mark read"}{check}</button>
      </section>}
    </div>
    <dialog ref={preview} aria-labelledby="preview-title">
      <div className="dialog-title"><h2 id="preview-title">Order #1045 · Demo</h2><button aria-label="Close" onClick={()=>preview.current?.close()}>×</button></div>
      <p>QR order · Table 12 · 16:46</p><div className="notice-message">3 items · Assigned to Meera Das</div>
      <Link className="primary" href={route("Orders")}>Open order register{arrow}</Link>
    </dialog>
  </div>
}
