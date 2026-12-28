import Link from "next/link";
import { useRef, useState } from "react";
import { Stats } from "./InventoryUI";
import { RowActions } from "./RowActions";
import { useSaved } from "./store";
import { route } from "./routes";
import "./orders.css";
import "./staff.css";

const seed = [
  ["Ankit Roy","Waiter","Morning","Active","ankit.r","T01–T06","12 Jan"],
  ["Meera Das","Waiter","Morning","Active","meera.d","T07–T12","04 Feb"],
  ["Ravi Sen","Waiter","Evening","Late","ravi.s","T13–T18","28 Feb"],
  ["Chef 01","Chef","Morning","Active","chef.one","Kitchen","15 Mar"],
  ["Chef 02","Chef","Evening","Active","chef.two","Bar","22 Mar"],
  ["Helper 01","Kitchen helper","Morning","On leave","helper.one","Station 2","01 May"],
  ["Manager 01","Manager","Morning","Active","manager.one","All areas","10 Jun"],
  ["Waiter 04","Waiter","Evening","Inactive","waiter.four","Unassigned","18 Jul"],
  ...["Waiter","Chef","Kitchen helper","Manager","Chef","Waiter","Kitchen helper","Chef","Manager","Waiter"].map((role,i)=>[
    role+" "+(i+5),role,"Evening",["On leave","On leave","Inactive"][i]??"Active",
    role.toLowerCase().replace(" ",".")+"."+(i+5),"Unassigned",(10+i)+" Aug"
  ])
];
const tones:Record<string,string>={Active:"Paid",Late:"Pending","On leave":"Confirmed",Inactive:"Cancelled","On break":"Confirmed"};
const filters:Record<string,string[]>={"All employees":[],Waiters:["Waiter"],Kitchen:["Chef","Kitchen helper"],Managers:["Manager"]};

export function Staff({email}:{email:string}) {
  const [saved,save]=useSaved(email,"Staff",seed);
  const rows=saved.map(([name,role,shift,status,username="",area="Unassigned",date=""])=>[
    name,role,shift,status==="On duty"?"Active":status==="Off duty"?"Inactive":status,username,area,date
  ]);
  const [filter,setFilter]=useState("All employees");
  const [page,setPage]=useState(1);
  const [index,setIndex]=useState(-1);
  const [assign,setAssign]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const selected=rows[index];
  const matches=rows.filter(row=>!filters[filter].length||filters[filter].includes(row[1]));
  const visible=matches.slice((page-1)*8,page*8);
  const count=(status:string)=>rows.filter(row=>row[3]===status).length;
  function open(i:number,assignment=false){
    setIndex(i);
    setAssign(assignment);
    dialog.current?.querySelector("form")?.reset();
    dialog.current?.showModal();
  }
  function changeFilter(value:string){setFilter(value);setPage(1)}
  return <div className="orders-view staff-view">
    <div className="dash-title"><div><h1>Staff</h1><p>Manage waiters, chefs, kitchen helpers, managers and employee status.</p></div>
      <button className="primary" onClick={()=>open(-1)}>Add employee<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    </div>
    <Stats cards={[
      ["Team members",rows.length,(count("Active")+count("Late"))+" active today","M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 6M18 15q4 1 4 6"],
      ["On duty",count("Active"),count("Late")+" late arrival"+(count("Late")===1?"":"s"),"M5 12l5 5L20 6"],
      ["On leave",count("On leave"),"2 pending requests","M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2"],
      ["Inactive",count("Inactive"),"Review access","M9 3h6l1 3 3 1 2 4-2 2 1 4-4 3-3-1-3 2-5-3 1-4-3-2 2-5 3-1zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0"]
    ]}/>
    <div className="order-filters">
      {Object.keys(filters).map(label=><button key={label} aria-pressed={filter===label} onClick={()=>changeFilter(label)}>{label}</button>)}
      {(["Attendance","Location"] as const).map(label=><Link key={label} href={route(label)}>{label}</Link>)}
    </div>
    <section className="panel register">
      <div className="register-title"><h2>Team members</h2><button onClick={()=>open(Math.max(0,rows.findIndex(row=>row[1]==="Waiter")),true)}>Assign tables</button></div>
      <div className="order-scroll"><table><thead><tr>{["Employee","Role","Username","Assigned tables","Joining date","Status","Actions"].map(title=><th key={title}>{title}</th>)}</tr></thead>
        <tbody>{visible.map(row=>{
          const [name,role,,status,username,area,date]=row;
          const i=rows.indexOf(row);
          return <tr key={i}><td><strong>{name}</strong></td><td>{role}</td><td>{username||"—"}</td><td>{area}</td><td>{date||"—"}</td>
            <td><span className={"pill "+tones[status]}>{status}</span></td>
            <td><RowActions label={"Actions for "+name}>
              <button onClick={()=>open(i)}>Edit employee</button>
              <button onClick={()=>open(i,true)}>Assign tables</button>
              <Link href={route("Shifts")}>View shifts</Link>
            </RowActions></td></tr>
        })}</tbody></table></div>
      <footer>Showing {visible.length} records · Page {page}<div>
        {page>1&&<button onClick={()=>setPage(page-1)}>Previous</button>}
        {page*8<matches.length&&<button onClick={()=>setPage(page+1)}>Next</button>}
      </div></footer>
    </section>
    <dialog ref={dialog} aria-labelledby="staff-heading">
      <div className="dialog-title"><h2 id="staff-heading">{assign?"Assign tables":selected?"Edit employee":"Add employee"}</h2>
        <button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form key={index+String(assign)} onSubmit={event=>{
        event.preventDefault();
        const data=new FormData(event.currentTarget);
        const field=(key:string)=>String(data.get(key)??"").trim();
        const updated=assign?[...selected]:[field("name"),field("role"),field("shift"),field("status"),field("username"),"",field("date")];
        updated[5]=field("area")||"Unassigned";
        if(save(selected?rows.map((row,i)=>i===index?updated:row):[updated,...rows])){
          if(!assign)changeFilter("All employees");
          dialog.current?.close();
        }
      }}>
        {assign?<label>Employee<select value={index} onChange={e=>setIndex(Number(e.target.value))}>{rows.map(([name],i)=><option key={i} value={i}>{name}</option>)}</select></label>:<>
          <label>Employee name<input name="name" required pattern=".*\S.*" defaultValue={selected?.[0]} placeholder="Enter employee name"/></label>
          <label>Username<input name="username" required defaultValue={selected?.[4]} placeholder="Enter username"/></label>
          <label>Role<input name="role" list="staff-roles" required defaultValue={selected?.[1]} placeholder="Choose or enter role"/></label>
          <datalist id="staff-roles">{Object.values(filters).flat().map(role=><option key={role}>{role}</option>)}</datalist>
          <label>Shift<input name="shift" defaultValue={selected?.[2]} placeholder="Enter shift"/></label>
          <label>Joining date<input name="date" defaultValue={selected?.[6]} placeholder="DD MMM"/></label>
          <label>Status<select name="status" defaultValue={selected?.[3]}>{Object.keys(tones).map(status=><option key={status}>{status}</option>)}</select></label>
        </>}
        <label>Assigned tables<input name="area" defaultValue={selected?.[5]} placeholder="Enter table range or work area"/></label>
        <button className="primary" disabled={assign&&!selected}>{assign?"Save assignment":"Save employee"}</button>
      </form>
    </dialog>
  </div>
}
