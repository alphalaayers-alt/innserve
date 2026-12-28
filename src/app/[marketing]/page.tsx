import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { publicPages } from "@/components/publicPages";
import { DemoLink,WhatsApp } from "@/components/MarketingActions";
import { FeatureGuide } from "@/components/FeatureGuide";
import { EnquiryForm } from "@/components/EnquiryForm";
import { inbox,seo,contactNumber,phoneLabel } from "@/components/marketing";
import "@/components/landing.css";

type Props={params:Promise<{marketing:string}>;searchParams:Promise<{plan?:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(publicPages).map(marketing=>({marketing}))}
export async function generateMetadata({params}:Props){
  const {marketing}=await params;
  const page=publicPages[marketing];
  if(!page)notFound();
  return seo("/"+marketing,page.title+" | InnServe",page.intro,page.image);
}
export default async function MarketingPage({params,searchParams}:Props){
  const {marketing}=await params;
  const page=publicPages[marketing];
  if(!page)notFound();
  const form=marketing==="book-demo";
  const privacy=marketing==="privacy";
  const quote=form&&(await searchParams).plan==="advanced";
  const phone=contactNumber;
  const whatsappOnly=process.env.NODE_ENV==="production"&&!process.env.INNSERVE_LEAD_DIR&&!process.env.INNSERVE_LEAD_WEBHOOK;
  return <div className="marketing public-page">
    <nav className="night" aria-label="Main">
      <Link href="/" className="brand"><Image src="/brand/logo.png" alt="InnServe home" width={240} height={55} unoptimized/></Link>
      <Link href="/#pricing">Plans</Link>
      {form?<Link href="/">Home</Link>:<DemoLink position="page-header"/>}
    </nav>
    <main>
      <section className="night public-title">
        <small>INNSERVE · {quote?"ADVANCED OPERATIONS":"RESTAURANT POS"}</small>
        <h1>{quote?"Request custom pricing":page.title}</h1>
        <p>{quote?"Tell us how many outlets you run and what your team needs.":page.intro}</p>
      </section>
      {form?<section className="lead-area mist"><EnquiryForm whatsappOnly={whatsappOnly} quote={quote} key={String(quote)}/></section>:
        marketing==="features"?<section className="mist"><FeatureGuide/></section>:
        <section className={privacy?"notice":"public-story"}>
          <div>{page.sections?.map(([heading,copy])=><div key={heading}><h2>{heading}</h2><p>{copy}</p></div>)}
          {!privacy&&<p>Core POS starts at ₹1,399 monthly or ₹12,000 billed annually. <Link href="/#pricing">Compare plans →</Link></p>}</div>
          {!privacy&&<Image src={"/brand/"+page.image+".jpg"} width={1136} height={800} alt={page.title+" demo screen"} unoptimized/>}
        </section>}
    </main>
    <footer className="night"><Link href="/">InnServe home</Link><a href={"mailto:"+inbox}>{inbox}</a><a href={"tel:+"+contactNumber}>{phoneLabel}</a>
      {phone&&<WhatsApp number={phone}/>}{process.env.INNSERVE_SUPPORT_HOURS&&<span>{process.env.INNSERVE_SUPPORT_HOURS}</span>}
      <Link href="/privacy">Privacy</Link>
      <span>InnServe is operated by Sourav Mandal.</span></footer>
  </div>;
}
