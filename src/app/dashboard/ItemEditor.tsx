import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { itemTypes, useCatalog } from "./catalog";
import { defaultRecipes } from "./Directory";
import { useSaved } from "./store";
import "./item-editor.css";

export function ItemEditor({email}:{email:string}) {
  const requested = useSearchParams().get("item");
  const [items,save] = useCatalog(email);
  const item = items.find(row=>row[0]===requested);
  if(requested!==null && !item) return <div className="panel">
    <h1>Item not found</h1><Link href="/dashboard/menu">Return to menu</Link>
  </div>;
  return <Editor key={requested} email={email} item={item} items={items} save={save}/>;
}

type EditorProps = {
  email:string;
  item?:string[];
  items:string[][];
  save:(rows:string[][])=>boolean|undefined;
};

function CategoryField({initial,options}:{initial:string;options:string[]}) {
  const [value,setValue]=useState(initial);
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(-1);
  const matches=options.filter(c=>c.toLowerCase().includes(value.trim().toLowerCase()));
  const expanded=open && matches.length>0;
  function choose(category:string) {
    setValue(category);
    setOpen(false);
    setActive(-1);
  }
  return <div className="item-category">
    <label htmlFor="item-category">Category</label>
    <input id="item-category" name="category" required maxLength={80} placeholder="Select or enter a category"
      role="combobox" aria-expanded={expanded} aria-autocomplete="list" autoComplete="off"
      aria-controls="menu-categories" aria-activedescendant={expanded && active>=0?"category-"+active:undefined}
      value={value} onClick={()=>setOpen(true)} onBlur={()=>{setOpen(false);setActive(-1)}}
      onChange={e=>{setValue(e.target.value);setOpen(true);setActive(-1)}}
      onKeyDown={e=>{
        if(e.key==="Escape"){setOpen(false);setActive(-1)}
        if(e.key==="Enter" && expanded && active>=0){e.preventDefault();choose(matches[active])}
        if(matches.length && (e.key==="ArrowDown"||e.key==="ArrowUp")){
          e.preventDefault();
          setOpen(true);
          const next=e.key==="ArrowDown"?(active+1)%matches.length:active<=0?matches.length-1:active-1;
          setActive(next);
          requestAnimationFrame(()=>document.getElementById("category-"+next)?.scrollIntoView({block:"nearest"}));
        }
      }}/>
    <div id="menu-categories" role="listbox" aria-label="Categories" hidden={!expanded}>
      {matches.map((c,i)=><div key={c} role="option" id={"category-"+i} aria-selected={i===active}
        onMouseDown={e=>e.preventDefault()} onClick={()=>choose(c)}>{c}</div>)}
    </div>
  </div>;
}

