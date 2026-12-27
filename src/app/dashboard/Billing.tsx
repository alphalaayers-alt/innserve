import { useRef,useState } from "react";
import { useRouter,useSearchParams } from "next/navigation";
import type { Props } from "./Modules";
import { Stats,Mark } from "./InventoryUI";
import { closed,money,orderTime,type Order } from "./store";
import "./orders.css";
import "./billing.css";

const fixed=(n:number)=>"₹"+n.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
const state=(o:Order)=>o.status==="Cancelled"?"Cancelled":closed(o)?"Paid":"Pending";
const amount=(o:Order)=>o.payment?.total??o.amount;
const featured=[1042,1041,1038,1036,1035];
const rank=(o:Order)=>o.id>1042?-o.id:featured.includes(o.id)?featured.indexOf(o.id):10;
const cardIcon="M3 5h18v14H3zM3 10h18";

export function Billing(props:Props) {
  const {orders,nextId,saveTickets}=props;
  const router=useRouter();
  const id=Number(useSearchParams().get("order"));
  const bills=[...orders].sort((a,b)=>rank(a)-rank(b));
  const selected=Math.max(0,bills.findIndex(o=>o.id===id));
  const page=Math.floor(selected/5);
  const visible=bills.slice(page*5,page*5+5);
  const bill=bills[selected];
  const create=useRef<HTMLDialogElement>(null);
  function select(id:number){router.push("/dashboard/billing?order="+id,{scroll:false})}
  const pending=bills.filter(o=>!closed(o));
  const payments=bills.filter(o=>state(o)==="Paid");
  const discounts=payments.reduce((sum,o)=>sum+(o.payment?.discount??0),0);
  const collected=payments.reduce((sum,o)=>sum+amount(o),0);
  // The illustrative shift includes earlier payments outside the demo register.
  const cards:[string,string|number,string,string][]=[
    ["Pending bills",pending.length,money(pending.reduce((sum,o)=>sum+o.amount,0))+" to collect",cardIcon],
    ["Paid today",96+payments.length,money(47319+collected)+" collected","M4 12l5 5L20 6"],
    ["Discounts",money(1250+discounts),"5% avg discount","M2 12h5l3-8 4 16 3-8h5"],
    ["Split payments",12+payments.filter(o=>o.payment?.method==="Split").length,"UPI + cash/card",cardIcon]
  ];
  return <div className="orders-view billing-view">
    <div className="dash-title"><div><h1>Billing</h1><p>Generate, preview, print and settle restaurant bills with flexible payment methods.</p></div>
      <button className="primary" onClick={()=>create.current?.showModal()}>New bill<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></button>
    </div>
    <Stats cards={cards}/>
    {bill&&<SettlementForm key={bill.id+"-"+state(bill)} {...props} bill={bill}>
      <div className="bill-list">
        <div className="order-scroll"><table>
          <thead><tr>{["Bill / order","Table","Total","Status"].map(label=><th key={label}>{label}</th>)}</tr></thead>
          <tbody>{visible.map(o=><tr key={o.id} onClick={()=>select(o.id)}>
            <td><button aria-pressed={bill.id===o.id}>INV-{o.id}</button></td>
            <td>{o.table}</td><td>{Number.isInteger(amount(o))?money(amount(o)):fixed(amount(o))}</td>
            <td><span className={"pill "+state(o)}>{state(o)}</span></td>
          </tr>)}</tbody>
        </table></div>
        <footer>Showing {visible.length} records · Page {page+1}
          {bills.length>5&&<div>
            <button aria-label="Previous invoices" disabled={!page} onClick={()=>select(bills[page*5-5].id)}>‹</button>
            <button aria-label="Next invoices" disabled={!bills[page*5+5]} onClick={()=>select(bills[page*5+5].id)}>›</button>
          </div>}
        </footer>
      </div>
    </SettlementForm>}
    <dialog ref={create} aria-label="New bill">
      <div className="dialog-title"><h2>New bill</h2><button aria-label="Close" onClick={()=>create.current?.close()}>×</button></div>
      <form onSubmit={e=>{
        e.preventDefault();
        const data=new FormData(e.currentTarget);
        const price=Number(data.get("price")),tax=Math.round(price*Number(data.get("gst")))/100;
        if(saveTickets([{id:nextId,items:["1 × "+String(data.get("item")).trim()],prices:[price],tax,
          table:"Guest",type:"Walk-in",amount:Math.round((price+tax)*100)/100,created:orderTime(),status:"Served",waiter:"Counter"}])){
          e.currentTarget.reset();create.current?.close();select(nextId);
        }
      }}>
        <label>Bill description<input name="item" placeholder="Enter item or service" required pattern=".*\S.*"/></label>
        <label>Subtotal (₹)<input name="price" type="number" min=".01" step=".01" required/></label>
        <label>GST (%)<input name="gst" type="number" min="0" max="100" step=".01" required defaultValue="5"/></label>
        <button className="primary">Create bill</button>
      </form>
    </dialog>
  </div>;
}

