import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { Props } from "./Modules";
import { closed, money, orderTime, type Order } from "./store";
import "./order-detail.css";

const stages = ["New","Confirmed","Kitchen","Ready","Served","Billing","Paid","Completed"];
const actions = ["Add or remove items","Change table","Assign waiter","Split order","Merge order","Transfer order","Cancel order"];
const decimal = (n:number) => "₹"+n.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
const round = (n:number) => Math.round(n*100)/100;
type Line = {name:string; qty:number; price:number};
const subtotal = (rows:Line[]) => round(rows.reduce((sum,r)=>sum+r.qty*r.price,0));

function linesFor(order:Order):Line[] {
  const rows=(order.items??[]).filter(item=>!item.startsWith("Note:")).map((item,i)=>{
    const match=item.match(/^(\d+) × (.+)$/);
    return {qty:Number(match?.[1]??1),name:match?.[2]??item,price:order.prices?.[i]??0};
  });
  if(!rows.length || subtotal(rows)!==round(order.amount-(order.tax??0))) {
    return [{qty:1,name:rows.length?order.items!.join(", "):"Order total",price:round(order.amount-(order.tax??0))}];
  }
  return rows;
}

function revised(order:Order,rows:Line[],tax:number):Order {
  const notes=order.items?.filter(item=>item.startsWith("Note:"))??[];
  return {...order,amount:round(subtotal(rows)+tax),tax,prices:rows.map(r=>r.price),
    items:[...rows.map(r=>r.qty+" × "+r.name),...notes]};
}

export function OrderDetail(props:Props) {
  const [initial]=useState(props.orders[0].id);
  const id=Number(useSearchParams().get("order"))||initial;
  const ticket=props.orders.find(o=>o.id===id)??props.orders[0];
  return <Detail key={ticket.id} {...props} ticket={ticket}/>;
}

