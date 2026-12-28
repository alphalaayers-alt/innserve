import { useRef, useState, type ReactNode } from "react";
import { Stats, exportRows } from "./InventoryUI";
import "./orders.css";
import "./reports.css";

const tabs=["Sales","Products","Financial","Operations"];
const weekdays=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const sales=[26400,37900,30800,46800,41300,52700,50140];
const day=86400000;
const end=Date.UTC(2026,11,26);
const iso=(date:number)=>new Date(date).toISOString().slice(0,10);
const label=(date:number)=>new Date(date).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const cash=(n:number)=>"₹"+Math.round(n).toLocaleString("en-IN");
const card="M3 5h18v14H3zM3 10h18";
const pulse="M2 12h5l3-9 4 18 3-9h5";
const bag="M4 6h16v15H4zM8 10a4 4 0 0 0 8 0M6 6l2-3h8l2 3";
function gross(date:number){
  const offset=(end-date)/day;
  return Math.round(sales[new Date(date).getUTCDay()]*(1-Math.floor(offset/7)*.04));
}

export function ReportPage({children}:{children:ReactNode}){
  const [tab,setTab]=useState(0);
  const [range,setRange]=useState([end,end]);
  const [period,setPeriod]=useState("This week");
  const dialog=useRef<HTMLDialogElement>(null);
  const [from,to]=range;
  const custom=from!==to;
  const dates=Array.from({length:1+(to-from)/day},(_,i)=>from+i*day);
  const amount=dates.reduce((sum,date)=>sum+gross(date),0);
  const scale=amount/50140;
  const units=(n:number)=>Math.round(n*scale);
  const orders=units(126), cancelled=units(4);
  const net=units(48650);
  const metrics:[string,string|number,string,string][][]=[
    [["Gross sales",cash(amount),"Before discounts",card],["Net sales",cash(net),"After discounts",pulse],["Tax",cash(units(2432)),"GST collected",card],["Orders",orders,cancelled+" cancellations",bag]],
    [["Items sold",units(296),"All categories",bag],["Main course",cash(units(18420)),"Top category",pulse],["Beverages",cash(units(12130)),"Drink sales",card],["Paneer tikka",units(38),"Top seller",bag]],
    [["Net sales",cash(net),"After discounts",card],["Discounts",cash(amount-net),"Applied discounts",pulse],["GST",cash(units(2432)),"Tax collected",card],["Average bill",cash(net/orders),"Per order",bag]],
    [["Orders",orders,"All channels",bag],["Completed",orders-cancelled,"Served orders",pulse],["Cancelled",cancelled,"All channels",card],["Kitchen time","14 min","Average",pulse]]
  ];
  const categories=["Main course","Beverages","Starters","Bar"].map((name,i)=>[name,cash(units([18420,12130,8890,6100][i]))]);
  const items=["Paneer tikka","Cappuccino","Chicken biryani"].map((name,i)=>{
    const count=units([38,29,24][i]);
    return [name,String(count),cash(count*[299,179,349][i]),["+12%","+6%","+8%"][i]];
  });
  const service=[["Average kitchen time","14 min"],["Table duration","42 min"],["Cancellation rate",(100*cancelled/orders).toFixed(1)+"%"]];
  const chartDates=period==="Selected range"?dates:Array.from({length:7},(_,i)=>to-(6-i+(period==="Last week"?7:0))*day);
  const chartTitle=["Revenue","Items sold","Net sales","Orders"][tab]+" by day";
  const chart=chartDates.map(date=>({date,value:Math.round(gross(date)*[1,296/50140,48650/50140,126/50140][tab])}));
  const max=[60000,400,60000,160][tab];
  const headers=["Item","Sold","Revenue","Change"];
  function download(){
    exportRows("InnServe-"+tabs[tab]+"-"+iso(from)+"-"+iso(to),[
      [tabs[tab]+" · Demo",iso(from),iso(to)],...metrics[tab].map(([name,value])=>[name,String(value)]),
      [chartTitle,period],...chart.map(point=>[iso(point.date),String(point.value)]),
      ["Category","Revenue"],...categories,headers,...items,...service
    ]);
  }
  return <div className="orders-view report-view">
    <div className="dash-title"><div><h1>Reports</h1><p>Sales, items, financials and operational performance · selectable date range.</p></div>
      <button className="primary" onClick={download}>Export report<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    </div>
    <div className="order-filters">{tabs.map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}</button>)}
      <button onClick={()=>dialog.current?.showModal()}>Custom range</button>
      <button className="report-date" onClick={()=>dialog.current?.showModal()}>{custom?label(from).slice(0,-5)+" – ":""}{label(to)} ⌄</button>
    </div>
    <Stats cards={metrics[tab]}/>
    <div className="report-grid">
      <section className="panel">
        <select aria-label="Chart period" value={period} onChange={e=>setPeriod(e.target.value)}>
          <option>This week</option><option>Last week</option><option>Selected range</option>
        </select>
        <h2>{chartTitle}</h2><p>Selected period · {["gross sales","units sold","after discounts","all channels"][tab]}</p>
        <div className="report-chart">
          {[4,3,2,1,0].map(tick=><div key={tick}><span>{tab%2===0?"₹"+tick*15+"k":tick*max/4}</span></div>)}
          <section>{chart.map(({date,value})=>{
            const title=label(date)+" · "+(tab%2===0?cash(value):value);
            return <div key={date} tabIndex={0} aria-label={title} data-tip={title} style={{height:value/max*100+"%"}}>
              <span>{chart.length>7?new Date(date).getUTCDate():weekdays[new Date(date).getUTCDay()]}</span></div>
          })}</section>
        </div>
      </section>
      <section className="panel"><h2>Category sales</h2><p>Food vs beverages</p>
        {categories.map(([name,value],i)=><div className="report-category" key={name}><b>{name}</b><span>{value}</span><div><div style={{width:[78,61,46,35][i]+"%"}}/></div></div>)}
      </section>
      <section className="panel report-items"><h2>Best-selling items</h2>
        <div><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{items.map(row=><tr key={row[0]}>{row.map(v=><td key={v}>{v}</td>)}</tr>)}</tbody></table></div>
      </section>
      <section className="panel"><h2>Service performance</h2>{service.map(([name,value])=><div className="report-service" key={name}><p>{name}</p><b>{value}</b></div>)}</section>
    </div>
    {tab===3&&<details className="module"><summary>Current order register and transaction export</summary>{children}</details>}
    <dialog ref={dialog} aria-labelledby="range-title">
      <div className="dialog-title"><h2 id="range-title">Custom range</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form key={range.join()} onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        const start=Date.parse(String(form.get("start")));
        const finish=Date.parse(String(form.get("finish")));
        setRange([Math.min(start,finish),Math.max(start,finish)]);
        setPeriod(start===finish?"This week":"Selected range");
        dialog.current?.close();
      }}>
        <p>Demo sales data · 1–26 December 2026</p>
        {["start","finish"].map((key,i)=><label key={key}>{i?"End date":"Start date"}<input type="date" required name={key} defaultValue={iso(range[i])} min="2026-12-01" max={iso(end)}/></label>)}
        <button className="primary">Apply range</button>
      </form>
    </dialog>
  </div>
}
