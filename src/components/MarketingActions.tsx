"use client";

import { useEffect,useRef,useState,type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";

export function track(event:string,position:string){
  const host=window as Window & {dataLayer?:Record<string,string>[]};
  (host.dataLayer??=[]).push({event,page:location.pathname,position});
}

export function DemoLink({position,children="Book a demo",quote=false,className="action"}:{
  position:string;children?:ReactNode;quote?:boolean;className?:string
}){
  return <Link className={className} href={quote?"/book-demo?plan=advanced":"/book-demo"} onClick={()=>track("demo_click",position)}>
    {children}{className.includes("action")&&<svg aria-hidden viewBox="0 0 24 24"><path d="M3 12h17 M14 6l6 6-6 6"/></svg>}
  </Link>;
}
export function WhatsApp({number}:{number:string}){
  return <a href={"https://wa.me/"+number} onClick={()=>track("whatsapp_click","contact")}>WhatsApp</a>;
}
export function Preview(){
  const dialog=useRef<HTMLDialogElement>(null);
  return <figure>
    <button className="zoom-preview" aria-label="Expand product preview" onClick={()=>dialog.current?.showModal()}>
      <picture>
        <source media="(max-width: 880px)" srcSet="/brand/ticket.jpg" width="350" height="141"/>
        <Image src="/brand/overview.jpg" width={1192} height={920} alt="InnServe dashboard and kitchen ticket preview" unoptimized priority/>
      </picture>
    </button>
    <figcaption>PRODUCT UI · ILLUSTRATIVE DATA · EXPAND ↗</figcaption>
    <dialog ref={dialog} className="preview-dialog" aria-label="Dashboard preview">
      <button onClick={()=>dialog.current?.close()}>Close ×</button>
      <div><Image className="expanded-ticket" src="/brand/ticket.jpg" width={350} height={141} alt="Ticket 1043 for two paneer tikkas with no onions" unoptimized/><Image src="/brand/overview.jpg" width={1192} height={920} alt="Sales, occupancy, kitchen queue and payment overview" unoptimized/></div>
    </dialog>
  </figure>;
}
const stages=[
  ["Take the order","At table 1, the team adds two paneer tikkas and a note for the cook. No onions.","order-note",388,688],
  ["Prepare the ticket","The kitchen sees the note on ticket #1043. The cook marks the dishes ready for service.","ticket",350,141],
  ["Split the bill","The ₹598 subtotal and ₹29.90 GST come to ₹627.90. One guest pays ₹500 by UPI and the other pays ₹127.90 in cash.","split-payment",485,585],
  ["Check the sale","The owner can now see the paid order, its table and the amount in Recent orders.","sale",714,256]
] as const;
export function Walkthrough(){
  const [index,setIndex]=useState(0);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    if(!playing)return;
    const timer=setTimeout(()=>{
      if(index===stages.length-1)setPlaying(false);
      else setIndex(index+1);
    },15000);
    return ()=>clearTimeout(timer);
  },[index,playing]);
  const [title,caption,image,width,height]=stages[index];
  return <section id="how">
    <small>HOW IT WORKS · SAMPLE ORDER #1043</small>
    <h2>Two paneer tikkas. No onions.</h2>
    <div className="walkthrough">
      <div>{stages.map(([label],i)=><button key={label} aria-pressed={index===i} onClick={()=>{setPlaying(false);setIndex(i)}}>
        <span>0{i+1}</span>{label}</button>)}
        <p aria-live="polite">{caption}</p>
        <button className="walk-play" onClick={()=>{if(!playing)setIndex(0);setPlaying(!playing)}}>
          {playing?"Stop walkthrough":"Play 60-second walkthrough"}
        </button>
      </div>
      <div className="walk-screen"><Image unoptimized src={"/brand/"+image+".jpg"} alt={title+" for order 1043"} width={width} height={height}/></div>
    </div>
  </section>;
}
