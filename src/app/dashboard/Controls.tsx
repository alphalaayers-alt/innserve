import type { ReactNode } from "react";
export function Summary({ values }: { values: [string, ReactNode, string][] }) {
  return <div className="stats">{values.map(([title,value,note])=>
    <article className="panel" key={title}><p>{title}</p><strong>{value}</strong><b>{note}</b></article>)}</div>;
}

export function Filters({ items, value, change }: {items: string[]; value: string; change: (s:string)=>void}) {
  return <div className="filters">{items.map(item=><button key={item} aria-pressed={value===item} onClick={()=>change(item)}>{item}</button>)}</div>;
}
