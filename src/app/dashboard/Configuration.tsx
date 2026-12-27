import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Props } from "./Modules";
import { useSaved } from "./store";
import { Summary } from "./Controls";

const permissions = ["Dashboard","Manage orders","Confirm / add / remove items","Kitchen preparation & readiness","Cancel orders & correct bills","Process payments","Manage inventory & suppliers","Staff, reports & settings","Customer QR menu & tracking"];
const defaults: Record<string,number[]> = {
  "Super Admin":[0,1,2,3,4,5,6,7,8], Manager:[0,1,2,3,4,5,6,7], Waiter:[1,2,5], Kitchen:[3], Customer:[8],
};

function Roles({user}:Props) {
  const [saved,save]=useSaved(user.email,"permissions",defaults);
  const [roles,setRoles]=useState(saved);
  const [name,setName]=useState("");
  return <section className="panel role-panel">
    <div className="row"><h2>Role access matrix</h2>
      <form className="row" onSubmit={e=>{
        e.preventDefault();
        if(name.trim() && !(name.trim() in roles)) {setRoles({...roles,[name.trim()]:[]});setName("");}
      }}>
        <input required placeholder="New role name" aria-label="New role name" value={name} maxLength={32} onChange={e=>setName(e.target.value)}/>
        <button className="primary">Add role ＋</button>
      </form>
    </div>
    <p>Preview access rules. These demo preferences do not enforce account security.</p>
    <div className="order-scroll"><table>
      <thead><tr><th>Permission</th>{Object.keys(roles).map(role=><th key={role}>{role}</th>)}</tr></thead>
      <tbody>{permissions.map((p,i)=><tr key={p}><td>{p}</td>{Object.entries(roles).map(([role,list])=>
        <td key={role}><input type="checkbox" aria-label={role+" "+p} disabled={role==="Super Admin"} checked={list.includes(i)}
          onChange={e=>setRoles({...roles,[role]:e.target.checked?[...list,i]:list.filter(x=>x!==i)})}/></td>)}</tr>)}</tbody>
    </table></div>
    <button className="primary" onClick={()=>save(roles)}>Save permissions</button>
  </section>;
}

function System() {
  const [checks,update]=useState<Record<string,string>>({});
  const [detail,setDetail]=useState("");
  const actions=["Run check","View details","Inspect","Run check","View sessions","Run check"];
  return <>
    <Summary values={[["Database","Healthy","Illustrative status"],["API routes","Healthy","Illustrative status"],["Sessions","8 active","Session management"],["Notifications","Operational","No pending retries"]]}/>
    <section className="panel diagnostics"><h2>Service diagnostics</h2>
      <div className="order-scroll"><table>
        <thead><tr>{["Service","Status","Last checked","Request ID","Action"].map(c=><th key={c}>{c}</th>)}</tr></thead>
        <tbody>{["Database connection","Environment","Migrations","API diagnostics","Session management","Notifications"].map((s,i)=>
          <tr key={s}><td>{s}</td><td><span className={"pill "+(i===2?"Preparing":"Paid")}>{i===2?"Review":"Healthy"}</span></td>
            <td>{checks[s]??["16:47","16:46","16:45"][Math.floor(i/2)]}</td><td>req-demo-00{i+1}</td>
            <td><button onClick={()=>{
              update({...checks,[s]:new Date().toLocaleTimeString()});
              setDetail(s+" · "+["Connected","Environment ready","Review pending schema changes","Routes operational","8 active demo sessions","No pending retries"][i]);
            }}>{actions[i]}</button></td></tr>)}</tbody>
      </table></div>
      <p role="status">{detail}</p>
      <p className="caption">Showing 6 records · Page 1 · Simulated diagnostics</p>
    </section>
  </>;
}

const sections: Record<string,string[]> = {
  "Restaurant profile":["Restaurant name","Business type","Phone","Currency","Address","GSTIN","Tax rate (%)","Invoice prefix","Receipt footer"],
  "Taxes & GST":["GSTIN","Tax rate (%)","Currency"],
  "Invoice settings":["Invoice prefix","Receipt footer"],
  "Payments & discounts":["Payment methods","Food discount (%)","Beverage discount (%)"],
  "Order settings":["Default order type","Kitchen station"],
  "Table & QR settings":["Dining area","QR welcome message"],
  "Staff permissions":["Order approval role","Cancellation role"],
};

export function Configuration(props:Props) {
  const {user,page}=props;
  const [tab,setTab]=useState("Restaurant profile");
  const [saved,save]=useSaved<Record<string,string>>(user.email,"profile",{});
  const [draft,set]=useState<Record<string,string>>({
    "Restaurant name":user.restaurant,"Business type":"Restaurant / Bar / Café",Currency:"INR (₹)",
    "Tax rate (%)":"5","Invoice prefix":"INV-","Receipt footer":"Thanks for visiting!",
    "Payment methods":"Cash, UPI, Card","Default order type":"Dine-in","Kitchen station":"Main kitchen",
    "Dining area":"Main floor","Order approval role":"Waiter","Cancellation role":"Manager",...saved
  });
  if(page==="Roles") return <Roles {...props}/>;
  if(page==="System") return <System/>;
  return <div className="config">
    <section className="panel"><h2>Configuration</h2>
      {Object.keys(sections).map(s=><button key={s} aria-pressed={tab===s} onClick={()=>setTab(s)}>{s}</button>)}
      <Link href="/dashboard/roles">Roles & access →</Link>
      <Link href="/dashboard/system">System health →</Link>
    </section>
    <form className="panel" onSubmit={e=>{e.preventDefault();save(draft)}}>
      <h2>{tab}</h2><p>{tab==="Restaurant profile"?"Set outlet information for receipts and customer-facing menus.":user.name+" · "+user.role}</p>
      {tab==="Restaurant profile" && <div className="outlet-logo">
        <Image unoptimized src={draft.logo||"/brand/logo.png"} width={206} height={44} alt="Outlet logo"/>
        <label className="outline">Upload logo<input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{
          const file=e.target.files?.[0];
          if(!file) return;
          if(file.size>1000000||!["image/png","image/jpeg","image/webp"].includes(file.type)) {
            window.alert("Choose a PNG, JPEG or WebP under 1 MB.");return;
          }
          const reader=new FileReader();
          reader.onload=()=>set(current=>({...current,logo:String(reader.result)}));
          reader.readAsDataURL(file);
        }}/></label>
      </div>}
      <div className="fields">{sections[tab].map(field=>
        <label key={field}>{field}<input value={draft[field]??""} maxLength={90} placeholder={({Phone:"+91 •••• 1234",Address:"Outlet address",GSTIN:"Enter GST number"} as Record<string,string>)[field]}
          type={field.includes("%")?"number":"text"} min={0} max={100} step="any"
          required={field==="Restaurant name"} onChange={e=>set({...draft,[field]:e.target.value})}/></label>)}</div>
      <button className="primary">{draft===saved?"Changes saved":"Save changes"}</button>
    </form>
  </div>;
}
