import { mkdir,writeFile,link,unlink } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

export const runtime="nodejs";
const bad=()=>Response.json({error:"Check your contact details and try again."},{status:400});
const unavailable=()=>Response.json({error:"We couldn’t save this request. Please retry or use the email below."},{status:503});

export async function POST(request:Request){
  if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length"))>12000)return bad();
  const data=await request.json().catch(()=>null);
  if(!data||typeof data!=="object")return bad();
  const field=(key:string)=>typeof data[key]==="string"?data[key].trim():"";
  const id=field("id");
  const lead={id,name:field("name"),city:field("city"),outlet:field("outlet"),mobile:field("mobile"),
    business:field("business"),preferredTime:field("preferredTime"),language:field("language"),
    plan:field("plan"),outlets:field("outlets"),requirements:field("requirements"),receivedAt:new Date().toISOString()};
  if(!/^[a-f0-9-]{36}$/.test(id)||!lead.name||!lead.city||!lead.outlet||
    !/^\+?[0-9 ()-]+$/.test(lead.mobile)||!/^\d{10,15}$/.test(lead.mobile.replace(/\D/g,""))||
    !["demo","advanced"].includes(lead.plan)||(lead.plan==="advanced"&&!/^[1-9]\d{0,4}$/.test(lead.outlets))||
    Object.entries(lead).some(([key,v])=>v.length>(key==="requirements"?1200:140)))return bad();
  const endpoint=process.env.INNSERVE_LEAD_WEBHOOK;
  const dir=process.env.INNSERVE_LEAD_DIR;
  try{
    if(endpoint){
      const url=new URL(endpoint);
      if(url.protocol!=="https:")return unavailable();
      const response=await fetch(url,{method:"POST",redirect:"error",signal:AbortSignal.timeout(10000),
        headers:{"Content-Type":"application/json","Idempotency-Key":id,
          ...(process.env.INNSERVE_LEAD_TOKEN?{Authorization:"Bearer "+process.env.INNSERVE_LEAD_TOKEN}:{})},
        body:JSON.stringify(lead)});
      if(!response.ok||(await response.json()).saved!==true)return unavailable();
    }else{
      if(!dir&&process.env.NODE_ENV==="production")return unavailable();
      const folder=dir||join(process.cwd(),".innserve-leads");
      await mkdir(folder,{recursive:true,mode:0o700});
      const temp=join(folder,randomUUID()+".tmp");
      await writeFile(temp,JSON.stringify(lead),{flag:"wx",mode:0o600});
      try{await link(temp,join(folder,id+".json"))}
      catch(error){if((error as NodeJS.ErrnoException).code!=="EEXIST")throw error}
      finally{await unlink(temp)}
    }
    return Response.json({saved:true});
  }catch{return unavailable()}
}
