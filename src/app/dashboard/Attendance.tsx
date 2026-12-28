import { useRef, useState } from "react";
import { Stats, exportRows } from "./InventoryUI";
import { RowActions } from "./RowActions";
import { useSaved } from "./store";
import "./orders.css";
import "./staff.css";
import "./attendance.css";

const daily = [
  ["Ankit Roy","09:56","","Present","Waiter","Morning","10:00–18:00","6h 50m"],
  ["Meera Das","10:03","","Present","Waiter","Morning","10:00–18:00","6h 43m"],
  ["Ravi Sen","10:24","","Late","Waiter","Morning","10:00–18:00","6h 22m"],
  ["Chef 01","08:55","","Present","Chef","Split","9:00 / 18:00","4h 20m"],
  ["Chef 02","—","","Scheduled","Chef","Night","17:00–02:00","—"],
  ["Helper 01","—","","On leave","Helper","Evening","16:00–00:00","—"],
  ["Manager 01","08:58","","Present","Manager","Morning","9:00–17:00","7h 48m"]
];
const tabs=["Daily attendance","Weekly schedule","Monthly report","Leave requests"];
const headings=["Attendance · Saturday 26 Dec","Weekly schedule · 21–27 Dec","Monthly report · December","Leave requests · December"];
const columns=[
  ["Employee","Role","Shift","Scheduled","Clock-in","Worked","Status"],
  ["Employee","Role","Shift","Scheduled","Working days","Status"],
  ["Employee","Role","Present","Late","Absent / leave","Worked"],
  ["Employee","Role","Date","Shift","Status"]
];
const tones:Record<string,string>={Present:"Paid",Late:"Pending",Scheduled:"Confirmed","On leave":"Confirmed",Absent:"Cancelled","Leave requested":"Pending"};

export function Attendance({email}:{email:string}) {
  const [records,save]=useSaved(email,"Attendance",daily);
  const [staff]=useSaved<string[][]>(email,"Staff",[]);
  const [tab,setTab]=useState(0);
  const [index,setIndex]=useState(-1);
  const dialog=useRef<HTMLDialogElement>(null);
  const rows=records.map(([name,start,end,status,role,shift,time,hours,days])=>[
    name,start,end,status==="Leave"?"On leave":status,role||"—",shift||"—",time||"—",hours||"—",days||"Mon–Sat"
  ]);
  const current=rows[index];
  function edit(i:number){
    dialog.current?.querySelector("form")?.reset();
    setIndex(i);
    dialog.current?.showModal();
  }
  const count=(...states:string[])=>rows.filter(row=>states.includes(row[3])).length;
  const visible=rows.filter(row=>tab!==3||row[3].includes("leave")||row[3]==="Leave requested");
  function cells([name,start,,status,role,shift,time,hours,days]:string[]){
    if(tab===1)return [name,role,shift,time,days,status];
    if(tab===2){
      const entries=rows.filter(row=>row[0]===name);
      const minutes=entries.reduce((sum,r)=>{
        const match=r[7].match(/(\d+)h\s*(\d+)m/);
        return sum+(match?Number(match[1])*60+Number(match[2]):0);
      },0);
      const total=(...states:string[])=>String(entries.filter(r=>states.includes(r[3])).length);
      return [name,role,total("Present","Late"),total("Late"),total("Absent","On leave"),Math.floor(minutes/60)+"h "+minutes%60+"m"];
    }
    return tab===3?[name,role,"26 Dec",shift,status]:[name,role,shift,time,start,hours,status];
  }
  const list=tab===2?Array.from(new Map(rows.map(row=>[row[0],row])).values()):visible;
  const late=count("Late");
  return <div className="orders-view staff-view attendance-view">
    <div className="dash-title"><div><h1>Attendance</h1><p>Daily attendance and staff shifts · manage schedules, late arrivals and leave.</p></div>
      <button className="primary" onClick={()=>edit(-1)}>Create shift<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    </div>
    <Stats cards={[
      ["Present",7+count("Present","Late"),"Of "+(8+rows.length)+" scheduled","M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 6M18 15q4 1 4 6"],
      ["Late",late,late?"Reason pending":"No late arrivals","M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2"],
      ["Absent / leave",2+count("Absent","On leave"),(1+count("On leave"))+" approved leave","M4 5h16v15H4zM8 3v4m8-4v4M4 10h16"],
      ["Punctuality","92%","This week","M2 12h5l3-9 4 18 3-9h5"]
    ]}/>
    <div className="order-filters">{tabs.map((label,i)=><button key={label} aria-pressed={tab===i} onClick={()=>setTab(i)}>{label}</button>)}</div>
    <section className="panel register">
      <div className="register-title"><h2>{headings[tab]}</h2><button onClick={()=>exportRows(tabs[tab],[columns[tab],...list.map(cells)])}>Export attendance</button></div>
      <div className="order-scroll"><table className={tab===0?"daily":""}><thead><tr>{columns[tab].map(label=><th key={label}>{label}</th>)}{tab!==2&&<th>Action</th>}</tr></thead>
        <tbody>{list.map(row=>{
          const i=rows.indexOf(row);
          return <tr key={i}>{cells(row).map((value,j)=><td key={j}>{j===0?<strong>{value}</strong>:columns[tab][j]==="Status"?<span className={"pill "+tones[value]}>{value}</span>:value}</td>)}
            {tab!==2&&<td><RowActions label={"Actions for "+row[0]}>
              <button onClick={()=>edit(i)}>Edit attendance</button>
              <button onClick={()=>{if(confirm("Remove this shift for "+row[0]+"?"))save(rows.filter(r=>r!==row))}}>Remove shift</button>
            </RowActions></td>}</tr>
        })}</tbody></table></div>
      <footer>Showing {list.length} records · Page 1</footer>
    </section>
    <dialog ref={dialog} aria-labelledby="attendance-heading">
      <div className="dialog-title"><h2 id="attendance-heading">{current?"Edit attendance":"Create shift"} · 26 Dec</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form key={index} onSubmit={event=>{
        event.preventDefault();
        const data=new FormData(event.currentTarget);
        const entry=rows[index]?.slice()??Array(9).fill("");
        for(const [key,value] of data)entry[Number(key)]=String(value).trim()||"—";
        if(save(current?rows.map((row,i)=>i===index?entry:row):[entry,...rows])){
          dialog.current?.close();
          if(!current)setTab(0);
        }
      }}>
        <datalist id="employees">{Array.from(new Set([...staff,...daily].map(row=>row[0]))).map(name=><option key={name}>{name}</option>)}</datalist>
        {([0,4,5,6,8,1,2,7]).map(i=><label key={i}>{["Employee","Clock-in","Clock-out","Status","Role","Shift","Scheduled","Worked","Working days"][i]}
          <input name={String(i)} required={[0,4,5,6].includes(i)} list={i===0?"employees":undefined}
            defaultValue={current?.[i]==="—"?"":current?.[i]??(i===8?"Mon–Sat":"")}
            placeholder={["Enter employee name","HH:MM","HH:MM","","Enter role","Enter shift","10:00–18:00","6h 50m","Mon–Sat"][i]} pattern={i===7?"[0-9]+h [0-5]?[0-9]m":undefined}/>
        </label>)}
        <label>Status<select name="3" defaultValue={current?.[3]??"Scheduled"}>{Object.keys(tones).map(value=><option key={value}>{value}</option>)}</select></label>
        <button className="primary">Save shift</button>
      </form>
    </dialog>
  </div>
}