function Editor({email,item,items,save}:EditorProps) {
  const router=useRouter();
  const [recipes]=useSaved(email,"Recipes",defaultRecipes);
  const [name,category,price,status,type,rate,subcategory,tags,description,image,recipe,...sizes]=item??[];
  const [gst,setGst]=useState(rate??"");
  const [available,setAvailable]=useState(status!=="Sold out");
  const [photo,setPhoto]=useState(image??"");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [variants,setVariants]=useState(()=>Array.from({length:Math.max(2,sizes.length/2)},(_,i)=>({
    name:sizes[2*i]??"",price:sizes[2*i+1]??""
  })));
  async function upload(file:File) {
    setError("");
    setLoading(true);
    try {
      if(!["image/jpeg","image/png"].includes(file.type)) throw Error();
      const bitmap=await createImageBitmap(file);
      const scale=Math.min(1,800/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext("2d")!.drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      setPhoto(canvas.toDataURL("image/webp",.84));
    } catch { setError("Choose a valid PNG or JPG image."); }
    finally { setLoading(false); }
  }
  function submit(data:FormData) {
    const get=(key:string)=>String(data.get(key)??"").trim();
    if(!get("name") || !get("category"))return setError("Enter an item name and category.");
    if(items.some(row=>row!==item && row[0].toLowerCase()===get("name").toLowerCase()))
      return setError("An item with that name already exists.");
    const filled=variants.filter(v=>v.name.trim()||v.price);
    if(filled.some(v=>!v.name.trim()||!v.price))return setError("Enter a name and price for each variant.");
    const row=[get("name"),get("category"),get("price"),available?"Available":"Sold out",get("type"),gst,
      get("subcategory"),get("tags"),get("description"),photo,get("recipe"),...filled.flatMap(v=>[v.name.trim(),v.price])];
    if(save(item?items.map(old=>old===item?row:old):[row,...items])) router.replace("/dashboard/menu");
  }
  return <div className="item-editor">
    <div className="dash-title"><div><h1>Item editor</h1>
      <p>{item?"Edit":"Add"} a menu item, customisable sizes, taxes and stock-linked recipe.</p>
    </div></div>
    <form onPointerDownCapture={e=>e.currentTarget.dataset.keyboard="false"}
      onKeyDownCapture={e=>{if(e.key==="Tab")e.currentTarget.dataset.keyboard="true"}}
      onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
      <section className="panel">
        <div><h2>Item information</h2><p>Required information for your POS menu</p></div>
        <label>Item name<input name="name" placeholder="Enter your item name" required maxLength={80} defaultValue={name}/></label>
        <div className="item-pair">
          <CategoryField initial={category??""} options={Array.from(new Set(items.map(row=>row[1])))}/>
          <label>Subcategory<input name="subcategory" placeholder="Enter a subcategory" defaultValue={subcategory}/></label>
        </div>
        <label>Tags<input name="tags" placeholder="Separate tags with commas" defaultValue={tags}/></label>
        <label>Description<textarea name="description" placeholder="Describe your item" defaultValue={description}/></label>
        <div className="item-pair">
          <label>Selling price (₹)<input name="price" placeholder="Enter selling price" type="number" min=".01" step=".01" required defaultValue={price}/></label>
          <label>GST rate (%)<input type="number" placeholder="Enter GST rate" min="0" max="100" step=".01" required value={gst} onChange={e=>setGst(e.target.value)}/></label>
          {["CGST","SGST"].map(label=><label key={label}>{label}<input placeholder="Calculated from GST" readOnly value={gst===""?"":Number(gst)/2+"%"}/></label>)}
        </div>
        <div className="item-options">
          <button type="button" aria-pressed={available} onClick={()=>setAvailable(!available)}>{available?"Available":"Unavailable"}</button>
          <label>Type<select name="type" required defaultValue={type??""}>
            <option value="">Select type</option>{itemTypes.map(t=><option key={t}>{t}</option>)}
          </select></label>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={loading}>Save menu item<svg aria-hidden viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg></button>
      </section>
      <section className="panel">
        <div><h2>Item image</h2><p>Upload a menu photo</p></div>
        <label className="item-upload">
          <input type="file" aria-label="Upload image" accept="image/png,image/jpeg" disabled={loading}
            onChange={e=>{const file=e.target.files?.[0];if(file)upload(file);e.target.value=""}}/>
          {photo?<span role="img" aria-label="Item preview" style={{backgroundImage:"url("+photo+")"}}/>:
            <><svg aria-hidden viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"/></svg>
              <b>{loading?"Loading…":"Upload image"}</b><small>PNG / JPG · optional</small></>}
        </label>
        {photo && <button type="button" onClick={()=>setPhoto("")}>Remove image</button>}
        <div className="variant-heading"><h2>Beverage variants</h2><p>Sizes and bottle pricing</p></div>
        {variants.map((v,i)=><div key={i} className="item-pair">
          <label>Variant<input placeholder="Enter variant name" value={v.name} onChange={e=>setVariants(variants.map((r,j)=>i===j?{...r,name:e.target.value}:r))}/></label>
          <label>Price<input type="number" min=".01" step=".01" placeholder="Enter price" value={v.price}
            onChange={e=>setVariants(variants.map((r,j)=>i===j?{...r,price:e.target.value}:r))}/></label>
          {(v.name||v.price||i>1) && <button className="remove-size" type="button" aria-label={"Remove variant "+(i+1)}
            onClick={()=>setVariants(variants.filter((_,j)=>j!==i))}>×</button>}
        </div>)}
        <button type="button" className="add-size" onClick={()=>setVariants([...variants,{name:"",price:""}])}>Add variant <span>+</span></button>
        <div className="recipe-heading"><h3>Recipe link</h3><p>Optional inventory-based ingredient costing</p></div>
        <select name="recipe" aria-label="Link recipe" defaultValue={recipe??""}>
          <option value="">Select a recipe</option>
          {recipe&&!recipes.some(r=>r[0]===recipe)&&<option>{recipe}</option>}
          {recipes.map(([dish,,cost],i)=><option key={i} value={dish}>{dish} · ₹{cost}</option>)}
        </select>
      </section>
    </form>
  </div>;
}
