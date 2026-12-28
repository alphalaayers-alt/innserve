import Link from "next/link";
import { Stats } from "./InventoryUI";
import { route } from "./routes";
import { money } from "./store";
import "./orders.css";
import "./performance.css";

const waiters = [
  ["Ankit Roy",31,14520,"1m 42s","2m 10s","100%","On track"],
  ["Meera Das",28,12810,"2m 03s","2m 28s","96%","On track"],
  ["Ravi Sen",24,8230,"3m 15s","4m 12s","87%","Review"],
  ["Waiter 04",18,6720,"2m 30s","2m 54s","95%","On track"],
  ["Waiter 05",14,4480,"2m 18s","2m 40s","92%","On track"],
  ["Waiter 06",11,1890,"3m 50s","4m 00s","89%","Review"],
] as const;

const stages = [["Order claim",2],["Confirm",1],["Kitchen",14],["Serve",3],["Billing",2]] as const;

export function Performance() {
  return <div className="orders-view performance-view">
    <div className="dash-title"><div>
      <h1>Performance</h1>
      <p>Track waiter sales, service times, order handling, attendance and punctuality.</p>
    </div></div>
    <Stats cards={[
      ["Orders handled",waiters.reduce((sum,row)=>sum+row[1],0),"Across "+waiters.length+" waiters","M4 6h16v15H4zM8 10a4 4 0 0 0 8 0M6 6l2-3h8l2 3"],
      ["Average claim time","2m 18s","−14% vs last week","M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2"],
      ["Ready → served","2m 40s","Within target","M5 12l5 5L20 6"],
      ["Punctuality","92%","This week","M2 12h5l3-9 4 18 3-9h5"]
    ]}/>
    <section className="panel register">
      <div className="register-title"><h2>Waiter performance</h2><Link href={route("Reports")}>View report</Link></div>
      <div className="order-scroll" tabIndex={0} role="region" aria-label="Waiter performance">
        <table>
          <thead><tr>{["Waiter","Orders","Revenue","Avg bill","Claim time","Serve time","Attendance","Rating"].map(label=><th key={label}>{label}</th>)}</tr></thead>
          <tbody>{waiters.map(([name,orders,revenue,claim,serve,attendance,rating])=>
            <tr key={name}>
              <td>{name}</td><td>{orders}</td><td>{money(revenue)}</td><td>{money(Math.round(revenue/orders))}</td>
              <td>{claim}</td><td>{serve}</td><td>{attendance}</td>
              <td><span className={"pill "+(rating==="Review"?"Pending":"Paid")}>{rating}</span></td>
            </tr>
          )}</tbody>
        </table>
      </div>
    </section>
    <section className="panel service-timing">
      <h2>End-to-end timing</h2><p>Average per order</p>
      <ol>{stages.map(([stage,minutes])=><li key={stage} className={stage==="Kitchen"?"Preparing":"Paid"}>{stage} · {minutes}m</li>)}</ol>
    </section>
  </div>;
}
