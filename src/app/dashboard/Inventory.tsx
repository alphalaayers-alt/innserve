import Link from "next/link";
import { useRef, useState } from "react";
import type { Props } from "./Modules";
import { Movements } from "./Movements";
import { Procurement } from "./Procurement";
import { Recipes } from "./Recipes";
import { RowActions } from "./RowActions";
import { route } from "./routes";
import { money, orderTime, useSaved } from "./store";
import "./orders.css";
import "./inventory.css";

export type Stock={name:string;category:string;qty:number;min:number;unit:string;cost:number;expiry:string};
type Movement={name:string;kind:string;qty:number;unit:string;value:number;date:string;time?:string;source?:string;location?:string};
export type Ledger={stock:Stock[];movements:Movement[]};
const tabs=[["Inventory","Stock items"],["Movements","Movements"],["Purchases","Purchasing"],["Suppliers","Suppliers"],["Recipes","Recipes"]];
const columns=["Item","Category","On hand","Min. level","Unit cost","Value","Status"];
const icons=[
  "M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5m-9 5v10M8 5l9 5",
  "M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 20h4",
  "M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 6v6l4 3",
  "M2 12h5l3-8 4 16 3-8h5"
];
export function day(offset=0) {
  const date=new Date();
  date.setDate(date.getDate()+offset);
  return date.toLocaleDateString("sv-SE");
}
function demoStock():Ledger {
  return {stock:[
    {name:"Paneer",category:"Dairy",qty:2.5,min:5,unit:"kg",cost:320,expiry:day(2)},
    {name:"Basmati rice",category:"Ingredients",qty:32,min:10,unit:"kg",cost:110,expiry:""},
    {name:"Lime",category:"Vegetables",qty:0,min:3,unit:"kg",cost:90,expiry:""},
    {name:"Milk",category:"Dairy",qty:6,min:10,unit:"L",cost:60,expiry:day(1)},
    {name:"Chicken breast",category:"Meat",qty:12,min:6,unit:"kg",cost:280,expiry:day(3)},
    {name:"Cola syrup",category:"Beverages",qty:6,min:2,unit:"L",cost:210,expiry:day(7)},
    {name:"Whisky",category:"Alcohol",qty:18,min:6,unit:"bottles",cost:1200,expiry:""},
    {name:"Paper cups",category:"Packaging",qty:240,min:100,unit:"pcs",cost:3,expiry:""}
  ],movements:[
    {name:"Paneer",kind:"Usage",qty:1.5,unit:"kg",value:480,date:day(),time:"16:24",source:"Recipe sale"},
    {name:"Milk",kind:"Received",qty:10,unit:"L",value:600,date:day(),time:"15:50",source:"PO-0082"},
    {name:"Lime",kind:"Wastage",qty:0.5,unit:"kg",value:45,date:day(),time:"15:40",source:"Kitchen"},
    {name:"Basmati rice",kind:"Transfer",qty:5,unit:"kg",value:550,date:day(),time:"14:22",source:"Main → Bar"},
    {name:"Paper cups",kind:"Adjustment",qty:20,unit:"pcs",value:60,date:day(),time:"13:16",source:"Stock count"},
    {name:"Chicken breast",kind:"Received",qty:8,unit:"kg",value:2240,date:day(),time:"11:40",source:"PO-0081"}
  ]};
}
function migrate(rows:string[][],defaults:Stock[]):Ledger {
  return {stock:rows.map(([name,onHand,min])=>{
    const unit=onHand.replace(/^[\d.,\s]+/,"").trim()||"pcs";
    const known=defaults.find(s=>s.name===name);
    return {name,category:known?.category??"Ingredients",qty:parseFloat(onHand)||0,min:parseFloat(min)||0,
      unit,cost:known?.unit===unit?known.cost:0,expiry:""};
  }),movements:[]};
}
const status=(s:Stock)=>s.qty===0?"Out of stock":s.qty<s.min?"Low stock":"In stock";
const cells=(s:Stock)=>[s.name,s.category,s.qty+" "+s.unit,s.min+" "+s.unit,
  money(s.cost)+(s.unit==="bottles"?"":"/"+(s.unit==="pcs"?"pc":s.unit)),money(s.qty*s.cost),status(s)];
function download(stock:Stock[]) {
  const csv=[columns,...stock.map(cells)].map(row=>row.map(value=>{
    const text=/^[=+@-]/.test(value)?"'"+value:value;
    return '"'+text.replaceAll('"','""')+'"';
  }).join(",")).join("\r\n");
  const a=document.createElement("a");
  a.href="data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+csv);
  a.download="stock-"+day()+".csv";
  a.click();
}

