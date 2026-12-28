"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { currentProfile, signOut, type Profile } from "@/lib/demoAuth";
import "./dashboard.css";
import { defaultFloor, tableStatus } from "./floor";

const icons = {
  Dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Tables: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Orders: "M4 7h16l1 14H3L4 7z M8 9V6a4 4 0 0 1 8 0v3",
  Menu: "M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H3z M21 4h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h6z",
  Kitchen: "M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M3 22h18 M7 2v2 M12 2v2",
  Inventory: "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",
  Billing: "M3 5h18v14H3z M3 10h18 M6 15h5",
  Customers: "M5 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8",
  Staff: "M5 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8",
  Reports: "M4 20V9 M10 20V4 M16 20V12 M22 20H2",
  Performance: "M2 12h5l3-7 4 14 3-7h5",
  Notifications: "M5 16h14l-2-4V8a5 5 0 0 0-10 0v4z M10 20h4",
  Settings: "M12 2l2 3 4-1 2 4-2 3 2 3-2 4-4-1-2 3-2-3-4 1-2-4 2-3-2-3 2-4 4 1z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8",
  Search: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M15 15l6 6",
  Plus: "M12 4v16 M4 12h16",
  Toggle: "M3 6h18M3 12h18M3 18h18",
};
import { groups, pages, route, type PageName } from "./routes";
import { Notifications, useInbox } from "./Notifications";
import { categories, ModuleView } from "./Modules";
import { useSaved, type Order, type Settlement, money } from "./store";

const baseOrders: Order[] = [
  { id: 1042, customerId:"sample-a", customer:"Customer A", visitDate:"2026-12-26", table: "T06", type: "Dine-in", amount: 846.30, prices:[199,179,229], tax:40.30, created:"16:24", status: "Preparing", items: ["2 × Apple juice","1 × Cappuccino","1 × Banana shake"] },
  { id: 1041, table: "T12", type: "QR order", amount: 1240, items:["2 × Paneer tikka","Note: No onion · priority"], status: "Ready", created:"16:20", waiter:"Meera Das" },
  { id: 1040, table: "Guest", type: "Walk-in", amount: 536, status: "Paid", created:"16:15", waiter:"Ravi Sen" },
  { id: 1039, table: "Guest", type: "Takeaway", amount: 499, items:["1 × Chicken biryani"], status: "Confirmed", created:"16:10", waiter:"Counter" },
  { id: 1038, table: "T03", type: "Dine-in", amount: 1665, status: "Served", created:"16:05" },
  { id: 1037, table: "T21", type: "QR order", amount: 323, items:["2 × Cappuccino","Note: Extra hot"], status: "Pending", created:"15:57", waiter:"Ravi Sen" },
  { id: 1036, table: "T11", type: "Dine-in", amount: 949, status: "Cancelled", created:"15:48", waiter:"Meera Das" },
  { id: 1035, table: "Guest", type: "Walk-in", amount: 795, status: "Completed", created:"15:39", waiter:"Counter" },
  { id:1034, table:"T02", type:"Dine-in", amount:627.90, prices:[299], tax:29.90, status:"Confirmed", created:"15:38", items:["2 × Paneer tikka","Note: No onion · priority"] },
  { id:1033, table:"T10", type:"Dine-in", amount:366.45, prices:[349], tax:17.45, status:"Preparing", created:"15:37", items:["1 × Chicken biryani"] },
  { id:1032, table:"T19", type:"Dine-in", amount:375.90, prices:[179], tax:17.90, status:"Preparing", created:"15:36", items:["2 × Cappuccino","Note: Extra hot"] },
  { id:1031, table:"Guest", type:"Takeaway", amount:166.95, prices:[159], tax:7.95, status:"Ready", created:"15:35", items:["1 × Brownie"] },
  { id:1030, table:"T15", type:"Dine-in", amount:375.90, prices:[179], tax:17.90, status:"Ready", created:"15:34", items:["2 × Cappuccino","Note: Extra hot"] },
];
const initials = (name: string) => name.trim().split(/\s+/).slice(0,2).map(word => word[0]).join("").toUpperCase();

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 24 24" aria-hidden><path d={icons[name]} /></svg>;
}

