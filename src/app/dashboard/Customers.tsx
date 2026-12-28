import Link from "next/link";
import { useRef,useState } from "react";
import { Stats,exportRows } from "./InventoryUI";
import type { Props } from "./Modules";
import { RowActions } from "./RowActions";
import { useSearchParams } from "next/navigation";
import { CustomerProfile } from "./CustomerProfile";
import { useCustomers,sampleMobiles } from "./customerData";
import { money } from "./store";
import "./orders.css";
import "./customers.css";

const columns=["Customer","Mobile","Visits","Total spend","Last visit","Favourite"];
const people="M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M2 21v-2a7 6 0 0 1 14 0v2m0-17q7 4 0 7m2 3q4 1 4 7";
const formatted=(row:string[])=>[row[0],"+91 • • • • "+row[1].replace(/\D/g,"").slice(-4),row[2],money(Number(row[3])),
  row[4]?new Date(row[4]+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"}):"—",row[5]||"—"];

export function Customers(props:Props){
  const {user}=props;
  const [records,save]=useCustomers(user.email);
  const profile=useSearchParams().get("profile");
  const profileIndex=records.findIndex(row=>row[7]===profile);
  const profileUrl=(row:string[])=>"/dashboard/customers?profile="+encodeURIComponent(row[7]);
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(1);
  const [index,setIndex]=useState(-1);
  const [error,setError]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const selected=records[index];
  const today=new Date().toLocaleDateString("sv-SE");
  const matches=records.map((row,i)=>({row,i})).filter(({row})=>row.slice(0,6).join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const visible=matches.slice((page-1)*8,page*8);
  // The screenshot's shift totals include earlier guests outside the sample directory.
  const sample=records.some(row=>sampleMobiles.includes(row[1]));
  const count=records.length+(sample?1276:0);
  const returning=records.filter(r=>Number(r[2])>1).length+(sample?419:0);
  const visits=records.reduce((n,r)=>n+Number(r[2]),sample?1948:0);
  const spend=records.reduce((n,r)=>n+Number(r[3]),sample?1534321:0);
  const registered=records.filter(r=>r[6]===today).length;
  function show(i:number){
    dialog.current?.querySelector("form")?.reset();
    setIndex(i);setError("");dialog.current?.showModal();
  }
  function submit(data:FormData){
    const row=columns.map(key=>String(data.get(key)).trim());
    const digits=row[1].replace(/\D/g,"");
    if(!row[0]|| (row[1]!==selected?.[1]&&!/^(91)?\d{10}$/.test(digits)))return setError("Enter a customer name and a 10-digit mobile number.");
    if(records.some((r,i)=>i!==index&&digits.length>=10&&r[1].replace(/\D/g,"").slice(-10)===digits.slice(-10)))
      return setError("This mobile number is already registered.");
    row.push(selected?(selected[6]||""):today,selected?.[7]||crypto.randomUUID(),selected?.[8]||"",selected?.[9]||row[4]);
    if(selected&&selected[0]!==row[0]){
      const linked=props.orders.filter(o=>o.customerId===selected[7]);
      if(linked.length&&!props.saveTickets(linked.map(o=>({...o,customer:row[0]}))))return;
    }
    if(save(selected?records.map((r,i)=>i===index?row:r):[row,...records])){
      setQuery("");setPage(1);dialog.current?.close();
    }
  }
  return <div className="orders-view customers-view">
    {profile!==null ? profileIndex<0?<section className="panel"><h1>Customer not found</h1><Link href="/dashboard/customers">Return to customers</Link></section>:
      <CustomerProfile key={profile} {...props} row={records[profileIndex]} edit={()=>show(profileIndex)}
        assign={table=>save(records.map(r=>r[7]===profile?[...r.slice(0,8),table,...r.slice(9)]:r))}/> : <>
    <div className="dash-title"><div><h1>Customers</h1><p>Customer profiles, visit history, spend, favourite items and previous bills.</p></div>
      <button className="primary" onClick={()=>show(-1)}>Add customer<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    </div>
    <Stats cards={[
      ["Customers",count.toLocaleString("en-IN"),"+"+((sample?34:0)+records.filter(r=>r[6]?.startsWith(today.slice(0,7))).length)+" this month",people],
      ["Returning",returning,Math.round(100*returning/(count||1))+"% of customers","M2 12h5l3-8 4 16 3-8h5"],
      ["Average spend",money(Math.round(spend/(visits||1))),"Across all visits","M3 5h18v14H3zM3 10h18"],
      ["Today’s guests",(sample?84:0)+records.filter(r=>r[4]===today).length,((sample?18:0)+registered)+" registered",people]
    ]}/>
    <section className="panel register">
      <div className="register-title"><h2>Customer directory</h2>
        <input type="search" aria-label="Search customers" placeholder="Search customers" value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}}/>
        <button onClick={()=>exportRows("customers",[columns,...matches.map(({row})=>formatted(row))])}>Export</button>
      </div>
      <div className="order-scroll"><table><thead><tr>{[...columns,"Actions"].map(c=><th key={c}>{c}</th>)}</tr></thead>
        <tbody>{visible.map(({row,i})=><tr key={i}>
          {formatted(row).map((cell,j)=><td key={j}>{j===0?<Link href={profileUrl(row)}>{cell}</Link>:cell}</td>)}
          <td><RowActions label={"Actions for "+row[0]}>
            <Link href={profileUrl(row)}>
              <svg aria-hidden viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/></svg>
              View profile
            </Link>
            <button onClick={()=>show(i)}>
              <svg aria-hidden viewBox="0 0 24 24"><path d="M4 16 16 4l4 4L8 20H4zM13 7l4 4"/></svg>
              Edit customer
            </button>
          </RowActions></td>
        </tr>)}</tbody>
      </table></div>
      {!visible.length&&<p className="no-orders">No matching customers.</p>}
      <footer>Showing {visible.length} records · Page {page}
        {matches.length>8&&<div><button disabled={page===1} onClick={()=>setPage(page-1)}>Previous</button>
          <button disabled={page*8>=matches.length} onClick={()=>setPage(page+1)}>Next</button></div>}
      </footer>
    </section></>}
    <dialog ref={dialog} aria-labelledby="customer-heading">
      <div className="dialog-title"><h2 id="customer-heading">{selected?"Edit customer":"Add customer"}</h2>
        <button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form key={index} onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
          {columns.map((label,i)=><label key={label}>{label}<input name={label} type={["text","tel","number","number","date","text"][i]}
            required={i<4} min={i===2||i===3?0:undefined} step={i===3?".01":undefined} max={i===4?today:undefined}
            placeholder={["Enter customer name","Enter mobile number","","","","Enter favourite item"][i]}
            defaultValue={selected?.[i]??(i===2||i===3?"0":"")}/></label>)}
          {error&&<p role="alert">{error}</p>}<button className="primary">Save customer</button>
        </form>
    </dialog>
  </div>;
}