export function Inventory(props:Props) {
  const {page,user}=props;
  const [defaults]=useState(demoStock);
  const [saved,save]=useSaved<Ledger|string[][]>(user.email,"Inventory",defaults);
  const {stock,movements}=Array.isArray(saved)?migrate(saved,defaults.stock):saved;
  const [number,setNumber]=useState(1);
  const [editing,setEditing]=useState(-1);
  const [adjust,setAdjust]=useState(false);
  const [error,setError]=useState("");
  const dialog=useRef<HTMLDialogElement>(null);
  const item=stock[editing];
  const title=adjust?"Record movement":item?"Edit stock item":"Add stock item";
  const today=day(),week=day(7);
  const spent=(kind:string)=>money(movements.filter(m=>m.date===today&&m.kind===kind).reduce((sum,m)=>sum+m.value,0));
  const stats=[
    ["Stock value",money(stock.reduce((sum,s)=>sum+s.qty*s.cost,0)),"Across "+stock.length+" stock items"],
    ["Low stock",stock.filter(s=>status(s)==="Low stock").length,stock.filter(s=>!s.qty).length+" out of stock"],
    ["Expiring soon",stock.filter(s=>s.qty>0&&s.expiry>=today&&s.expiry<=week).length,"Within 7 days"],
    ["Today’s usage",spent("Usage"),"Wastage "+spent("Wastage")]
  ] as const;
  function open(i:number,movement=false) {
    dialog.current?.querySelector("form")?.reset();
    setError("");setEditing(i);setAdjust(movement);
    dialog.current?.showModal();
  }
  function submit(data:FormData) {
    const get=(key:string)=>String(data.get(key)??"").trim();
    let row:Stock={name:get("name"),category:get("category"),unit:get("unit"),qty:Number(get("qty")),
      min:Number(get("min")),cost:Number(get("cost")),expiry:get("expiry")};
    let history=movements;
    if(adjust){
      const kind=get("kind"), qty=row.qty;
      if(kind!=="Received"&&qty>item.qty)return setError("Quantity exceeds stock on hand.");
      row={...item,qty:Number((item.qty+(kind==="Received"?qty:-qty)).toFixed(3))};
      history=[{name:item.name,unit:item.unit,kind,qty,value:qty*item.cost,date:today,time:orderTime(),source:"Stock items"},...movements];
    }else{
      if(!row.name||!row.category||!row.unit)return setError("Enter an item, category and unit.");
      if(stock.some((s,i)=>i!==editing&&s.name.toLowerCase()===row.name.toLowerCase()))return setError("This item already exists.");
      const change=row.qty-(item?.qty??0);
      if(change)history=[{name:row.name,unit:row.unit,kind:item?"Adjustment":"Opening stock",qty:Number(change.toFixed(3)),value:change*row.cost,date:today,time:orderTime(),source:"Stock items"},...movements];
    }
    if(save({stock:item?stock.map((s,i)=>i===editing?row:s):[row,...stock],movements:history})){
      if(!item)setNumber(1);
      dialog.current?.close();
    }
  }
  const current=Math.min(number,Math.max(1,Math.ceil(stock.length/8)));
  const visible=stock.slice((current-1)*8,current*8);
  if(page==="Movements")return <Movements stock={stock} movements={movements} save={save}/>;
  if(page==="Purchases"||page==="Suppliers")return <Procurement email={user.email} stock={stock} suppliersPage={page==="Suppliers"}/>;
  if(page==="Recipes")return <Recipes email={user.email}/>;
  return <div className="orders-view stock-view">
    <div className="dash-title"><div><h1>Inventory</h1><p>Stock, consumption, expiry, wastage and recipe-linked ingredient deduction.</p></div>
      <button className="primary" onClick={()=>open(-1)}>Add stock item<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    </div>
    <div className="stats">{stats.map(([label,value,note],i)=><article className="panel" key={label}>
      <span className="metric-icon"><svg aria-hidden viewBox="0 0 24 24"><path d={icons[i]}/></svg></span>
      <p>{label}</p><strong>{value}</strong><b>{note}</b>
    </article>)}</div>
    <div className="stock-tabs">{tabs.map(([tab,label])=><Link key={tab} href={route(tab)} aria-current={tab===page?"page":undefined}>{label}</Link>)}</div>
    <section className="panel register">
      <div className="register-title"><h2>Stock inventory · Planned module</h2><button onClick={()=>download(stock)}>Export stock</button></div>
      <div className="order-scroll"><table><thead><tr>{[...columns,"Actions"].map(col=><th key={col}>{col}</th>)}</tr></thead>
        <tbody>{visible.map((s,i)=>{
          const index=(current-1)*8+i;
          return <tr key={index}>{cells(s).map((v,j)=><td key={j}>{j===6?<span className={"pill "+(v==="In stock"?"Paid":v==="Low stock"?"Pending":"Cancelled")}>{v}</span>:v}</td>)}
            <td><RowActions label={"Actions for "+s.name}>
              <button onClick={()=>open(index)}>Edit stock item</button>
              <button onClick={()=>open(index,true)}>Record movement</button>
            </RowActions></td>
          </tr>;
        })}</tbody>
      </table></div>
      <footer>Showing {visible.length} records · Page {current}
        {stock.length>8&&<div><button disabled={current===1} onClick={()=>setNumber(current-1)}>Previous</button>
          <button disabled={current*8>=stock.length} onClick={()=>setNumber(current+1)}>Next</button></div>}
      </footer>
    </section>
    <dialog ref={dialog} aria-label={title}>
      <div className="dialog-title"><h2>{title}</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form key={title+editing} onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
        {adjust?<><p>{item.name} · {item.qty} {item.unit} on hand</p>
          <label>Movement<select name="kind"><option>Received</option><option>Usage</option><option>Wastage</option></select></label></>:<>
          <label>Item name<input required name="name" defaultValue={item?.name} placeholder="Enter stock item name"/></label>
          <label>Category<input required name="category" defaultValue={item?.category} placeholder="Enter category"/></label>
          <label>Unit<input required name="unit" defaultValue={item?.unit} placeholder="Enter measurement unit"/></label>
          <label>Minimum level<input required type="number" min="0" step=".001" name="min" defaultValue={item?.min}/></label>
          <label>Unit cost (₹)<input required type="number" min="0" step=".01" name="cost" defaultValue={item?.cost}/></label>
          <label>Expiry date<input type="date" name="expiry" defaultValue={item?.expiry}/></label>
        </>}
        <label>{adjust?"Quantity":"On hand"}<input required type="number" min={adjust?.001:0} step=".001" name="qty" defaultValue={adjust?undefined:item?.qty}/></label>
        {error&&<p role="alert">{error}</p>}
        <button className="primary">Save changes</button>
      </form>
    </dialog>
  </div>;
}
