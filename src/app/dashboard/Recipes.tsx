import { useState } from "react";
import { useCatalog } from "./catalog";
import { defaultRecipes } from "./Directory";
import { useSaved } from "./store";
import { Heading,Grid,Stats,Mark } from "./InventoryUI";

const blank=["","","",""];
const rupees=(n:number)=>"₹"+n.toFixed(2);
function ingredients(row:string[]) {
  if(!row.length)return [[...blank]];
  if(row.length===4)return [[row[1],"1","serving",row[2]]];
  return Array.from({length:(row.length-4)/4},(_,i)=>row.slice(4+i*4,8+i*4));
}
export function Recipes({email}:{email:string}) {
  const [recipes,save]=useSaved(email,"Recipes",defaultRecipes);
  const [menu]=useCatalog(email);
  const [index,setIndex]=useState(recipes.length?0:-1);
  const [draft,setDraft]=useState(recipes[0]??[]);
  const [rows,setRows]=useState(()=>ingredients(recipes[0]??[]));
  const [message,setMessage]=useState("");
  function select(i:number){
    setIndex(i);setDraft(recipes[i]??[]);setRows(ingredients(recipes[i]??[]));setMessage("");
  }
  const name=draft[0]??"";
  const price=Number(draft[3]||0);
  const cost=rows.reduce((v,r)=>v+Number(r[3]),0);
  const margin=price?(price-cost)*100/price:0;
  const linked=menu.filter(item=>recipes.some(r=>r[0]===(item[10]||item[0]))).length;
  const avg=recipes.reduce((n,r)=>n+(Number(r[3])?100*Number(r[2])/Number(r[3]):0),0)/(recipes.length||1);
  function submit(){
    if(!name.trim()||recipes.some((r,i)=>i!==index&&r[0].toLowerCase()===name.trim().toLowerCase()))return setMessage("Enter a unique recipe name.");
    const next=[name.trim(),rows.map(r=>r[0]).join(" · "),cost.toFixed(2),draft[3],...rows.flat()];
    if(save(index<0?[next,...recipes]:recipes.map((r,i)=>i===index?next:r))){
      setIndex(Math.max(0,index));setDraft(next);setMessage("Recipe saved.");
    }
  }
  return <div className="orders-view inv-page">
    <Heading title="Recipes" description="cost food and drink recipes and deduct ingredients when sold." action="Create recipe" run={()=>select(-1)}/>
    <Stats cards={[
      ["Recipes",recipes.length,linked+" linked to menu","M12 6Q8 3 3 5v14q5-2 9 1 4-3 9-1V5q-5-2-9 1v14"],
      ["Avg. food cost",avg.toFixed(1)+"%","Target < 32%","M2 12h5l3-8 4 16 3-8h5"],
      ["Gross margin",(100-avg).toFixed(1)+"%","Illustrative","M5 20v-5m6 5V9m6 11V4"],
      ["Unlinked items",menu.length-linked,"Set up recipe mapping","M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 20h4"]
    ]}/>
    <form className="inv-split recipe-layout" onSubmit={e=>{e.preventDefault();submit()}}>
      <section className="panel recipe-editor">
        <select className="recipe-picker" aria-label="Select recipe" value={index} onChange={e=>select(Number(e.target.value))}>
          <option value={-1}>New recipe</option>{recipes.map((r,i)=><option key={i} value={i}>{r[0]}</option>)}
        </select>
        <p>{/mojito|cappuccino/i.test(name)?"Beverage recipe":"Recipe"} · 1 serving</p>
        <div className="recipe-fields">
          <label>Menu item<input required list="recipe-items" value={name} placeholder="Enter menu item" onChange={e=>{
            const value=e.target.value;
            const item=menu.find(r=>r[0]===value);
            setDraft([value,"","",item?.[2]??draft[3]??""]);setMessage("");
          }}/></label>
          <datalist id="recipe-items">{menu.map(r=><option key={r[0]} value={r[0]}/>)}</datalist>
          <label>Selling price (₹)<input required type="number" min=".01" step=".01" placeholder="Enter price" value={draft[3]??""} onChange={e=>setDraft([name,"","",e.target.value])}/></label>
        </div>
        <Grid title="Ingredients" columns={["Ingredient","Quantity","Unit","Cost"]} count={rows.length}>
          {rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>
            {j===3&&"₹"}<input aria-label={["Ingredient","Quantity","Unit","Cost"][j]+" "+(i+1)} value={v} required
              type={j%2?"number":"text"} step={j===1?".001":".01"} min={j===1?".001":"0"} placeholder={["Name","Qty","Unit","Cost"][j]}
              onChange={e=>{setMessage("");setRows(rows.map((row,k)=>k===i?row.map((field,l)=>j===l?e.target.value:field):row))}}/>
            {j===3&&rows.length>1&&<button type="button" aria-label={"Remove ingredient "+(i+1)} onClick={()=>setRows(rows.filter((_,k)=>i!==k))}>×</button>}
          </td>)}</tr>)}
        </Grid>
        {message&&<p role="status">{message}</p>}
        <div className="recipe-buttons"><button type="button" className="inv-outline" onClick={()=>setRows([...rows,[...blank]])}>Add ingredient <span>＋</span></button>
          <button className="primary">Save recipe<Mark/></button></div>
      </section>
      <section className="inv-dark economics">
        <small>RECIPE ECONOMICS</small><strong>{rupees(price-cost)}</strong><p>Gross profit per serving</p>
        <dl>{[["Selling price",rupees(price)],["Ingredient cost",rupees(cost)],["Profit margin",margin.toFixed(1)+"%"]].map(([key,value])=>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        <progress aria-label="Profit margin" value={Math.max(0,margin)} max="100"/>
        <p>Automatic stock deduction is a planned workflow.</p>
      </section>
    </form>
  </div>;
}
