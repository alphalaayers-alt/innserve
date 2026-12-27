import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef,useState } from "react";
import { money,useSaved } from "./store";
import type { Stock } from "./Inventory";
import { RowActions } from "./RowActions";
import { Heading,Grid,Stats,Tabs,Status,Mark,exportRows } from "./InventoryUI";

const supplierSeed=[
  ["Fresh Dairy","Dairy","+91 • • • • 4321","Active","Net 15","Accounts team"],
  ["Meat Market","Meat","+91 • • • • 8721","Active","Cash","Net sales"],
  ["Produce Hub","Vegetables","+91 • • • • 9812","Active","Net 7","Produce desk"],
  ["Bar Supplies","Beverages","+91 • • • • 2332","Active","Net 30","Sales team"],
  ["Eco Pack","Packaging","+91 • • • • 1392","Inactive","Net 15","Office"],
  ["Daily Clean","Cleaning","+91 • • • • 9392","Active","Net 7","Sales team"]
];
const purchaseSeed=[
  ["Fresh Dairy","3","4800","Awaiting","PO-0083","26 Dec"],
  ["Fresh Dairy","2","1650","Partial","PO-0082","26 Dec"],
  ["Meat Market","4","8240","Received","PO-0081","25 Dec"],
  ["Bar Supplies","6","24800","Ordered","PO-0080","24 Dec"],
  ["Produce Hub","5","2920","Returned","PO-0079","23 Dec"]
];
const profileColumns=["Supplier","Category","Contact","Terms","Status"];
const purchaseColumns=["PO number","Supplier","Placed","Items","Total","Receiving","Actions"];
const open=(r:string[])=>!["Received","Returned"].includes(r[3]);
const sum=(rows:string[][])=>money(rows.reduce((v,r)=>v+Number(r[2]),0));
const dateLabel=(date:Date)=>date.toLocaleDateString("en-GB",{day:"2-digit",month:"short"});
export function Procurement({email,stock,suppliersPage}:{email:string;stock:Stock[];suppliersPage:boolean}) {
  const [suppliers,saveSuppliers]=useSaved(email,"Suppliers",supplierSeed);
  const [stored,savePurchases]=useSaved(email,"Purchases",purchaseSeed);
  const purchases=stored.map((row,i)=>row[4]?row:[...row,"PO-"+String(stored.length-i).padStart(4,"0")]);
  const supplier=useSearchParams().get("supplier");
  const [filter,setFilter]=useState("All suppliers");
  const [selected,setSelected]=useState("");
  const [mode,setMode]=useState("");
  const [error,setError]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const orders=purchases.map((row,i)=>({row,i,id:row[4]}));
  const matching=orders.filter(o=>!supplier||o.row[0]===supplier);
  const due=(name:string)=>purchases.filter(p=>p[0]===name&&open(p));
  const profiles=suppliers.filter(r=>filter==="All suppliers"||r[3]===filter||filter==="Payment due"&&due(r[0]).length);
  const profile=profiles.find(r=>r[0]===selected)??profiles[0];
  const recent=orders.filter(o=>o.row[0]===profile?.[0]);
  const low=stock.filter(s=>s.qty<s.min);
  const month=new Date().toLocaleDateString("en-GB",{month:"short"});
  const received=purchases.filter(r=>r[3]==="Received"&&r[5]?.endsWith(month));
  function show(action:string) {
    setMode(action);setError("");dialog.current?.querySelector("form")?.reset();dialog.current?.showModal();
  }
  function submit(data:FormData){
    const get=(key:string)=>String(data.get(key)??"").trim();
    if(suppliersPage){
      const name=get("supplier");
      if(suppliers.some(r=>r[0].toLowerCase()===name.toLowerCase()))return setError("Supplier already exists.");
      if(!saveSuppliers([...suppliers,[name,get("category"),get("phone"),get("status"),get("terms"),get("person")]]))return;
      setSelected(name);setFilter("All suppliers");
    }else{
      const id="PO-"+String(Math.max(0,...orders.map(o=>Number(o.id.slice(3))))+1).padStart(4,"0");
      if(!savePurchases([[get("supplier"),get("items"),get("amount"),"Ordered",id,dateLabel(new Date()),get("details")],...purchases]))return;
    }
    dialog.current?.close();
  }
  const suggestion=low.map(s=>s.name+" · "+s.min+" "+s.unit).join("   •   ");
  return <div className="orders-view inv-page">
    {suppliersPage?<>
      <Heading title="Suppliers" description="supplier profiles, payment terms, purchase history and contacts." action="Add supplier" run={()=>show("Add supplier")}/>
      <Tabs labels={["All suppliers","Active","Inactive","Payment due"]} current={filter} select={setFilter}/>
      <div className="inv-split supplier-layout">
        <Grid title="Supplier directory" columns={profileColumns} count={profiles.length} action={<button onClick={()=>exportRows("suppliers",[profileColumns,...profiles.map(r=>[r[0],r[1],r[2],r[4]||"—",r[3]])])}>Export</button>}>
          {profiles.map(([name,category,phone,status,terms])=><tr key={name} onClick={()=>setSelected(name)}>
            <td><button onClick={()=>setSelected(name)}>{name}</button></td><td>{category}</td><td>{phone}</td><td>{terms||"—"}</td><td><Status value={status}/></td>
          </tr>)}
        </Grid>
        {profile?<section className="panel inv-side">
          <div><h2>{profile[0]}</h2><p>Supplier profile · SUP-{String(suppliers.indexOf(profile)+1).padStart(3,"0")}</p></div>
          <Status value={profile[3]}/>
          <label>Contact<input readOnly value={profile[5]||profile[2]}/></label>
          <label>Payment terms<input readOnly value={profile[4]||"—"}/></label>
          <label>Outstanding invoices<input readOnly value={sum(due(profile[0]))}/></label>
          <h2>Recent purchases</h2>
          <div>{recent.slice(0,2).map(({row,id})=><div className="inv-recent" key={id}>
            <div><b>{id}</b><p>{row[5]} · {row[3]}</p></div><span className={"pill "+(row[3]==="Awaiting"?"Preparing":"neutral")}>{money(Number(row[2]))}</span>
          </div>)}{!recent.length&&<p>No purchases yet.</p>}</div>
          <Link className="inv-outline" href={"/dashboard/purchases?supplier="+encodeURIComponent(profile[0])}>View purchase history<Mark arrow/></Link>
        </section>:<section className="panel">No matching suppliers.</section>}
      </div>
    </>:<>
      <Heading title="Purchasing" description="purchase suggestions, approvals, purchase orders and receiving." action="Create PO" run={()=>show("Create PO")}/>
      <Stats cards={[
        ["Open purchase orders",purchases.filter(open).length,"Awaiting supplier","M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5m-9 5v10"],
        ["Awaiting approval",low.length,"Low-stock suggestions","M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 6v6l4 3"],
        ["Received this month",sum(received),received.length+(received.length===1?" invoice":" invoices"),"M3 5h18v14H3zM3 10h18"],
        ["Suppliers",suppliers.length,suppliers.filter(r=>r[3]==="Active").length+" active","M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M2 21v-2a7 6 0 0 1 14 0v2m0-17q7 4 0 7m2 3q4 1 4 7"]
      ]}/>
      <section className="inv-dark reorder">
        <small>SMART REORDER SUGGESTIONS</small><h2>{low.length} items below minimum stock</h2>
        <p>{suggestion||"Stock levels are above minimum."}</p>
        <button className="primary" disabled={!low.length} onClick={()=>show("Review & approve")}>Review &amp; approve<Mark arrow/></button>
      </section>
      {supplier&&<p>{supplier} · <Link href="/dashboard/purchases">Show all purchases</Link></p>}
      <Grid title="Purchase orders" columns={purchaseColumns} count={matching.length} action={<button onClick={()=>show("Invoices")}>View invoices</button>}>
        {matching.map(({row,i,id})=><tr key={id}>
          <td>{id}</td><td>{row[0]}</td><td>{row[5]||"—"}</td><td title={row[6]}>{row[1]}</td><td>{money(Number(row[2]))}</td><td><Status value={row[3]}/></td>
          <td><RowActions label={"Actions for "+id}>{["Ordered","Partial","Received","Returned"].filter(s=>s!==row[3]).map(s=>
            <button key={s} onClick={()=>savePurchases(purchases.map((p,j)=>i===j?p.map((v,k)=>k===3?s:v):p))}>Mark {s.toLowerCase()}</button>)}</RowActions></td>
        </tr>)}
      </Grid>
    </>}
    <dialog ref={dialog} aria-label={mode}>
      <div className="dialog-title"><h2>{mode}</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      {mode==="Invoices"?<>{matching.map(({id,row})=><div className="inv-recent" key={id}>{id} · {row[0]} · {row[3]}<b>{money(Number(row[2]))}</b></div>)}{!matching.length&&<p>No invoices.</p>}</>:
      <form key={mode} onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
        {suppliersPage?<>{[["supplier","Supplier name"],["category","Category"],["phone","Phone"],["person","Contact person"],["terms","Payment terms"]].map(([key,label])=>
          <label key={key}>{label}<input required name={key} pattern=".*\S.*" placeholder={"Enter "+label.toLowerCase()}/></label>)}
          <label>Status<select name="status"><option>Active</option><option>Inactive</option></select></label>
        </>:<>
          <label>Supplier<select required name="supplier" defaultValue={supplier||""}><option value="">Select supplier</option>{suppliers.filter(r=>r[3]==="Active").map(r=><option key={r[0]}>{r[0]}</option>)}</select></label>
          <label>Order details<input name="details" defaultValue={mode==="Create PO"?"":suggestion} placeholder="Enter items and quantities"/></label>
          <label>Items<input required name="items" type="number" min="1" defaultValue={mode==="Create PO"?"":low.length}/></label>
          <label>Total (₹)<input required name="amount" type="number" min=".01" step=".01" defaultValue={mode==="Create PO"?"":low.reduce((n,s)=>n+s.min*s.cost,0).toFixed(2)}/></label>
        </>}
        {error&&<p role="alert">{error}</p>}<button className="primary">{suppliersPage?"Save supplier":"Save purchase order"}</button>
      </form>}
    </dialog>
  </div>;
}