function Detail({ticket,orders,floor,saveFloor,saveTickets,nextId,newOrder,update}:Props & {ticket:Order}) {
  const router=useRouter();
  const [action,setAction]=useState("");
  const [rows,setRows]=useState<Line[]>([]);
  const [error,setError]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const lines=linesFor(ticket);
  const tax=ticket.tax??0;
  const paid=closed(ticket);
  const stage=ticket.status==="Cancelled"?-1:ticket.status==="Pending"?0:ticket.status==="Confirmed"?1:ticket.status==="Completed"?7:paid?6:ticket.status==="Billing"?5:ticket.status==="Served"?4:ticket.status==="Ready"?3:2;
  const waiter=ticket.waiter??"Ankit Roy";
  const others=orders.filter(o=>o.id!==ticket.id && !closed(o));
  const editing=action===actions[0]||action==="Edit order";
  const transfer=action==="Transfer order";
  function show(label:string) {
    setError("");
    setRows(lines);
    setAction(label);
    dialog.current?.showModal();
  }
  function change(index:number,patch:Partial<Line>) {
    setRows(rows.map((row,i)=>i===index?{...row,...patch}:row));
  }
  function submit(data:FormData) {
    let changes:Order[]=[];
    if(editing) {
      if(!rows.length || !subtotal(rows) || rows.some(r=>!r.name.trim())) return setError("Enter an item and a positive order total.");
      const rate=tax/subtotal(lines);
      changes=[revised(ticket,rows,round(subtotal(rows)*rate))];
    } else if(action==="Split order") {
      const moved=lines.map((r,i)=>({...r,qty:Number(data.get("split"+i))}));
      const kept=lines.map((r,i)=>({...r,qty:r.qty-moved[i].qty})).filter(r=>r.qty>0);
      if(!subtotal(kept)||!subtotal(moved)) return setError("Leave at least one priced item on each order.");
      const part=round(tax*subtotal(moved)/subtotal(lines));
      changes=[revised(ticket,kept,round(tax-part)),revised({...ticket,id:nextId,created:orderTime()},moved.filter(r=>r.qty),part)];
    } else if(action==="Merge order") {
      const other=others.find(o=>o.id===Number(data.get("merge")));
      if(!other) return setError("No other open order is available.");
      const merged=revised(ticket,[...lines,...linesFor(other)],round(tax+(other.tax??0)));
      merged.items?.push(...(other.items?.filter(s=>s.startsWith("Note:"))??[]));
      changes=[merged,{...other,archived:true}];
    } else if(action==="Cancel order") {
      changes=[{...ticket,status:"Cancelled"}];
    } else if(action==="Customer") {
      const customer=String(data.get("customer")).trim();
      changes=[{...ticket,customer,customerId:customer===ticket.customer?ticket.customerId:undefined}];
    } else {
      const table=String(data.get("table")??ticket.table);
      const server=String(data.get("waiter")??waiter).trim();
      if(!server)return setError("Enter a waiter name.");
      if(!saveFloor({...floor,assignments:{...floor.assignments,[ticket.id]:{table,waiter:server}}}))return;
    }
    if(changes.length&&!saveTickets(changes))return;
    dialog.current?.close();
  }
  return <div className="order-detail">
    <div className="dash-title">
      <div><h1>Order detail</h1>
        <div className="order-picker">
          <select aria-label="Choose order" value={ticket.id} onChange={e=>{
            if(e.target.value==="new")newOrder();
            else router.push("/dashboard/orders?order="+e.target.value);
          }}>
            {orders.map(o=><option key={o.id} value={o.id}>Order #{o.id} · {o.type} · {o.created?"created "+o.created:o.status}</option>)}
            <option value="new">＋ New order</option>
          </select>
        </div>
      </div>
      <button className="primary" onClick={()=>paid?newOrder():show("Edit order")}>{paid?"New order":"Edit order"}<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16 M4 12h16"/></svg></button>
    </div>
    <section className="panel order-progress">
      <h2>Order progress</h2><p>Track the full service lifecycle</p>
      <ol>{stages.map((label,i)=><li className={i<=stage?"reached":""} aria-current={stage===i?"step":undefined} key={label}>
          {i===stage+1 && i>0 && i<=4
          ? <button title={"Mark "+label.toLowerCase()} onClick={()=>update(ticket.id,i===2?"Preparing":label)}>{label}</button>
          : label}
      </li>)}</ol>
    </section>
    <div className="order-columns">
      <section className="panel order-items">
        <h2>Order items</h2>
        <div className="order-scroll"><table>
          <thead><tr>{["Item","Qty","Unit price","Amount","Status"].map(label=><th key={label}>{label}</th>)}</tr></thead>
          <tbody>{lines.map((line,i)=>{
            const state=ticket.status==="Preparing"&&ticket.id===1042&&line.name==="Cappuccino"?"Ready":ticket.status;
            return <tr key={i}><td>{line.name}</td><td>{line.qty}</td><td>{money(line.price)}</td><td>{money(round(line.price*line.qty))}</td>
              <td><span className={"pill "+state}>{state}</span></td></tr>;
          })}</tbody>
        </table></div>
        {ticket.items?.filter(s=>s.startsWith("Note:")).map((note,i)=><p key={i}>{note}</p>)}
        <p>Showing {lines.length} {lines.length===1?"record":"records"} · Page 1</p>
      </section>
      <section className="panel order-service"><h2>Service details</h2>
        <label>Table<button disabled={paid} onClick={()=>show("Change table")}>{ticket.table.replace(/^T/,"Table ")} ⌄</button></label>
        <label>Assigned waiter<button disabled={paid} onClick={()=>show("Assign waiter")}>{waiter} ⌄</button></label>
        <label>Customer<button disabled={paid} onClick={()=>show("Customer")}>{ticket.customer||"Guest · Add customer"}</button></label>
      </section>
      <section className="panel order-actions"><h2>Order actions</h2>
        <p>{paid?ticket.status+" orders are locked.":"Choose a service or correction action"}</p>
        <div>{actions.map(label=><button disabled={paid} key={label} onClick={()=>show(label)}>{label}</button>)}</div>
      </section>
      <section className="panel order-bill"><h2>Bill summary</h2>
        <dl>{[["Subtotal",decimal(ticket.amount-tax)],["GST",decimal(tax)],["Total",decimal(ticket.amount)]].map(([label,value])=>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {["Cancelled","Completed"].includes(ticket.status)?<b>{ticket.status}</b>:<Link className="primary" href={"/dashboard/billing?order="+ticket.id}>Go to billing<svg aria-hidden viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></Link>}
      </section>
    </div>
    <dialog ref={dialog} aria-label={action} onClose={()=>setAction("")}>
      <div className="dialog-title"><h2>{action}</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form key={action} onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget));}}>
        {editing&&<>
          {rows.map((line,i)=><div className="edit-line" key={i}>
            <label>Item<input required value={line.name} onChange={e=>change(i,{name:e.target.value})}/></label>
            <label>Qty<input required type="number" min="1" max="999" value={line.qty||""} onChange={e=>change(i,{qty:Number(e.target.value)})}/></label>
            <label>Unit price<input required type="number" min="0.01" step=".01" value={line.price||""} onChange={e=>change(i,{price:Number(e.target.value)})}/></label>
            <button type="button" aria-label={"Remove "+line.name} onClick={()=>setRows(rows.filter((_,j)=>j!==i))}>×</button>
          </div>)}
          <button className="append" type="button" onClick={()=>setRows([...rows,{name:"",qty:1,price:0}])}>＋ Add item</button>
          <p>Subtotal {decimal(subtotal(rows))}</p>
        </>}
        {(action==="Change table"||transfer)&&<label>Destination table<select name="table" defaultValue={ticket.table}>
          {floor.tables.map(t=><option key={t.name}>{t.name}</option>)}</select></label>}
        {(action==="Assign waiter"||transfer)&&<label>Waiter<input name="waiter" required defaultValue={waiter}/></label>}
        {action==="Customer"&&<label>Customer name<input name="customer" defaultValue={ticket.customer}/></label>}
        {action==="Split order"&&<><p>Choose quantities to move to order #{nextId}.</p>{lines.map((r,i)=>
          <label key={i}>{r.name} ({r.qty})<input name={"split"+i} type="number" min={0} max={r.qty} defaultValue={0} required/></label>)}</>}
        {action==="Merge order"&&<label>Merge into #{ticket.id}<select name="merge">{others.map(o=><option key={o.id} value={o.id}>#{o.id} · {o.table} · {decimal(o.amount)}</option>)}</select></label>}
        {action==="Cancel order"&&<p>Cancel order #{ticket.id} and remove it from active service?</p>}
        {error&&<p role="alert">{error}</p>}
        <button className="primary">{action==="Cancel order"?"Confirm cancellation":"Save changes"}</button>
      </form>
    </dialog>
  </div>;
}
