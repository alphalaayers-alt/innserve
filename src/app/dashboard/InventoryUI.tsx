import type { ReactNode } from "react";
import "./inventory-pages.css";

export function Heading({title,description,action,run}:{title:string;description:string;action:string;run:()=>void}) {
  return <div className="dash-title"><div><h1>{title}</h1><p>Planned module · {description}</p></div>
    <button className="primary" onClick={run}>{action}<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
  </div>;
}
export function Stats({cards}:{cards:[string,string|number,string,string][]}) {
  return <div className="stats">{cards.map(([title,value,note,path])=><article className="panel" key={title}>
    <span className="metric-icon"><svg aria-hidden viewBox="0 0 24 24"><path d={path}/></svg></span>
    <p>{title}</p><strong>{value}</strong><b>{note}</b>
  </article>)}</div>;
}
export function Tabs({labels,current,select}:{labels:string[];current:string;select:(s:string)=>void}) {
  return <div className="order-filters">{labels.map(label=><button key={label} aria-pressed={label===current} onClick={()=>select(label)}>{label}</button>)}</div>;
}
export function Grid({title,columns,action,count,children}:{title:string;columns:string[];action?:ReactNode;count:number;children:ReactNode}) {
  return <section className="panel inv-grid">
    <div className="register-title"><h2>{title}</h2>{action}</div>
    <div className="order-scroll"><table><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}</tr></thead>
      <tbody>{children}</tbody></table></div>
    {!count&&<p>No matching records.</p>}
    <footer>Showing {count} records · Page 1</footer>
  </section>;
}
export function exportRows(name:string,rows:string[][]) {
  const csv=rows.map(row=>row.map(v=>'"'+(/^[=+@-]/.test(v)?"'":"")+v.replaceAll('"','""')+'"').join(",")).join("\r\n");
  const a=document.createElement("a");
  a.href="data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+csv);
  a.download=name+".csv";
  a.click();
}
export function Status({value}:{value:string}) {
  const tone=["Active","Received"].includes(value)?"Paid":value==="Returned"?"alert":["Awaiting","Partial","Draft"].includes(value)?"Preparing":"neutral";
  return <span className={"pill "+tone}>{value}</span>;
}
export function Mark({arrow=false}:{arrow?:boolean}) {
  return <svg aria-hidden viewBox="0 0 24 24"><path d={arrow?"M4 12h16m-7-7 7 7-7 7":"m4 12 5 5L20 6"}/></svg>;
}
