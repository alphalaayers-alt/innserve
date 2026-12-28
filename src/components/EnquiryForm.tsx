"use client";

import { useRef,useState } from "react";
import Link from "next/link";
import { track,WhatsApp } from "./MarketingActions";
import { inbox,contactNumber,phoneLabel } from "./marketing";

export function EnquiryForm({quote,whatsappOnly}:{quote:boolean;whatsappOnly:boolean}){
  const [busy,setBusy]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");
  const request=useRef("");
  const locked=useRef(false);
  const started=useRef(false);
  const position=quote?"advanced":"demo";
  if(sent)return <div role="status" className="lead-card"><h2>Thanks, we received your request.</h2>
    <p>Our team will contact you to {quote?"discuss your quote":"arrange a walkthrough"}. No appointment has been scheduled yet.</p>
    <Link href="/">Back to InnServe →</Link></div>;
  return <form className="lead-card" onChange={()=>{
    if(!started.current){track("demo_start",position);started.current=true}
    request.current="";setError("");
  }} onSubmit={async e=>{
    e.preventDefault();
    if(locked.current)return;
    const form=new FormData(e.currentTarget);
    const phone=String(form.get("mobile"));
    if(!/^\+?[0-9 ()-]+$/.test(phone)||!/^\d{10,15}$/.test(phone.replace(/\D/g,""))){
      setError("Enter a mobile number with 10 to 15 digits.");return;
    }
    if(whatsappOnly){
      const labels:Record<string,string>={name:"Name",mobile:"Mobile",city:"City",outlet:"Outlet",outlets:"Outlet count",business:"Business",preferredTime:"Preferred time",language:"Language",requirements:"Requirements"};
      const lines=[quote?"Hello InnServe, please send me a custom quote.":"Hello InnServe, I’d like to arrange a demo."];
      for(const [key,value] of form.entries())if(String(value).trim())lines.push(labels[key]+": "+String(value).trim());
      track("whatsapp_click",position);
      window.open("https://wa.me/"+contactNumber+"?text="+encodeURIComponent(lines.join("\n")),"_blank","noopener,noreferrer");
      return;
    }
    locked.current=true;setBusy(true);setError("");
    try{
      request.current ||= crypto.randomUUID();
      const response=await fetch("/api/enquiries",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...Object.fromEntries(form),plan:position,id:request.current})});
      if(!response.ok||!(await response.json()).saved)throw Error();
      setSent(true);track("demo_success",position);
    }catch{
      setError("Your request hasn’t been confirmed. Retry here or email "+inbox+".");
      locked.current=false;
    }finally{setBusy(false)}
  }}>
    <fieldset disabled={busy}>
      {[["name","Your name","name"],["outlet","Outlet name","organization"],["mobile","Mobile number","tel"],["city","City","address-level2"]].map(([key,label,auto])=>
        <label key={key}>{label}<input name={key} required maxLength={120} pattern=".*\S.*" type={key==="mobile"?"tel":"text"} autoComplete={auto}/></label>)}
      {quote&&<label>Number of outlets<input type="number" name="outlets" min="1" max="99999" required/></label>}
      <label>Business type (optional)<select name="business"><option value="">Select type</option>{["Restaurant","Bar","Café","Other"].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Preferred time (optional)<input name="preferredTime" maxLength={120}/></label>
      <label>Language (optional)<input name="language" maxLength={120}/></label>
      {quote&&<label className="full">Requirements (optional)<textarea name="requirements" maxLength={1200}/></label>}
    </fieldset>
    <p>We’ll use your number to discuss your request and agree on a time. <Link href="/privacy">Read our privacy notice</Link>.</p>
    {whatsappOnly&&<p>Continue to WhatsApp to review your details. Tap Send there to submit your request.</p>}
    {error&&<p role="alert">{error}</p>}
    <button className="action" disabled={busy}>{whatsappOnly?"Open WhatsApp":busy?"Saving…":error?"Try again":quote?"Request a quote":"Request a demo"}<span aria-hidden>→</span></button>
    <p><WhatsApp number={contactNumber}/> · Call <a href={"tel:+"+contactNumber}>{phoneLabel}</a></p>
  </form>;
}
