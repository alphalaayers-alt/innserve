import { useRef, useState } from "react";
import type { Props } from "./Modules";
import { Filters } from "./Controls";
import { useSaved } from "./store";

type Dataset = { columns:string[]; rows:string[][]; statuses?:string[]; item:string };
const staff = [
  ["Aarav Shah","Waiter","Morning","On duty"],
  ["Meera Das","Chef","Morning","On duty"],
  ["Rohan Roy","Waiter","Evening","On break"],
  ["Anjali Sen","Manager","Morning","On duty"],
  ["Isha Rao","Waiter","Evening","On duty"],
];
const data:Record<string,Dataset> = {
  Recipes:{item:"recipe",columns:["Dish","Ingredients per serving","Cost (₹)","Price (₹)"],rows:[
    ["Classic Mojito","Lime · Mint · Syrup · Soda · Ice","24.80","249","Lime","30","g","2.70","Mint","5","g","1.50","Syrup","15","ml","6.00","Soda","180","ml","12.60","Ice","100","g","2.00"],
    ["Cappuccino","18 g coffee · 120 ml milk","42","140"],["Mojito","Lime · mint · soda · syrup","63","180"],["Paneer tikka","150 g paneer · spices · yoghurt","92","240"]]},
  Customers:{item:"customer",columns:["Guest","Mobile","Visits","Total spend (₹)"],rows:[
    ["Nisha Bose","•••• 4520","8","6400"],["Ishaan Roy","•••• 6227","4","3210"],["Aria Jain","•••• 8123","2","1240"],["Kabir Shah","•••• 3420","6","5090"]]},
  Staff:{item:"employee",columns:["Name","Role","Shift","Status"],statuses:["On duty","On break","On leave","Off duty"],rows:staff},
  Attendance:{item:"attendance entry",columns:["Name","Check in","Check out","Status"],statuses:["Present","Late","Absent","Leave"],rows:staff.map(([name],i)=>[name,i===1?"09:15":"08:55","—",i===1?"Late":"Present"])},
  Shifts:{item:"shift",columns:["Shift","Start","End","Assigned team"],rows:[["Morning","09:00","17:00","8 staff"],["Evening","16:00","00:00","6 staff"],["Overnight","22:00","06:00","2 staff"]]},
  Waiters:{item:"assignment",columns:["Waiter","Area","Tables","Status"],statuses:["On duty","On break","Off duty"],rows:[
    ["Aarav Shah","Dining","T01 – T06","On duty"],["Rohan Roy","Bar","T13 – T18","On break"],["Isha Rao","Outdoor","T19 – T24","On duty"]]},
  Location:{item:"venue",columns:["Venue","Area","Radius","Status"],statuses:["Approved","Pending"],rows:[["Main outlet","Dining floor","100 m","Approved"],["Annex","Outdoor seating","50 m","Pending"]]},
  Performance:{item:"team member",columns:["Waiter","Orders","Avg. service","Sales (₹)"],rows:[
    ["Aarav Shah","48","12 min","19640"],["Isha Rao","43","14 min","16120"],["Rohan Roy","35","16 min","12890"]]},
};

export const defaultRecipes = data.Recipes.rows;
export const defaultWaiters = data.Waiters.rows;

export function Directory({page,user}: Props) {
  const {columns,rows,statuses,item}=data[page];
  const [records,save]=useSaved(user.email,page,rows);
  const [search,setSearch]=useState("");
  const [filter,setFilter]=useState("All");
  const [editing,setEditing]=useState(-1);
  const dialog=useRef<HTMLDialogElement>(null);
  const performance=page==="Performance";
  const groups=statuses ?? [];
  const visible=records.map((row,i)=>({row,i})).filter(({row})=>
    row.join(" ").toLowerCase().includes(search.toLowerCase()) && (filter==="All"||filter===row[3]));
  function edit(index:number) {
    dialog.current?.querySelector("form")?.reset();
    setEditing(index);
    dialog.current?.showModal();
  }
  return <>
    {performance && <section className="panel"><h2>Sales by waiter</h2>
      {records.map(([name,,,value])=><div key={name}><div className="op">{name}<b>₹{Number(value).toLocaleString("en-IN")}</b></div>
        <progress value={Number(value)} max={Math.max(...records.map(r=>Number(r[3])))}/></div>)}
    </section>}
    <section className="panel">
      <div className="row tools">
        <input type="search" aria-label={"Search "+page} placeholder={"Search "+page.toLowerCase()} value={search} onChange={e=>setSearch(e.target.value)}/>
        {!performance && <button className="primary" onClick={()=>edit(-1)}>Add {item} ＋</button>}
      </div>
      {groups.length>0 && <Filters items={["All",...groups]} value={filter} change={setFilter}/>}
        <div className="order-scroll"><table><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}{!performance&&<th>Action</th>}</tr></thead>
          <tbody>{visible.map(({row,i})=><tr key={i}>{row.map((v,j)=><td key={j}>{j===3&&statuses?<span className={"pill "+(v===statuses[0]&&v!=="Low stock"?"Paid":"Preparing")}>{v}</span>:v}</td>)}
            {!performance && <td><button className="outline" onClick={()=>edit(i)}>Edit</button></td>}</tr>)}</tbody>
        </table></div>
      {!visible.length&&<p className="empty">No matching records</p>}
      <p className="caption">Showing {visible.length} of {records.length} records · Browser demo</p>
    </section>
    <dialog ref={dialog} aria-label={item}>
      <form key={editing} onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        const entry=columns.map(c=>String(form.get(c)).trim());
        if(entry.some(v=>!v)) return;
        save(editing<0?[entry,...records]:records.map((r,i)=>i===editing?entry:r));
        setFilter("All");setSearch("");dialog.current?.close();
      }}>
        <div className="dialog-title"><h2>{editing<0?"Add":"Edit"} {item}</h2><button type="button" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
        {columns.map((c,i)=><label key={c}>{c}
          {i===3 && statuses?<select name={c} defaultValue={records[editing]?.[i]}>{statuses.map(s=><option key={s}>{s}</option>)}</select>:
            <input name={c} defaultValue={records[editing]?.[i]??""} required type={c.includes("₹")||c==="Visits"?"number":"text"} min={0} step="any" maxLength={90} pattern=".*\S.*"/>}
        </label>)}
        <button className="primary">Save changes</button>
      </form>
    </dialog>
  </>;
}
