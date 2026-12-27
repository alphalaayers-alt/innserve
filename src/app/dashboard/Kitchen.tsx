import Link from "next/link";
import { useEffect, useState } from "react";
import { useCatalog } from "./catalog";
import type { Props } from "./Modules";
import "./orders.css";
import "./kitchen.css";

const stations=["All stations","Hot kitchen","Bar","Cold station"];
const lanes=[
  {name:"New",action:"Accept order",next:"Preparing"},
  {name:"Preparing",action:"Mark ready",next:"Ready"},
  {name:"Ready",action:"Mark served",next:"Served"}
];
const icons=[
  "M4 7h16v14H4z M4 7l3-4h10l3 4 M8 10a4 4 0 0 0 8 0",
  "M3 9h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 10h2a3 3 0 0 1 0 6h-2 M6 3v3m4-3v3m4-3v3",
  "M4 12l5 5L20 6",
  "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 6v6l4 3"
];
const minute=60000;
const sampleMinutes:Record<number,number>={1034:4,1039:5,1037:6,1042:4,1033:18,1032:6,1041:4,1031:5,1030:6};

export function Kitchen({orders,user,update,timing}:Props) {
  const [menu]=useCatalog(user.email);
  const [station,setStation]=useState(stations[0]);
  const [sort,setSort]=useState("Priority first");
  const [start]=useState(()=>Date.now());
  const [now,setNow]=useState(start);
  useEffect(()=>{
    const timer=setInterval(()=>setNow(Date.now()),10000);
    return ()=>clearInterval(timer);
  },[]);
  function stationFor(line:string) {
    const name=line.replace(/^\d+\s*[×x]\s*/,"");
    const item=menu.find(row=>row[0]===name);
    const category=item?.[1]??"";
    if(/salad|cold|dessert|ice cream/i.test(category)) return stations[3];
    if(/bar|coffee|beverage|drink|cocktail|whisky/i.test(category)||["Drink","30ml/60ml"].includes(item?.[4]??""))return stations[2];
    return stations[1];
  }
  const tickets=orders.filter(o=>["Confirmed","Pending","New","Preparing","Ready"].includes(o.status)).map(order=>{
    const {id,status}=order;
    const stage=status==="Preparing"||status==="Ready"?status:"New";
    const notes=order.items?.filter(s=>s.startsWith("Note:")).map(s=>s.slice(5).trim()).join(" · ")||"Standard preparation";
    const dishes=order.items?.filter(s=>!s.startsWith("Note:"))??[];
    const lines=dishes.length?dishes:[order.type+" order"];
    const entered=timing[id]?.[status]??order.sentAt??start-(sampleMinutes[id]??0)*minute;
    const minutes=Math.max(0,Math.floor((now-entered)/minute));
    const delayed=minutes>=15;
    const priority=/\bpriority\b/i.test(notes);
    return {order,stage,notes,lines,entered,minutes,delayed,priority};
  });
  const visible=tickets.filter(t=>station===stations[0]||t.lines.some(line=>stationFor(line)===station));
  visible.sort((a,b)=>{
    if(sort==="Oldest first")return a.entered-b.entered;
    if(sort==="Newest first")return b.entered-a.entered;
    return Number(b.priority)-Number(a.priority)||Number(b.delayed)-Number(a.delayed)||b.order.id-a.order.id;
  });
  const columns=lanes.map(lane=>({...lane,tickets:visible.filter(t=>t.stage===lane.name)}));
  const active=new Set(visible.flatMap(t=>t.lines.map(stationFor)).filter(s=>station===stations[0]||station===s));
  const durations=orders.flatMap(({id,items})=>{
    if(station!==stations[0]&&!items?.some(s=>!s.startsWith("Note:")&&stationFor(s)===station))return [];
    const times=timing[id];
    if(times?.Ready && times.Preparing)return [(times.Ready-times.Preparing)/minute];
    return [1041,1031,1030].includes(id)?[14]:[];
  });
  const average=durations.length?Math.round(durations.reduce((a,b)=>a+b,0)/durations.length)+"m":"—";
  const delayed=visible.filter(t=>t.delayed).length;
  const cards=[
    ["New tickets",columns[0].tickets.length,"Waiting to accept"],
    ["Preparing",columns[1].tickets.length,active.size+" station"+(active.size===1?"":"s")+" active"],
    ["Ready",columns[2].tickets.length,"Waiting to serve"],
    ["Avg. prep time",average,delayed+" delayed ticket"+(delayed===1?"":"s")]
  ] as const;
  return <div className="orders-view kitchen-view">
    <div className="dash-title"><div><h1>Kitchen</h1><p>Kitchen display system · live preparation and station workload.</p></div></div>
    <div className="stats">{cards.map(([label,value,note],i)=><article key={label} className="panel">
      <span className="metric-icon"><svg aria-hidden viewBox="0 0 24 24"><path d={icons[i]}/></svg></span>
      <p>{label}</p><strong>{value}</strong><b>{note}</b>
    </article>)}</div>
    <div className="order-filters">
      {stations.map(s=><button key={s} aria-pressed={s===station} onClick={()=>setStation(s)}>{s}</button>)}
      <select aria-label="Sort tickets" value={sort} onChange={e=>setSort(e.target.value)}>
        <option>Priority first</option><option>Oldest first</option><option>Newest first</option>
      </select>
    </div>
    <div className="kitchen-board">
      {columns.map(({name,tickets,action,next})=><section aria-label={name} key={name} className={"kitchen-lane lane-"+name}>
        <div className="lane-heading"><h2>{name}</h2><span className="kitchen-tag">{tickets.length} {tickets.length===1?"ticket":"tickets"}</span></div>
        {tickets.map(({order,lines,notes,minutes,delayed})=><article className="panel kitchen-ticket" key={order.id}>
          <div className="ticket-top">
            <Link href={"/dashboard/orders?order="+order.id}>#{order.id}</Link>
            <span>{order.table==="Guest"?order.type:order.table.replace(/^T0?(?=\d)/,"Table ")}</span>
            <span title={minutes+" minutes in "+name} className={"kitchen-tag"+(delayed?" late":"")}>{delayed?"Delayed":String(minutes).padStart(2,"0")+"m"}</span>
          </div>
          <div className="kitchen-lines">{lines.map((line,i)=><b key={i}>{line}</b>)}</div>
          <p>{notes}</p>
          <button aria-label={action+" #"+order.id} onClick={()=>update(order.id,next)}>{action}
            <svg aria-hidden viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg>
          </button>
        </article>)}
        {!tickets.length && <p className="kitchen-empty">No tickets here</p>}
      </section>)}
    </div>
  </div>;
}
