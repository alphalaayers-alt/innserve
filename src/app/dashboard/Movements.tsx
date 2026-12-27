import { useRef, useState } from "react";
import type { Ledger } from "./Inventory";
import { orderTime } from "./store";
import { Heading, Tabs, Grid, exportRows, Mark } from "./InventoryUI";

const kinds=["Received","Consumed","Adjustment","Transfer","Wastage"];
const columns=["Item","Movement","Qty","Source","Time"];
export function Movements({stock,movements,save}:Ledger & {save:(data:Ledger)=>boolean|undefined}) {
  const [filter,setFilter]=useState("All movements");
  const [kind,setKind]=useState("Received");
  const [index,setIndex]=useState(0);
  const [message,setMessage]=useState("");
  const form=useRef<HTMLFormElement>(null);
  const item=stock[index];
  const rows=movements.map(m=>{
    const label=m.kind==="Usage"?"Consumed":m.kind==="Opening stock"?"Adjustment":m.kind;
    const qty=["Consumed","Transfer","Wastage"].includes(label)?-Math.abs(m.qty):m.qty;
    return {date:m.date,location:m.location,values:[m.name,label,(qty>0?"+":"")+qty+" "+m.unit,m.source||m.location||"Stock items",m.time||m.date]};
  }).filter(r=>filter==="All movements"||filter===r.values[1]);
  function reset(){
    setIndex(0);setKind("Received");setMessage("");
    form.current?.reset();
    form.current?.querySelector("select")?.focus();
  }
  function submit(data:FormData) {
    const amount=Number(data.get("qty"));
    const delta=["Received","Adjustment"].includes(kind)?amount:-amount;
    if(!amount||item.qty+delta<0)return setMessage("Enter a nonzero quantity within the available stock.");
    const qty=Number((item.qty+delta).toFixed(3));
    const movement={name:item.name,kind:kind==="Consumed"?"Usage":kind,qty:kind==="Adjustment"?delta:amount,
      unit:item.unit,value:amount*item.cost,date:new Date().toLocaleDateString("sv-SE"),time:orderTime(),
      source:String(data.get("source")).trim(),location:String(data.get("location")).trim()};
    if(save({stock:stock.map((s,i)=>i===index?{...s,qty}:s),movements:[movement,...movements]})){
      reset();setFilter("All movements");setMessage(item.name+" updated to "+qty+" "+item.unit+".");
    }
  }
  return <div className="orders-view inv-page">
    <Heading title="Stock movements" description="receive, transfer, adjust or record wastage with history." action="New movement" run={reset}/>
    <Tabs labels={["All movements",...kinds]} current={filter} select={setFilter}/>
    <div className="inv-split">
      <Grid title="Movement log" count={rows.length} columns={columns} action={<button onClick={()=>exportRows("movements",[[...columns,"Date","Location"],...rows.map(r=>[...r.values,r.date,r.location||""])])}>Export</button>}>
        {rows.map(({values,date},i)=><tr key={i}>{values.map((v,j)=><td key={j} title={j===4?date:undefined}>{v}</td>)}</tr>)}
      </Grid>
      <form ref={form} className="panel inv-side" onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
        <div><h2>New movement</h2><p>Audit trail required</p></div>
        <label>Movement type<select value={kind} onChange={e=>setKind(e.target.value)}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
        <label>Stock item<select value={index} onChange={e=>setIndex(Number(e.target.value))}>{stock.map((s,i)=><option key={i} value={i}>{s.name}</option>)}</select></label>
        <label>Quantity ({item?.unit})<input type="number" min={kind==="Adjustment"?undefined:0.001} step=".001" required name="qty" placeholder={kind==="Adjustment"?"Enter signed change":"Enter quantity"}/></label>
        <label>Location<input name="location" required defaultValue="Main kitchen"/></label>
        <label>Reason / reference<input name="source" required pattern=".*\S.*" placeholder="Enter a reason or reference"/></label>
        <p role="status">{message||"The stock balance updates after confirmation."}</p>
        <button className="primary" disabled={!item}>Confirm movement<Mark/></button>
      </form>
    </div>
  </div>;
}