export default function DashboardPage({ page }: { page: PageName }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => {
    function check() {
      const user = currentProfile();
      setProfile(user);
      if (!user) router.replace("/login");
    }
    check();
    window.addEventListener("storage", check);
    window.addEventListener("pageshow", check);
    return () => {
      window.removeEventListener("storage", check);
      window.removeEventListener("pageshow", check);
    };
  }, [router]);
  return profile ? <Workspace page={page} key={profile.email} user={profile} /> : <main className="p-8">Checking demo session…</main>;
}

function Revenue() {
  const [week, setWeek] = useState("This week");
  const values = week === "This week" ? [28800,42000,31800,48000,38400,55200,48650] : [21000,35500,30800,39000,40500,44500,38900];
  return (
    <section className="panel revenue">
      <select aria-label="Revenue period" value={week} onChange={e => setWeek(e.target.value)}>
        <option>This week</option><option>Last week</option>
      </select>
      <h2>Revenue overview</h2><p>Gross sales · 7-day performance</p>
      <div className="plot">
        {["₹60k","₹40k","₹20k","₹0"].map((label,i) => <div className="axis" key={label} style={{top: i * 100 / 3 + "%"}}><span>{label}</span></div>)}
        {values.map((value,i) => {
          const day = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][i];
          return <div className="bar" key={day} tabIndex={0} aria-label={day + " " + money(value)} data-value={money(value)} style={{height: value / 600 + "%"}}><span>{day}</span></div>;
        })}
      </div>
    </section>
  );
}

