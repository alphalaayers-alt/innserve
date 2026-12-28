import Image from "next/image";
import Link from "next/link";
import { SectionLinks } from "./SectionLinks";
import { DemoLink, Preview, Walkthrough, WhatsApp } from "./MarketingActions";
import { annual,monthly,compare,inbox,inventoryNote,taxNote,contactNumber,phoneLabel } from "./marketing";
import "./landing.css";

const products = [
  ["Live dashboard", "Know sales, active orders and staff status at a glance.", "M2 12h5l3-7 4 14 3-7h5"],
  ["Order & billing", "Manage tables, QR orders and flexible payments.", "M4 7h16l1 14H3L4 7z M8 9V6a4 4 0 0 1 8 0v3"],
  ["Kitchen display", "Prioritise tickets and track each preparation stage.", "M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M3 22h18 M7 2v2 M12 2v2"],
  ["Menu & bar", "Food, beverage variants, GST and availability.", "M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H3z M21 4h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h6z"]
];

const roles = [
  ["Owners","Review daily sales, payment mix and access permissions.","M3 20V8 M10 20V3 M17 20V12"],
  ["Managers", "Sales, tables, staff and alerts.", "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"],
  ["Waiters", "Assigned tables, orders and billing.", "M5 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8"],
  ["Kitchen", "Tickets, stations and timings.", "M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M3 22h18 M7 2v2 M12 2v2"],
  ["Customers", "QR menu, cart and order tracking.", "M4 7h16l1 14H3L4 7z M8 9V6a4 4 0 0 1 8 0v3"]
];

const questions = [
  ["Is GST added to the Core subscription?",taxNote+" The GST shown in the walkthrough is part of a sample restaurant bill."],
  ["Can I use InnServe without internet?","The demo saves changes in the current browser. Offline ordering and automatic syncing across devices haven’t been verified. Test your connection and backup plan during the walkthrough."],
  ["Which devices and printers work?","You can try the browser demo on a phone or computer. Bill printing uses the browser print dialog. Share your device, printer model and paper size so compatibility can be checked before purchase."],
  ["Can I import my menu?","Yes. The demo accepts comma-separated rows with item name, category, price, availability, type and GST rate. Ask for a sample import during your walkthrough."],
  ["How long does setup take?","Setup depends on your menu, devices, outlets and team. Include these details in your request for a timeline and a quote for any training or setup work."],
  ["Is training available in Bengali?","Enter Bengali as your preferred language on the demo form. The team will need to confirm availability."],
  ["Can I export sales reports?","You can export the order register as a CSV file. Ask the team to confirm any additional report formats you need."],
  ["Can I manage stock and purchases?",inventoryNote],
  ["How do I book a walkthrough?","Use the demo form with your name, outlet, phone number and city. A time is agreed separately after your request."],
];

function Icon({ path }: { path: string }) {
  return <span className="symbol"><svg viewBox="0 0 24 24" aria-hidden><path d={path} /></svg></span>;
}

function Logo() {
  return <a href="#top" className="brand"><Image src="/brand/logo.png" alt="InnServe" width={240} height={55} unoptimized /></a>;
}

function Hero() {
  return <header className="night">
    <div className="intro">
      <div>
        <div className="badge">INNSERVE · RESTAURANT POS</div>
        <h1>POS and billing software for <em>restaurants, bars and cafés.</em></h1>
        <p>Take orders at the table, send tickets to the kitchen and split the bill between UPI and cash.</p>
        <div className="buttons"><DemoLink position="hero"/><a className="text-link" href="#how">See how it works ↓</a></div>
      </div>
      <Preview/>
    </div>
  </header>;
}

function Platform() {
  return (
    <section id="product" className="mist">
      <small>THE INNSERVE PLATFORM</small><h2>Everything your outlet needs.</h2>
      <p>Purpose-built tools that work together, without making your team’s day more complicated.</p>
      <div className="pair">
        {products.map(([title, desc, path], i) => (
          <article key={title}>
            <div className="heading"><Icon path={path} /><div><h3>{title}</h3><p>{desc}</p></div></div>
            <div className="preview">
              <Image src={"/brand/"+["overview","checkout","stations","catalog"][i]+".jpg"} alt={title+" preview"} width={[1192,1136,1136,1136][i]} height={[920,801,929,832][i]} unoptimized/>
            </div>
            <Link className="read-more" href={["/features","/restaurant-billing-software","/kitchen-display-system","/bar-pos-software"][i]}>Explore {title.toLowerCase()} →</Link>
          </article>
        ))}
      </div>
    </section>
  );
}

function Solutions() {
  return (
    <>
      <section id="solutions" className="mist">
        <small>BUILT FOR EVERY ROLE</small><h2>One platform. A simpler day for everyone.</h2><p>Role-specific access keeps each team focused on what matters.</p>
        <div className="four">
          {roles.map(([title, desc, path]) => (
            <article key={title}><Icon path={path} /><h3>{title}</h3><p>{desc}</p></article>
          ))}
        </div>
        <Link className="read-more" href="/features">All features →</Link>
      </section>
    </>
  );
}

