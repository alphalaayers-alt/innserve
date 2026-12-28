import { useRef, useState } from "react";
import { useSaved } from "./store";
import "./staff-location.css";

const positions = [
  {name:"Ankit Roy", initials:"AR", x:32.5,y:32.7, accuracy:8,time:"now"},
  {name:"Meera Das", initials:"MD", x:67.2,y:61.4, accuracy:12,time:"2 min"},
  {name:"Ravi Sen", initials:"RS", x:35,y:76, accuracy:16,time:"4 min"}
];
const defaults=[["Main outlet","Dining floor","600 m","Approved"],["Annex","Outdoor seating","50 m","Pending"]];

export function StaffLocation({email}:{email:string}){
  const [venues,save]=useSaved(email,"Location",defaults);
  const [approvals,saveApprovals]=useSaved<Record<string,string[]>>(email,"LocationApprovals",{"Main outlet":["AR","MD"]});
  const [index,setIndex]=useState(0);
  const dialog=useRef<HTMLDialogElement>(null);
  const venue=venues[index];
  const name=venue?.[0]??"";
  const radius=parseInt(venue?.[2])||600;
  const active=venue?.[3]==="Approved";
  const approved=approvals[name]??[];
  function update(field:number,value:string){
    save(venues.map((row,i)=>i===index?row.map((v,j)=>j===field?value:v):row));
  }
  return <div className="location-view">
    <div className="dash-title"><div><h1>Staff location</h1><p>Location monitoring · geofence, permission status, GPS accuracy and timestamps.</p></div></div>
    <div className="location-grid">
      <section className="panel">
        <h2>Venue geofence</h2><p>Illustrative map · not real location data</p>
        <div className="venue-map" role="img" aria-label={name+" schematic geofence, "+radius+" metres"}>
          {Array.from({length:6},(_,i)=><div key={i}/>)}
          <span className="boundary" style={{width:Math.min(78,radius*54/600)+"%"}}/>
          <b>Venue</b>
          {active&&positions.map(person=><span className="staff-marker" key={person.initials} style={{left:person.x+"%",top:person.y+"%"}}>{person.initials}</span>)}
          <small>{radius} m radius · schematic</small>
        </div>
      </section>
      <section className="panel live-positions">
        <h2>Live positions</h2><p>Permission-based monitoring</p>
        <span className={"pill "+(active?"Paid":"Preparing")}>{active?"GPS active":"Pending approval"}</span>
        <label>Venue location<select value={index} disabled={!venue} onChange={e=>setIndex(Number(e.target.value))}>
          {venues.map(([label],i)=><option key={i} value={i}>{label}</option>)}
        </select></label>
        <label>Geofence radius<select disabled={!venue} value={radius} onChange={e=>update(2,e.target.value+" m")}>
          {Array.from(new Set([50,100,200,300,400,500,600,750,radius])).sort((a,b)=>a-b).map(r=><option key={r} value={r}>{r} m</option>)}
        </select></label>
        <div className="position-list">{positions.map(person=>{
          const ok=active&&approved.includes(person.initials);
          const inside=Math.hypot(person.x-50,(person.y-48)*.82)<=radius*27/600;
          return <div key={person.initials}><div><b>{person.name}</b>
            <p>{active?(inside?"Inside":"Outside")+" · ±"+person.accuracy+"m · "+person.time:"Location unavailable"}</p></div>
            <span className={"pill "+(ok?"Paid":"Preparing")}>{ok?"Approved":"Review"}</span></div>
        })}</div>
        <p className="location-note">Location access requires staff consent and a valid venue approval.</p>
        <button className="outline" onClick={()=>dialog.current?.showModal()}>Manage approval</button>
      </section>
    </div>
    <dialog ref={dialog} aria-labelledby="location-title">
      <div className="dialog-title"><h2 id="location-title">Manage approval</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form key={index} onSubmit={e=>{
        e.preventDefault();
        const data=new FormData(e.currentTarget);
        if(!venue){
          if(save(defaults))dialog.current?.close();
          return;
        }
        if(saveApprovals({...approvals,[name]:data.getAll("staff").map(String)})){
          update(3,String(data.get("status")));
          dialog.current?.close();
        }
      }}>
        {venue?<><p>Demo approvals for {name}. No device location is collected.</p>
          <label>Venue approval<select name="status" defaultValue={venue[3]}><option>Approved</option><option>Pending</option></select></label>
          {positions.map(person=><label key={person.initials}>{person.name}
            <select name="staff" defaultValue={approved.includes(person.initials)?person.initials:""}>
              <option value="">Review</option><option value={person.initials}>Approved</option>
            </select></label>)}</>:<p>No venues configured.</p>}
        <button className="primary">{venue?"Save approvals":"Restore demo venues"}</button>
      </form>
    </dialog>
  </div>
}
