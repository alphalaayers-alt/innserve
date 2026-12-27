import { RowActions } from "./RowActions";
import Link from "next/link";
import { useRef, useState } from "react";
import { route } from "./routes";
import { itemTypes as types, useCatalog } from "./catalog";
import { money } from "./store";
import "./orders.css";
import "./menu.css";

const icons = [
  "M12 6Q8 3 3 5v14q5-2 9 1 4-3 9-1V5q-5-2-9 1v14",
  "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  "M4 12l5 5L20 6",
  "M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 20h4"
];
const drink = (row:string[])=>types.slice(2).includes(row[4]);
const headings = ["Item name","Category","Type","Price","GST","Availability","Actions"];
const unique = (rows:string[][])=>Array.from(new Set(rows.map(row=>row[1])));
const pageSize = 8;

export function Menu({email}:{email:string}) {
  const [items,save] = useCatalog(email);
  const [filter,setFilter] = useState("All items");
  const [category,setCategory] = useState("");
  const [query,setQuery] = useState("");
  const [page,setPage] = useState(1);
  const [bulk,setBulk] = useState(false);
  const [selected,setSelected] = useState<string[]>([]);
  const [error,setError] = useState("");
  const [deleting,setDeleting] = useState("");
  const confirmDelete = useRef<HTMLDialogElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const food = items.filter(row=>!drink(row));
  const drinks = items.filter(drink);
  const categories = unique(items);
  const available = items.filter(row=>row[3]==="Available").length;
  const cards = [
    ["Menu items",items.length,food.length+" food · "+drinks.length+" drinks"],
    ["Categories",categories.length,unique(food).length+" food · "+unique(drinks).length+" bar"],
    ["Available",available,Math.round(100*available/(items.length||1))+"% of catalog"],
    ["Unavailable",items.length-available,"Review availability"]
  ] as const;
  const matching = items.map((row,index)=>({row,index})).filter(({row})=>
    (filter==="All items" || drink(row)===(filter==="Bar & drinks")) &&
    (!category || category===row[1]) && row.slice(0,9).join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1,Math.ceil(matching.length/pageSize));
  const current = Math.min(page,pages);
  const visible = matching.slice((current-1)*pageSize,current*pageSize);
  const title = "Import menu";
  function openImport() {
    dialog.current?.querySelector("form")?.reset();
    setError("");
    dialog.current?.showModal();
  }
  function changeAvailability(names:string[],status:string) {
    if(save(items.map(row=>names.includes(row[0])?row.map((v,i)=>i===3?status:v):row))) {
      setSelected([]);
      setBulk(false);
    }
  }
  function submit(data:FormData) {
    const rows = String(data.get("csv")).trim().split(/\r?\n/).map(line=>line.split(",").map(v=>v.trim()));
    const names = new Set(items.map(row=>row[0].toLowerCase()));
    for(const row of rows) {
      const [name,,price,status,type,gst] = row;
      if(row.length!==6 || row.some(v=>!v) || !/^\d+(\.\d{1,2})?$/.test(price) || Number(price)<=0 ||
        !Number.isFinite(Number(price)) || !["Available","Sold out"].includes(status) ||
        !types.includes(type) || !/^\d+(\.\d{1,2})?$/.test(gst) || Number(gst)>100)
        return setError("Check each field, including price, availability, type and GST (0–100).");
      if(names.has(name.toLowerCase())) return setError(name+" is already in the menu.");
      names.add(name.toLowerCase());
    }
    if(!save([...rows,...items]))return;
    setSelected([]);
    setBulk(false);
    setPage(1);setCategory("");setFilter("All items");setQuery("");
    dialog.current?.close();
  }
  return <div className="orders-view menu-view">
    <div className="dash-title">
      <div><h1>Menu</h1><p>Manage food, drinks, categories, variants, GST and item availability.</p></div>
      <Link className="primary" href={route("Item editor")}>Add item<svg aria-hidden viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg></Link>
    </div>
    <div className="stats">{cards.map(([label,value,note],i)=><article className="panel" key={label}>
      <span className="metric-icon"><svg aria-hidden viewBox="0 0 24 24"><path d={icons[i]}/></svg></span>
      <p>{label}</p><strong>{value}</strong><b>{note}</b>
    </article>)}</div>
    <div className="order-filters">
      {["All items","Food","Bar & drinks"].map(label=><button key={label} aria-pressed={filter===label}
        onClick={()=>{setFilter(label);setCategory("");setPage(1);setQuery("")}}>{label}</button>)}
      <select aria-label="Categories" value={category} onChange={e=>{setCategory(e.target.value);setFilter("All items");setPage(1)}}>
        <option value="">Categories</option>{categories.map(c=><option key={c}>{c}</option>)}
      </select>
      <button aria-pressed={bulk} onClick={()=>{setBulk(!bulk);setSelected([])}}>{bulk?"Done":"Bulk edit"}</button>
      <button className="menu-import" onClick={openImport}>Import menu<svg aria-hidden viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
    </div>
    <section className="panel register">
      <div className="register-title"><h2>Menu catalog</h2>
        <input type="search" aria-label="Search menu" placeholder="Search menu" value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}}/>
        <button onClick={()=>{setBulk(!bulk);setSelected([])}}>{bulk?"Cancel":"Bulk actions"}</button>
      </div>
      {bulk && <div className="menu-bulk">{selected.length} selected
        {["Available","Sold out"].map(status=><button key={status} disabled={!selected.length}
          onClick={()=>changeAvailability(selected,status)}>Mark {status==="Available"?"available":"unavailable"}</button>)}
      </div>}
      <div className="order-scroll"><table>
        <thead><tr>{headings.map(label=><th key={label}>{label}</th>)}</tr></thead>
        <tbody>{visible.map(({row:[name,group,price,status,type,gst],index})=><tr key={index}>
          <td>{bulk && <input type="checkbox" aria-label={"Select "+name} checked={selected.includes(name)}
            onChange={e=>setSelected(e.target.checked?[...selected,name]:selected.filter(n=>n!==name))}/>}{name}</td>
          <td>{group}</td><td>{type}</td><td>{money(Number(price))}</td><td>{gst}%</td>
          <td><button disabled={bulk} aria-label={"Toggle availability of "+name} className={"pill "+(status==="Available"?"Paid":"Cancelled")}
            onClick={()=>changeAvailability([name],status==="Available"?"Sold out":"Available")}>{status==="Available"?"Available":"Unavailable"}</button></td>
          <td><RowActions label={"Actions for "+name} disabled={bulk}>
            <Link href={route("Item editor")+"?item="+encodeURIComponent(name)}>
              <svg aria-hidden viewBox="0 0 24 24"><path d="M4 16 16 4l4 4L8 20H4zM13 7l4 4"/></svg>
              Edit item
            </Link>
            <button onClick={()=>changeAvailability([name],status==="Available"?"Sold out":"Available")}>
              <svg aria-hidden viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d={status==="Available"?"M6 6l12 12":"m8 12 3 3 5-6"}/></svg>
              {status==="Available"?"Mark unavailable":"Mark available"}
            </button>
            <button className="delete-item" onClick={()=>{setDeleting(name);confirmDelete.current?.showModal()}}>
              <svg aria-hidden viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>
              Delete item
            </button>
          </RowActions></td>
        </tr>)}</tbody>
      </table></div>
      {!visible.length && <p className="no-orders">No matching menu items.</p>}
      <footer>Showing {visible.length} records · Page {current}
        {pages>1 && <div><button disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button>
          <button disabled={current===pages} onClick={()=>setPage(current+1)}>Next</button></div>}
      </footer>
    </section>
    <dialog className="menu-confirm" ref={confirmDelete} aria-labelledby="delete-title">
      <h2 id="delete-title">Delete item?</h2>
      <p>Remove <b>{deleting}</b> from the menu? Existing orders will keep this item.</p>
      <div>
        <button onClick={()=>confirmDelete.current?.close()}>Cancel</button>
        <button className="delete-item" onClick={()=>{
          const remaining=items.filter(row=>row[0]!==deleting);
          if(!save(remaining))return;
          if(!remaining.some(row=>row[1]===category))setCategory("");
          confirmDelete.current?.close();
        }}>Delete item</button>
      </div>
    </dialog>
    <dialog ref={dialog} aria-label={title} onClose={()=>setError("")}>
      <div className="dialog-title"><h2>{title}</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}>×</button></div>
      <form onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>

          <p>Use one comma-separated row per item without a header. Enter name, category, price, availability (Available or Sold out), type (Veg, Non-veg, Drink or 30ml/60ml) and GST percentage.</p>
          <label>CSV file<input type="file" accept=".csv" onChange={async e=>{
            const file=e.target.files?.[0];
            const input=e.target.form?.elements.namedItem("csv");
            if(file && input instanceof HTMLTextAreaElement) input.value=await file.text();
          }}/></label>
          <label>Menu rows<textarea required name="csv" placeholder="Iced tea,Beverages,149,Available,Drink,5"/></label>
        {error && <p role="alert">{error}</p>}
        <button className="primary">{title}</button>
      </form>
    </dialog>
    <Link className="qr-link" href="/customer/menu">Open customer QR menu →</Link>
  </div>;
}