function SettlementForm({bill,settle,user,children}:Props & {bill:Order;children:React.ReactNode}) {
  const router=useRouter();
  const preview=useRef<HTMLDialogElement>(null);
  const reopen=useRef<HTMLDialogElement>(null);
  const locked=closed(bill);
  const [method,setMethod]=useState(bill.payment?.method??(locked?"":bill.amount>=.02?"Split":"Cash"));
  const [discount,setDiscount]=useState(String(bill.payment?.discount??0));
  const gross=Math.round(bill.amount*100);
  const total=gross-Math.round(Number(discount)*100);
  const initial=gross>50000?50000:Math.floor(gross/2);
  const [upi,setUpi]=useState((bill.payment?.upi??initial/100).toFixed(2));
  const [cash,setCash]=useState((bill.payment?.cash??(gross-initial)/100).toFixed(2));
  function changeSplit(value:string,first:boolean){
    const other=Math.max(0,total-Math.round(Number(value)*100));
    (first?setUpi:setCash)(value);
    (first?setCash:setUpi)((other/100).toFixed(2));
  }
  const invalid=method==="Split"&&(!Number(upi)||!Number(cash)||Math.round(Number(upi)*100)+Math.round(Number(cash)*100)!==total);
  const lines=bill.items?.filter(s=>!s.startsWith("Note:"))??[];
  const count=lines.reduce((n,line)=>n+Number(line.match(/^(\d+) ×/)?.[1]??1),0);
  const summary=<div className="bill-summary">
    <dl>{[["Subtotal",fixed(bill.amount-(bill.tax??0))],["Discount",fixed(Number(discount))],["GST",fixed(bill.tax??0)]].map(([key,value])=>
      <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
    <div className="collect"><span>{locked?state(bill):"Total to collect"}</span><strong>{fixed(Math.max(0,total)/100)}</strong></div>
  </div>;
  return <div className="billing-columns">
    <section className="panel invoice-picker">
      <h2>Pending bills</h2><p>Select an order to settle</p>
      {children}
      <div className="bill-tools">
        <button onClick={()=>preview.current?.showModal()}>Preview / print bill</button>
        <button disabled={state(bill)==="Cancelled"} onClick={()=>locked?reopen.current?.showModal():router.push("/dashboard/orders?order="+bill.id)}>Reopen / correct bill</button>
      </div>
    </section>
    <form className="panel settlement" onSubmit={e=>{
      e.preventDefault();
      if(locked||invalid||total<1)return;
      settle(bill.id,{method,discount:Number(discount),total:total/100,upi:method==="Split"?Number(upi):method==="UPI"?total/100:0,
        cash:method==="Split"?Number(cash):method==="Cash"?total/100:0});
    }}>
      <h2>{locked?state(bill):"Settle"} invoice #{bill.id}</h2>
      <p>{bill.table.replace(/^T(?=\d)/,"Table ")} · {bill.type}{count>0&&" · "+count+(count===1?" item":" items")}</p>
      <fieldset disabled={locked}>
        <label>Discount
          <select value={discount} onChange={e=>{
            const value=e.target.value;
            setDiscount(value);
            const remaining=gross-Math.round(Number(value)*100);
            const first=Math.min(initial,remaining>initial?initial:Math.floor(remaining/2));
            setUpi((first/100).toFixed(2));setCash(((remaining-first)/100).toFixed(2));
          }}>
            <option value="0">No discount</option>
            {[5,10,15,20].map(percent=><option key={percent} value={Math.round(gross*percent/100)/100}>{percent}% discount</option>)}
          </select>
        </label>
        <div className="method-label">Payment method</div>
        <div className="bill-methods">{["Cash","UPI","Card","Split"].map(m=>
          <button type="button" key={m} aria-pressed={method===m} onClick={()=>setMethod(m)}>{m}</button>)}</div>
        {method==="Split"&&<div className="split-inputs">{["UPI","Cash"].map((label,i)=><label key={label}>{label} amount
          <span>₹<input type="number" step=".01" required min=".01" max={(total-1)/100} value={i?cash:upi} onChange={e=>changeSplit(e.target.value,!i)}/></span>
        </label>)}</div>}
      </fieldset>
      {invalid&&<p role="alert">Both payment amounts must be positive and add up to the total.</p>}
      {summary}
      {locked?<button type="button" className="primary" onClick={()=>preview.current?.showModal()}>Preview bill<Mark arrow/></button>:
        <button className="primary" disabled={invalid}>Confirm payment<Mark/></button>}
    </form>
    <dialog ref={preview} className="bill-preview" aria-label="Bill preview">
      <div className="dialog-title"><h2>{user.restaurant}</h2><button aria-label="Close" onClick={()=>preview.current?.close()}>×</button></div>
      <p>INV-{bill.id} · {bill.table} · {bill.type} · {state(bill)}</p>
      {lines.map((line,i)=><div className="op" key={i}>{line}
        {bill.prices?.[i]!=null&&<b>{fixed(bill.prices[i]*Number(line.match(/^(\d+) ×/)?.[1]??1))}</b>}
      </div>)}
      {summary}
      <p>{method==="Split"?"UPI "+fixed(Number(upi))+" · Cash "+fixed(Number(cash)):method}</p>
      <button className="primary" onClick={()=>window.print()}>Print bill</button>
    </dialog>
    <dialog ref={reopen} aria-label="Reopen bill">
      <h2>Reopen INV-{bill.id}?</h2><p>This removes the recorded demo payment and returns the invoice to pending.</p>
      <div className="bill-tools"><button onClick={()=>reopen.current?.close()}>Cancel</button>
        <button onClick={()=>settle(bill.id)}>Reopen bill</button></div>
    </dialog>
  </div>;
}
