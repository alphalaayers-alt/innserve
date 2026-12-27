import { RowActions } from "./RowActions";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Props } from "./Modules";
import { OrderDetail } from "./OrderDetail";
import { closed, type Order } from "./store";
import "./orders.css";

const channels = ["All orders","Dine-in","Walk-in","QR order","Takeaway","Delivery"];
const columns = ["Order","Channel","Table / Guest","Waiter","Placed at","Total","Status","Actions"];
const icons = [
  "M4 7h16v14H4z M4 7l3-4h10l3 4 M8 10a4 4 0 0 0 8 0",
  "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 6v6l4 3",
  "M4 12l5 5L20 6",
  "M2 12h5l3-8 4 16 3-8h5",
];
const detailURL = (id:number)=>"/dashboard/orders?order="+id;
const billingURL = (id:number)=>"/dashboard/billing?order="+id;

function cells(o:Order) {
  return ["#"+o.id, o.type, o.table==="Guest"?o.customer||"Guest":o.table.replace(/^T/,"Table "),
    o.waiter||"Ankit Roy", o.created||"—",
    "₹"+o.amount.toLocaleString("en-IN",{minimumFractionDigits:Number.isInteger(o.amount)?0:2}), o.status];
}

function exportOrders(orders:Order[]) {
  const csv = [columns.slice(0,-1),...orders.map(cells)].map(row=>row.map(value=>{
    const safe=/^[=+@\-\t\r]/.test(value)?"'"+value:value;
    return '"'+safe.replaceAll('"','""')+'"';
  }).join(",")).join("\r\n");
  const link=document.createElement("a");
  link.download="innserve-orders.csv";
  link.href="data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+csv);
  link.click();
}

export function Orders(props:Props) {
  const id=useSearchParams().get("order");
  return id && props.orders.some(o=>o.id===Number(id))
    ? <OrderDetail {...props}/> : <OrderList {...props}/>;
}

function OrderList({orders,newOrder,update}:Props) {
  const router=useRouter();
  const [channel,setChannel]=useState(channels[0]);
  const [status,setStatus]=useState("");
  const [page,setPage]=useState(1);
  const matching=orders.filter(o=>(channel===channels[0]||channel===o.type)&&(!status||o.status===status));
  const pages=Math.max(1,Math.ceil(matching.length/8));
  const current=Math.min(page,pages);
  const visible=matching.slice((current-1)*8,current*8);
  const count=(state:string)=>orders.filter(o=>o.status===state).length;
  // Illustrative shift totals also include tickets outside the sample register.
  const cards=[
    ["Active orders",18+orders.filter(o=>!closed(o)).length,(5+count("Preparing"))+" preparing"],
    ["Pending confirmation",5+count("Pending"),"New / QR orders"],
    ["Ready to serve",5+count("Ready"),"3 kitchen stations"],
    ["Completed today",96+count("Paid")+count("Completed"),(3+count("Cancelled"))+" cancelled"],
  ];
  return <div className="orders-view">
    <div className="dash-title">
      <div><h1>Orders</h1><p>Track every order from creation to payment, across every service channel.</p></div>
      <button className="primary" onClick={()=>newOrder()}>New order<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    </div>
    <div className="stats">
      {cards.map(([label,value,note],i)=><article key={label} className="panel">
        <span className="metric-icon"><svg aria-hidden viewBox="0 0 24 24"><path d={icons[i]}/></svg></span>
        <p>{label}</p><strong>{value}</strong><b>{note}</b>
      </article>)}
    </div>
    <div className="order-filters">
      {channels.map(name=><button key={name} aria-pressed={channel===name} onClick={()=>{setChannel(name);setPage(1)}}>{name}</button>)}
      <select aria-label="Filter by status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}>
        <option value="">Filter</option>
        {[...new Set(orders.map(o=>o.status))].map(state=><option key={state}>{state}</option>)}
      </select>
    </div>
    <section className="panel register">
      <div className="register-title"><h2>Orders · Today</h2>
        <button disabled={!matching.length} onClick={()=>exportOrders(matching)}>Export</button>
      </div>
      <div className="order-scroll">
        <table>
          <thead><tr>{columns.map(column=><th key={column}>{column}</th>)}</tr></thead>
          <tbody>{visible.map(o=>{
            const values=cells(o);
            return <tr key={o.id} onClick={()=>router.push(detailURL(o.id))}>
              <td><Link href={detailURL(o.id)} onClick={e=>e.stopPropagation()}>{values[0]}</Link></td>
              {values.slice(1,6).map((value,i)=><td key={i}>{value}</td>)}
              <td><span className={"pill "+o.status}>{o.status}</span></td>
              <td><OrderActions order={o} update={update}/></td>
            </tr>;
          })}</tbody>
        </table>
        {!matching.length&&<p className="no-orders">No orders match these filters.</p>}
      </div>
      <footer><span>Showing {visible.length} records · Page {current}</span>
        {pages>1&&<div><button disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button>
          <button disabled={current===pages} onClick={()=>setPage(current+1)}>Next</button></div>}
      </footer>
    </section>
  </div>;
}

const transitions: Record<string,[string,string]> = {
  Pending: ["Confirm order","Confirmed"],
  Confirmed: ["Send to kitchen","Preparing"],
  Preparing: ["Mark ready","Ready"],
  Ready: ["Mark served","Served"],
};

function OrderActions({order,update}:{order:Order;update:Props["update"]}) {
  const next=transitions[order.status];
  return <RowActions label={"Actions for order "+order.id}>
      <Link href={detailURL(order.id)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5z M9 8h6M9 12h6M9 16h4"/></svg>
        Order detail
      </Link>
      {next&&<button onClick={()=>{
        update(order.id,next[1]);
      }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>
        {next[0]}
      </button>}
      {!["Completed","Cancelled"].includes(order.status)&&<Link href={billingURL(order.id)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3z M3 10h18M6 15h5"/></svg>
        {order.status==="Served"?"Take payment":"Go to billing"}
      </Link>}
  </RowActions>;
}