function Plans() {
  return (
    <section id="pricing" className="mist">
      <small>PLANS THAT FIT YOUR OUTLET</small><h2>Start with the essentials. Grow as you go.</h2><p>Choose a setup based on your service model, number of outlets and team roles.</p>
      <div className="pair">
        <article>
          <h3>Core POS</h3><p>For a growing restaurant or café.</p>
          <div className="rates">
            <span><strong>₹{annual.toLocaleString("en-IN")}</strong> billed once a year</span>
            <span>₹1,000/month equivalent</span><span>or <strong>₹{monthly.toLocaleString("en-IN")}</strong> monthly</span>
          </div>
          <p>{compare}</p><p className="subscription-tax">{taxNote}</p><ul><li>Tables, orders & QR menu</li><li>Kitchen display & billing</li><li>Staff and sales reports</li></ul>
          <Link className="action white" href="/signup">Join us →</Link>
        </article>
        <article className="night">
          <h3>Advanced operations</h3>
          <p>Send us your requirements and we’ll contact you with a quote.</p>
          <div className="rates"><strong>Custom pricing</strong></div>
          <ul><li>Everything in Core POS</li><li>Discuss staff attendance and sales by waiter</li><li>Review role permissions for each outlet</li></ul>
          <DemoLink position="pricing" quote>Request custom pricing</DemoLink>
        </article>
      </div>
      <p className="plan-note">Before purchase, confirm outlet, device and waiter limits, hardware, installation, menu setup, training, support, renewal and cancellation terms. <Link href="/restaurant-pos-cost">Compare costs →</Link></p>
    </section>
  );
}

function About() {
  return (
    <section id="about">
      <small>ABOUT INNSERVE</small>
      <h2>One order, from the first request to the final bill.</h2>
      <p>InnServe is a point-of-sale system for restaurants, bars and cafés. The front desk, waiters and kitchen share the same order, so each team can see what guests requested, what’s ready and what’s been paid.</p>
      <div id="stories" className="mist">
        <h3>Service scenarios</h3>
        <div className="service-examples">
          <article><h4>Restaurant</h4><p>A guest asks for a dish without onions. The waiter adds a note to the order, and the kitchen sees it on the ticket for that table.</p><Link href="/kitchen-display-system">Kitchen tickets →</Link></article>
          <article><h4>Bar</h4><p>A group wants to split the bill. Enter one guest’s UPI payment and InnServe calculates the remaining cash amount.</p><Link href="/bar-pos-software">Bar POS →</Link></article>
          <article><h4>Café</h4><p>The last brownie sells during the morning rush. Mark it unavailable in the menu so the next cashier sees only dishes they can sell.</p><Link href="/cafe-pos-software">Café POS →</Link></article>
        </div>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section id="faq">
      <small>GOOD TO KNOW</small><h2>Questions before you start?</h2><p>Straight answers for restaurant, bar and café owners.</p>
      {questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>
  );
}

function Footer() {
  const phone=contactNumber;
  return (
    <footer className="night" id="contact">
      <small>READY TO MODERNISE YOUR OUTLET?</small><h2>Make every service count.</h2><p>See how InnServe fits your team. Request a tailored product demo.</p>
      <div className="buttons"><DemoLink position="closing"/><DemoLink position="closing-quote" className="action white" quote>Discuss your plan</DemoLink></div>
      <div className="direct-contact"><a href={"tel:+"+contactNumber}>Call {phoneLabel}</a><WhatsApp number={phone}/></div>
      <div className="footlinks">
        <div><Logo /><p>Restaurant · Bar · Café POS</p></div>
        <div><strong>Product</strong><Link href="/features">All features</Link><a href="#how">How it works</a><a href="#pricing">Plans</a></div>
        <div><strong>Company</strong><a href="#about">About</a><a href="#stories">InnServe in action</a><a href={"mailto:"+inbox}>Email us</a><a href={"tel:+"+contactNumber}>{phoneLabel}</a>{phone&&<WhatsApp number={phone}/>}{process.env.INNSERVE_SUPPORT_HOURS&&<p>{process.env.INNSERVE_SUPPORT_HOURS}</p>}</div>
        <div><strong>Support</strong><a href="#faq">FAQ</a><DemoLink position="footer" className="footer-demo"/><Link href="/privacy">Privacy</Link><Link href="/what-is-a-kitchen-order-ticket">What is a KOT?</Link></div>
      </div>
      <p>© 2026 InnServe<br />InnServe is operated by Sourav Mandal.</p>
    </footer>
  );
}

export function HomePage() {
  return (
    <div id="top" className="marketing">
      <nav className="night" aria-label="Main">
        <Logo />
        <SectionLinks />
        <DemoLink position="header"/>
        <Link className="join-us" href="/signup">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="9" cy="7" r="4" />
            <path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M19 8v6m-3-3h6" />
          </svg>
          Join us
        </Link>
      </nav>
      <Hero />
      <main><Walkthrough /><Platform /><Solutions /><About /><Plans /><Questions /></main>
      <Footer />
    </div>
  );
}