function OrderTable({ orders }: { orders: Order[] }) {
  return <div className="order-scroll"><table>
    <thead><tr>{["Order ID","Table","Type","Amount","Status"].map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{orders.map(order => <tr key={order.id}>
      <td><Link href={"/dashboard/orders?order="+order.id}>#{order.id}</Link></td><td>{order.table}</td><td>{order.type}</td><td>{money(order.amount)}</td>
      <td><span className={"pill " + order.status}>{order.status}</span></td>
    </tr>)}</tbody>
  </table></div>;
}

function Workspace({ user, page }: { user: Profile; page: PageName }) {
  const router = useRouter();
  const [floor,saveFloor]=useSaved(user.email,"floor",defaultFloor);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(()=>{
    function focusSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==="k" && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown",focusSearch);
    return ()=>window.removeEventListener("keydown",focusSearch);
  },[]);
  const tablesPage = page === "Tables";
  const [timing,saveTiming] = useSaved<Record<number,Record<string,number>>>(user.email,"kitchen-times",{});
  const [status, saveStatus] = useSaved<Record<number,string>>(user.email,"status",{});
  const [settlements,saveSettlements]=useSaved<Record<number,Settlement>>(user.email,"settlements",{});
  const [methods, saveMethods] = useSaved<Record<number,string>>(user.email,"payments",{});
  const [profile] = useSaved<Record<string,string>>(user.email,"profile",{});
  const outlet = profile["Restaurant name"] || user.restaurant;
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState("");
  const [added, saveOrders] = useSaved<Order[]>(user.email,"orders",[]);
  const orders = [...added, ...baseOrders.filter(o=>!added.some(a=>a.id===o.id))]
    .filter(o=>!o.archived).map(o => ({...o, table:floor.assignments[o.id]?.table??o.table,
      waiter:floor.assignments[o.id]?.waiter??o.waiter??"Ankit Roy",
      payment:settlements[o.id], status:o.status==="Cancelled"?o.status:settlements[o.id]?"Paid":status[o.id]??o.status}))
    .filter(o=>page==="Orders" || page==="Billing" || !["Cancelled","Completed"].includes(o.status));
  const inbox=useInbox(user.email,orders,added);
  const params=useSearchParams();
  const orderId=params.get("order");
  const customerProfile=page==="Customers"&&params.has("profile");
  const detail = page === "Orders" && orders.some(order=>order.id===Number(orderId));
  const parent = customerProfile?"Customers":page === "Item editor" ? "Menu" : detail || page === "New order" ? "Orders" : categories.find(group=>group.slice(1).includes(page))?.[0];
  const nextId = Math.max(1042,...added.map(o=>o.id))+1;
  function saveTickets(changes:Order[]) {
    const list=[...changes,...added.filter(o=>!changes.some(c=>c.id===o.id))];
    return saveOrders(list.sort((a,b)=>b.id-a.id));
  }
  const paid = orders.filter(o => o.status === "Paid" && o.id !== 1040).reduce((sum,o)=>sum+(o.payment?.total??o.amount),0);
  const revenue = 48650 + paid;
  const cash = 17514 + orders.filter(o => o.status === "Paid").reduce((sum,o)=>sum+(o.payment?.cash??(methods[o.id]==="Cash"?o.amount:0)),0);
  const occupied = floor.tables.filter(t=>!["Available","Reserved"].includes(tableStatus(t,orders))).length;
  const preparing = orders.filter(o => o.status === "Preparing").length;
  const ready = orders.filter(o => o.status === "Ready").length;
  const operations = [
    ["Kitchen queue", preparing + " preparing · " + ready + " ready", (preparing + ready) + " active", "Preparing"],
    ["Waiter status", "6 on duty · 2 on break", "6 active", "Paid"],
    ["Attendance", "12 present · 1 late", "92%", "Paid"],
    ["Low stock", "Milk, paneer, lime", "3 alerts", "alert"],
  ];
  const stats = [
    ["Today’s revenue", money(revenue), "+12.8% vs yesterday"],
    ["Today’s orders", 120 + orders.length, "+" + (12 + orders.length) + " orders vs yesterday"],
    ["Active tables", occupied + " / " + floor.tables.length, Math.round(occupied * 100 / floor.tables.length) + "% occupied"],
    ["Average bill", money(Math.round(revenue / (120 + orders.length))), "+4.2% vs yesterday"],
  ];
  function open(name: string) {
    setDrawer(false);
    setQuery("");
    router.push(route(name));
  }
  const matches = [...pages, "New order"].filter(label => label.toLowerCase().includes(query.trim().toLowerCase()));
  const filteredOrders = orders.filter(o => ("#" + Object.values(o).join(" ")).toLowerCase().includes(query.trim().toLowerCase()));
  const avatar = <span className="avatar">{initials(user.name)}</span>;
  const logout = () => { signOut(); window.location.replace("/login"); };

  return <div className={tablesPage?"pos tables-page":"pos"}>
    {drawer && <button className="shade" aria-label="Close navigation" onClick={() => setDrawer(false)} />}
    <aside className={drawer ? "shown" : ""}>
      <Link href="/"><Image src="/brand/logo.png" unoptimized alt="InnServe home" width={185} height={42} /></Link>
      <nav>{Object.entries(groups).map(([group, items]) => <div key={group}>
        <h3>{group}</h3>
        {items.map(label => <button key={label} aria-current={label === (parent ?? page) ? "page" : undefined} onClick={() => open(label)}><Icon name={label} />{label}</button>)}
      </div>)}</nav>
      <button className="identity" onClick={() => open("Settings")}>
        {avatar}
        <span className="profile-info">
          <b>{user.name}</b>
          <small>{outlet}</small>
          <small className="role">{user.role}</small>
        </span>
      </button>
    </aside>
    <div className="workspace">
      <header>
        <button className="toggle" aria-label="Open navigation" onClick={() => setDrawer(true)}><Icon name="Toggle" /></button>
        <nav className="crumb" aria-label="Breadcrumb">
          <Link href="/dashboard">Workspace</Link>
          {parent && <><span aria-hidden>/</span><Link href={route(parent)}>{parent}</Link></>}
          <span aria-hidden>/</span>
          <span aria-current="page">{customerProfile?"Customer profile":detail ? "Order detail" : page==="Movements" ? "Stock movements" : page==="Purchases" ? "Purchasing" : page==="Location" ? "Staff location" : page}</span>
        </nav>
        <div className="lookup">
          <Icon name="Search" />
          <input ref={searchRef} aria-label="Search dashboard" type="search" placeholder="Search anything…" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => {if (e.key === "Escape") setQuery("");}} />
          {query && <div className="results">
            {matches.map(name => <button key={name} onClick={() => open(name)}>{name}</button>)}
            {filteredOrders.slice(0,5).map(o => <button key={o.id} onClick={() => {
              setQuery("");
              router.push("/dashboard/orders?order="+o.id);
            }}>#{o.id} · {o.table} · {o.status}</button>)}
            {!matches.length && !filteredOrders.length && <p>No matching modules or orders</p>}
          </div>}
        </div>
        <button className="bell" data-unread={inbox.unread} aria-label="Notifications" onClick={() => open("Notifications")}><Icon name="Notifications" /></button>
        <button className="manager" aria-label={user.role + " account"} onClick={() => open("Settings")}>{avatar}<span>{user.role}</span>⌄</button>
      </header>
      <main>
        {page === "Notifications" ? <Notifications {...inbox}/> : page !== "Dashboard" ? <ModuleView nextId={nextId} saveTickets={saveTickets} floor={floor} saveFloor={saveFloor} page={page} user={user} orders={orders} logout={logout}
          newOrder={table => router.push(route("New order") + (table ? "?table=" + encodeURIComponent(table) : ""))}
          timing={timing} settle={(id,payment)=>{
            if(payment)return saveSettlements({...settlements,[id]:payment});
            if(!saveStatus({...status,[id]:"Served"}))return;
            const remaining={...settlements};
            delete remaining[id];
            return saveSettlements(remaining);
          }}
          update={(id,value,method) => {
            if (method) saveMethods({...methods,[id]:method});
            if (saveStatus({...status, [id]:value})) {
              saveTiming({...timing,[id]:{...timing[id],[value]:Date.now()}});
            }
          }}
          chart={<Revenue />} /> : <>
        <div className="dash-title"><div><h1>Dashboard</h1><p>{new Date().toLocaleDateString("en-GB", { dateStyle: "full" })} · Illustrative outlet data</p></div>
          <button className="primary" onClick={() => open("New order")}>New order <Icon name="Plus" /></button>
        </div>
        <div className="stats">{stats.map(([label,value,change]) => <article key={label} className="panel"><p>{label}</p><strong>{value}</strong><b>{change}</b></article>)}</div>
        <div className="dash-grid">
          <Revenue />
          <section className="panel"><h2>Live operations</h2><p>Real-time service overview</p>
            {operations.map(([label,desc,count,color]) => <div className="op" key={label}><div><b>{label}</b><p>{desc}</p></div><span className={"pill " + color}>{count}</span></div>)}
          </section>
          <section className="panel recent"><h2>Recent orders</h2><OrderTable orders={orders.slice(0,3)} /></section>
          <section className="panel payments"><h2>Payment mix</h2><p>{money(revenue)} collected today</p>
            <div className="mix" style={{background: "linear-gradient(to right, var(--green) " + (100 - cash * 100 / revenue) + "%, var(--bright) 0)"}} />
            <div className="op"><span>Online / UPI / Card</span><b>{money(revenue-cash)}</b></div>
            <div className="op"><span>Cash</span><b>{money(cash)}</b></div>
            <strong>Cancelled orders · 4</strong>
          </section>
        </div>
        </>}
      </main>
    </div>

  </div>;
}
