import { Performance } from "./Performance";
import { ReportPage } from "./ReportPage";
import { StaffLocation } from "./StaffLocation";
import { Attendance } from "./Attendance";
import { Staff } from "./Staff";
import { Customers } from "./Customers";
import { Billing } from "./Billing";
import { Inventory } from "./Inventory";
import { Kitchen } from "./Kitchen";
import { ItemEditor } from "./ItemEditor";
import { Menu } from "./Menu";
import { NewOrder } from "./NewOrder";
import { Orders } from "./Orders";
import { Tables } from "./Tables";
import type { Floor } from "./floor";
import { Summary } from "./Controls";
import Link from "next/link";
import { type ReactNode } from "react";
import type { Profile } from "@/lib/demoAuth";
import { route, type PageName } from "./routes";
import { money, type Settlement, type Order } from "./store";
import { Configuration } from "./Configuration";
import { Directory } from "./Directory";
import "./modules.css";

export type Props = {
  nextId:number; saveTickets:(changes:Order[])=>boolean|undefined;
  floor: Floor; saveFloor: (floor:Floor)=>unknown;
  page: PageName; user: Profile; orders: Order[]; chart: ReactNode;
  newOrder: (table?: string) => void; logout: () => void;
  timing: Record<number,Record<string,number>>;
  settle: (id:number,payment?:Settlement)=>boolean|undefined;
  update: (id: number, status: string, method?: string) => void;
};

export const categories = [
  ["Inventory", "Movements", "Purchases", "Suppliers", "Recipes"],
  ["Staff", "Waiters", "Attendance", "Shifts", "Location"],
  ["Settings", "Roles", "System"],
];
const descriptions: Partial<Record<PageName,string>> = {
  Orders: "Follow each ticket from the floor to checkout.",
  Kitchen: "Coordinate preparation, pickup and table service.",
  Billing: "Review open bills and record demo payments in Indian rupees.",
  Reports: "Explore sales, collection trends and service volume.",
  Settings: "Configure outlet identity, tax, invoicing, payment and role permissions.",
  Roles: "Configure role-level permissions for this browser demo.",
  System: "Super admin · Illustrative service health and diagnostics.",
};

export function ModuleView(props: Props) {
  const { page, user, logout } = props;
  if (page==="Item editor") return <ItemEditor email={user.email}/>;
  if (page==="Menu") return <Menu email={user.email}/>;
  if (page==="Tables") return <Tables {...props}/>;
  if (page==="New order") return <NewOrder {...props}/>;
  if (page==="Kitchen") return <Kitchen {...props}/>;
  if (page==="Orders") return <Orders {...props}/>;
  const tabs = categories.find(list => list.includes(page));
  if(tabs===categories[0]) return <Inventory {...props}/>;
  if(page==="Performance")return <Performance/>;
  if(page==="Reports")return <ReportPage><Reports {...props}/></ReportPage>;
  if(page==="Location")return <StaffLocation email={user.email}/>;
  if(page==="Attendance")return <Attendance email={user.email}/>;
  if(page==="Staff")return <Staff email={user.email}/>;
  if(page==="Customers")return <Customers {...props}/>;
  if(page==="Billing")return <Billing {...props}/>;
  return <div className="module">
    <div className="dash-title">
      <div><h1>{page === "Roles" ? "Roles & permissions" : page}</h1>
        <p>{descriptions[page] ?? "Manage your outlet team · Illustrative data"}</p>
      </div>
      {page === "Settings" && <button className="outline" onClick={logout}>Log out</button>}
    </div>
    {tabs && tabs !== categories[2] && <div className="filters">{tabs.map(tab => <Link key={tab} aria-current={page === tab ? "page" : undefined} href={route(tab)}>{tab}</Link>)}</div>}
    {page==="Waiters" && <Link className="outline" href="/waiter">Open waiter workspace →</Link>}
    {tabs === categories[2] ? <Configuration {...props}/> :

      <Directory {...props}/>}
  </div>;
}

function Reports({chart,orders}:Props) {
  const total=orders.reduce((n,o)=>n+o.amount,0);
  return <>
    <Summary values={[["Gross sales",money(total),"Order register"],["Tickets",orders.length,"All channels"],["Average bill",money(Math.round(total/(orders.length||1))),"Per ticket"],["Payments",orders.filter(o=>o.status==="Paid").length,"Settled bills"]]}/>
    <div className="split">{chart}<section className="panel"><h2>Sales by channel</h2>
    {["Dine-in","Walk-in","QR order"].map(name=>{
      const amount=orders.filter(o=>o.type===name).reduce((n,o)=>n+o.amount,0);
      return <div key={name}><div className="op">{name}<b>{money(amount)}</b></div><progress max={total} value={amount}/></div>;
    })}</section></div>
    <section className="panel"><div className="row"><h2>Transaction export</h2>
      <a className="outline" download="innserve-orders.csv" href={"data:text/csv;charset=utf-8,"+encodeURIComponent(["Order,Table,Channel,Amount,Status",...orders.map(o=>[o.id,o.table,o.type,o.amount,o.status].join(","))].join("\n"))}>Download CSV ↓</a>
    </div></section>
  </>;
}
