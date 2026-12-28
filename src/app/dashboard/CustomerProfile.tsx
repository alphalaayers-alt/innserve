import Link from "next/link";
import { useRef,useState } from "react";
import type { Props } from "./Modules";
import { Stats } from "./InventoryUI";
import { closed,money } from "./store";
import { tableStatus } from "./floor";
import { useCustomers } from "./customerData";
import "./customer-profile.css";

const past=[
  {id:993,date:"2026-12-18",table:"T03",amount:720},
  {id:948,date:"2026-12-12",table:"T01",amount:1250},
  {id:890,date:"2026-12-07",table:"T12",amount:658},
  {id:812,date:"2026-11-28",table:"T06",amount:721}
].map(v=>({...v,status:"Paid",sample:true}));
const date=(value:string,full=false)=>value?new Date(value+"T12:00:00").toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:full?"numeric":undefined}):"—";
const number=(id:number)=>String(id).padStart(4,"0");
function Plus(){return <svg aria-hidden viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/></svg>}

type ProfileProps=Props & {row:string[];edit:()=>void;assign:(table:string)=>boolean|undefined};

export function CustomerProfile({row,edit,assign,user,floor,orders,saveTickets}:ProfileProps){
  const [records]=useCustomers(user.email);
  const [name,mobile,visits,spend,last,favourite,,id,table,first]=row;
  const sample=id==="sample-a";
  const [mode,setMode]=useState("");
  const [message,setMessage]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const [page,setPage]=useState(0);
  const linked=orders.filter(o=>o.customerId?o.customerId===id:o.customer?.toLowerCase()===name.toLowerCase()&&records.filter(r=>r[0].toLowerCase()===name.toLowerCase()).length===1);
  const history=linked.map(o=>({id:o.id,date:o.visitDate||(o.sentAt?new Date(o.sentAt).toLocaleDateString("sv-SE"):""),
    table:o.table,amount:o.payment?.total??o.amount,status:closed(o)?"Paid":"Pending",sample:false})).concat(sample?past:[])
    .sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
  const choices=orders.filter(o=>!closed(o)&&!o.customerId&&!o.customer);
  const tables=floor.tables.filter(t=>tableStatus(t,orders)==="Available"&&!records.some(r=>r[8]===t.name&&r[7]!==id));
  const latest=[last,history[0]?.date].filter(Boolean).sort().pop()||"";
  const earliest=[first,...history.map(h=>h.date),last].filter(Boolean).sort()[0];
  const initials=name.split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase();
  const visible=history.slice(page*5,page*5+5);
  function open(action:string){
    setMode(action);setMessage("");dialog.current?.showModal();
  }
  function attach(data:FormData){
    const choice=String(data.get("choice"));
    if(mode==="Attach to order"){
      const ticket=choices.find(o=>o.id===Number(choice));
      if(!ticket||!saveTickets([{...ticket,customer:name,customerId:id,visitDate:ticket.visitDate||new Date().toLocaleDateString("sv-SE")}]))return;
      setMessage("Attached to order #"+ticket.id);
      setPage(0);
    }else{
      if(!assign(choice))return;
      setMessage(choice?"Attached to "+choice:"Table detached");
    }
    dialog.current?.close();
  }
  return <div className="customer-profile">
    <div className="dash-title"><div><h1>Customer profile</h1><p>{name} · illustrative CRM profile</p></div>
      <button className="primary" onClick={edit}>Edit customer<Plus/></button>
    </div>
    <div className="profile-columns">
      <section className="panel guest-info">
        <div className="guest-heading"><span>{initials}</span><div><h2>{name}</h2><p>{Number(visits)>1?"Regular customer":"New customer"}</p></div></div>
        {[["Mobile","+91 • • • • "+mobile.slice(-4)],["First visit",date(earliest,true)],["Last visit",date(latest,true)]].map(([label,value])=>
          <label key={label}>{label}<input readOnly value={value}/></label>)}
        <button className="primary" onClick={()=>open("Attach to order")}>Attach to order<Plus/></button>
        <button className="guest-table" onClick={()=>open("Attach to table")}>Attach to table{table&&" · "+table}</button>
        {message&&<p role="status">{message}</p>}
        <h3>Favourite order</h3><p>{favourite||"No favourite recorded"}{sample&&favourite==="Paneer tikka"?" · 8 orders":""}</p>
        <p className="guest-future">Future CRM: loyalty and membership</p>
      </section>
      <div className="guest-activity">
        <Stats cards={[
          ["Total visits",visits,Number(visits)>1?"Returning guest":"New guest","M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M2 21v-2a7 6 0 0 1 14 0v2m0-17q7 4 0 7m2 3q4 1 4 7"],
          ["Lifetime spend",money(Number(spend)),"All paid bills","M3 5h18v14H3zM3 10h18"],
          ["Average bill",money(Number(visits)?Math.round(Number(spend)/Number(visits)):0),"Per visit","M2 12h5l3-8 4 16 3-8h5"]
        ]}/>
        <section className="panel guest-history">
          <div className="register-title"><h2>Order and visit history</h2><button onClick={()=>open("View bills")}>View bills</button></div>
          <div className="order-scroll"><table>
            <thead><tr>{["Order","Date","Table","Total","Status"].map(c=><th key={c}>{c}</th>)}</tr></thead>
            <tbody>{visible.map(h=><tr key={h.id}>
              <td>{h.sample?"#"+number(h.id):<Link href={"/dashboard/orders?order="+h.id}>#{number(h.id)}</Link>}</td>
              <td>{date(h.date)}</td><td>{h.table}</td><td>{money(h.amount)}</td>
              <td><span className={"pill "+(h.status==="Paid"?"Paid":"Preparing")}>{h.status}</span></td>
            </tr>)}</tbody>
          </table></div>
          {!history.length&&<p>No orders attached yet.</p>}
          <footer>Showing {visible.length} records · Page {page+1}
            {history.length>5&&<div><button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
              <button disabled={(page+1)*5>=history.length} onClick={()=>setPage(page+1)}>Next</button></div>}
          </footer>
        </section>
      </div>
    </div>
    <dialog ref={dialog} aria-label={mode}>
      <div className="dialog-title"><h2>{mode}</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      {mode==="View bills"?<>
        {!history.length&&<p>No linked bills.</p>}
        {history.map(h=>h.sample?<div className="op" key={h.id}>INV-{number(h.id)} · {date(h.date)} · Paid <b>{money(h.amount)}</b></div>:
          <Link className="op" key={h.id} href={"/dashboard/billing?order="+h.id}>INV-{h.id} · {h.status}<b>{money(h.amount)} →</b></Link>)}
      </>:<form key={mode} onSubmit={e=>{e.preventDefault();attach(new FormData(e.currentTarget))}}>
        {mode==="Attach to order"?<label>Open order<select name="choice" required>
          <option value="">{choices.length?"Select order":"No unassigned orders"}</option>
          {choices.map(o=><option key={o.id} value={o.id}>#{o.id} · {o.table} · {money(o.amount)}</option>)}
        </select></label>:<label>Available table<select name="choice" required={!table} defaultValue={table||""}>
          <option value="">{table?"Detach from table":"Select table"}</option>
          {tables.map(t=><option key={t.name} value={t.name}>{t.name} · {t.seats} seats</option>)}
        </select></label>}
        <button className="primary">Confirm</button>
      </form>}
    </dialog>
  </div>;
}
