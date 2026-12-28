import { useCustomers } from "./customerData";
import Link from "next/link";
import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import type { Props } from "./Modules";
import { states, tableStatus } from "./floor";
import "./tables.css";

const amount = (n:number) => "₹"+n.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});

export function Tables({user,floor,saveFloor,newOrder,orders}:Props) {
  const [area,setArea]=useState(-1);
  const [name,select]=useState("T06");
  const [action,setAction]=useState("");
  const [message,notify]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const qr=useRef<HTMLCanvasElement>(null);
  const {areas,tables,assignments}=floor;
  const visible=tables.filter(t=>area<0||t.area===area);
  const table=visible.find(t=>t.name===name)??visible[0];
  const [customers]=useCustomers(user.email);
  const guest=customers.find(row=>row[8]===table?.name);
  const ticket=orders.find(o=>o.table===table?.name&&o.status!=="Paid");
  const waiter=ticket?ticket.waiter??"Ankit Roy":"";
  const status=table?tableStatus(table,orders):"";
  const url=table?window.location.origin+"/customer/menu?table="+table.name+"&v="+table.revision:"";
  const next="T"+String(tables.length+1).padStart(2,"0");
  function show(label:string) {
    notify("");
    setAction(label);
    dialog.current?.showModal();
  }
  function download(){
    if (!qr.current) return;
    const link=document.createElement("a");
    link.href=qr.current.toDataURL();
    link.download="InnServe-"+table.name+".png";
    link.click();
  }
  return <div className="floor-page">
    <div className="dash-title">
      <div><h1>Tables &amp; Floor</h1><p>Manage dining areas, live table status and table-specific QR ordering.</p></div>
      <button className="primary" onClick={()=>show("Add table")}>Add table <svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    </div>
    <div className="areas">
      {["All areas",...areas].map((label,index)=><button key={index} aria-pressed={area===index-1} onClick={()=>{
        setArea(index-1);notify("");
        if(index===0)select("T06");
      }}>{label} &nbsp;·&nbsp; {index?tables.filter(t=>t.area===index-1).length:tables.length}</button>)}
      <button onClick={()=>show("Manage areas")}>Manage areas</button>
    </div>
    <div className="floor-layout">
      <section className="panel">
        <h2>{areas[Math.max(area,0)]} area</h2>
        <p>Live floor plan · select any table to manage service</p>
        <div className="legend">{states.map(s=><span key={s} data-state={s}>{s}</span>)}</div>
        <div className="table-grid">{visible.map(t=>{
          const state=tableStatus(t,orders);
          return <button key={t.name} data-state={state} aria-pressed={table===t} onClick={()=>{select(t.name);notify("")}}>
            <b>{t.name}<svg viewBox="0 0 24 24" aria-hidden><path d="M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"/></svg></b>
            <small>{t.seats} {t.seats===1?"seat":"seats"}</small>
            <span>{state}</span>
          </button>;
        })}</div>
        {!visible.length&&<p>No tables yet. Add a table to start using this area.</p>}
      </section>
      {table&&<section className="panel table-info" aria-live="polite">
        <h2>Table {table.name.slice(1)}</h2>
        <p>{areas[table.area]} &nbsp;·&nbsp; {table.seats} {table.seats===1?"seat":"seats"}{ticket?.id===1042?"  ·  38 min":""}</p>
        <span className="status" data-state={status}>{status}</span>
        <hr/>
        {(ticket?.customer||guest)&&<p>Customer · {ticket?.customer||guest?.[0]}</p>}
        {ticket?<><p>Current order</p>
          <h3>#{ticket.id}</h3><p>Waiter: {waiter}</p>
          <p>{ticket.id===1042?"4 items · 2 guests":ticket.type}</p>
          <h3 className="bill-total">{amount(ticket.amount)}</h3>
          <Link className="primary" href={"/dashboard/orders?order="+ticket.id}>View order <svg viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></Link>
          <button onClick={()=>show("Change table / waiter")}>Change table / waiter</button>
        </>:<><p>{status==="Available"?"Ready for guests":status==="Reserved"?"Table reserved":"No order recorded yet"}</p>
          <button className="primary" onClick={()=>newOrder(table.name)}>Add order ＋</button></>}
        <hr/>
        <h2>Table QR code</h2><p>Download, print or regenerate</p>
        <div className="qr-actions"><button onClick={download}>Download QR</button><button onClick={()=>window.print()}>Print QR</button></div>
        <button onClick={()=>show("Regenerate QR")}>Regenerate QR</button>
        <div className="print-code"><h2>Table {table.name.slice(1)}</h2><QRCodeCanvas ref={qr} value={url} size={512} marginSize={4}/><p>Scan to order</p></div>
      </section>}
    </div>
    <dialog ref={dialog} onClose={()=>setAction("")} aria-label={action}>
      <div className="dialog-title"><h2>{action}</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form key={action} onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        if(action==="Manage areas"){
          const names=form.getAll("area").map(v=>String(v).trim());
          const extra=String(form.get("extra")).trim();
          if(extra)names.push(extra);
          if(names.some(n=>!n)||new Set(names.map(n=>n.toLowerCase())).size!==names.length)return notify("Use a unique name for each area.");
          saveFloor({...floor,areas:names});
        }else if(action==="Add table"){
          const destination=Number(form.get("area"));
          saveFloor({...floor,tables:[...tables,{name:next,area:destination,seats:Number(form.get("seats")),revision:0,status:"Available"}]});
          select(next);setArea(destination);
        }else if(action==="Change table / waiter"&&ticket){
          const destination=String(form.get("destination"));
          const server=String(form.get("waiter")).trim();
          if(!server)return notify("Enter a waiter name.");
          saveFloor({...floor,tables:tables.map(t=>t===table?{...t,status:"Available"}:t),assignments:{...assignments,[ticket.id]:{table:destination,waiter:server}}});
          setArea(-1);select(destination);
        }else if(action==="Regenerate QR"){
          saveFloor({...floor,tables:tables.map(t=>t===table?{...t,revision:t.revision+1}:t)});
        }
        dialog.current?.close();
      }}>
        {action==="Manage areas"&&<>{areas.map((a,i)=><label key={i}>Area {i+1}<input name="area" defaultValue={a} maxLength={28} required/></label>)}
        <label>New area<input name="extra" maxLength={28} placeholder="Optional"/></label></>}
        {action==="Add table"&&<><p>Table {next}</p><label>Area<select name="area" defaultValue={Math.max(area,0)}>{areas.map((a,i)=><option key={i} value={i}>{a}</option>)}</select></label>
        <label>Seats<input required name="seats" type="number" min={1} max={99} defaultValue={4}/></label></>}
        {action==="Change table / waiter"&&<><label>Table<select name="destination" defaultValue={table.name}>{tables.filter(t=>t===table||tableStatus(t,orders)==="Available").map(t=><option key={t.name}>{t.name}</option>)}</select></label>
          <label>Waiter<input required name="waiter" defaultValue={waiter} maxLength={60}/></label></>}
        {action==="Regenerate QR"&&<p>Create a new QR code for {table.name}? Previous codes still open the demo menu.</p>}
        {message&&<p role="alert">{message}</p>}
        <button className="primary">{action==="Add table"||action==="Regenerate QR"?action:"Save changes"}</button>
      </form>
    </dialog>
  </div>;
}
