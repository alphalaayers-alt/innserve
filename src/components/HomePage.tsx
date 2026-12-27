import Image from "next/image";
import Link from "next/link";
import { SectionLinks } from "./SectionLinks";
import { FeatureGuide } from "./FeatureGuide";
import "./landing.css";

const demo = "mailto:hello@innserve.com?subject=InnServe%20demo";
const plans = "mailto:hello@innserve.com?subject=InnServe%20plans";
const pricingRequest = `${plans}&body=${encodeURIComponent(
  "Hi InnServe, please contact me about custom pricing.\r\n\r\nName: \r\nRestaurant or business: \r\nNumber of outlets: \r\nPreferred phone or email: \r\nWhat I need: "
)}`;

const venues = [
  ["Restaurant", "Full-service dining & KOT", "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"],
  ["Bar", "Beverage variants & bottle prices", "M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M3 22h18 M7 2v2 M12 2v2"],
  ["Café", "Quick orders, takeaway & billing", "M4 7h16l1 14H3L4 7z M8 9V6a4 4 0 0 1 8 0v3"]
];

const products = [
  ["Live dashboard", "Know sales, active orders and staff status at a glance.", "M2 12h5l3-7 4 14 3-7h5"],
  ["Order & billing", "Manage tables, QR orders and flexible payments.", "M4 7h16l1 14H3L4 7z M8 9V6a4 4 0 0 1 8 0v3"],
  ["Kitchen display", "Prioritise tickets and track each preparation stage.", "M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M3 22h18 M7 2v2 M12 2v2"],
  ["Menu & bar", "Food, beverage variants, GST and availability.", "M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H3z M21 4h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h6z"]
];

const steps = [
  ["Take the order", "POS, table QR or walk-in.", "M4 7h16l1 14H3L4 7z M8 9V6a4 4 0 0 1 8 0v3"],
  ["Send to kitchen", "Confirm, route and prepare.", "M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M3 22h18 M7 2v2 M12 2v2"],
  ["Serve & take payment", "Bill, discount and split pay.", "M3 5h18v14H3z M3 10h18 M6 15h5"],
  ["Understand performance", "Sales, staff and stock insights.", "M4 20V9 M10 20V4 M16 20V12 M22 20H2"]
];

const roles = [
  ["Managers", "Sales, tables, staff and alerts.", "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"],
  ["Waiters", "Assigned tables, orders and billing.", "M5 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8"],
  ["Kitchen", "Tickets, stations and timings.", "M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M3 22h18 M7 2v2 M12 2v2"],
  ["Customers", "QR menu, cart and order tracking.", "M4 7h16l1 14H3L4 7z M8 9V6a4 4 0 0 1 8 0v3"]
];

const metrics = [
  ["Sales & revenue", "Daily, weekly and custom date views.", "M4 20V9 M10 20V4 M16 20V12 M22 20H2"],
  ["Kitchen & service", "Preparation and table duration.", "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 6v6l4 2"],
  ["Staff performance", "Revenue, attendance and service metrics.", "M2 12h5l3-7 4 14 3-7h5"]
];

const questions = [
  ["Can I manage restaurants, bars and cafés?","Yes. The product design includes table service, beverage variants and quick ordering."],
  ["Can guests order using a QR code?","Table-specific QR menus include order tracking, call waiter and billing requests."],
  ["Can InnServe handle GST and split payments?","Billing is designed for tax, discounts, cash, UPI, card and split payments."],
  ["Can managers send orders directly to the kitchen?","Confirmed orders are routed to the kitchen display and tracked through readiness."],
  ["Can I manage inventory and purchase orders?","Track stock movements, review low-stock suggestions and create purchase orders. Automatic stock deduction from recipes is planned."],
  ["How can I request a product demo?","Select Book a demo to open your email app. Include your outlet name, the number of locations and a convenient time for a walkthrough."],
];

function Icon({ path }: { path: string }) {
  return <span className="symbol"><svg viewBox="0 0 24 24" aria-hidden><path d={path} /></svg></span>;
}

function Action({ href = demo, children, white = false }: {
  href?: string; children: React.ReactNode; white?: boolean;
}) {
  return <a className={white ? "action white" : "action"} href={href}>
    {children}<svg viewBox="0 0 24 24" aria-hidden><path d="M3 12h17 M14 6l6 6-6 6" /></svg>
  </a>;
}

function Logo() {
  return <a href="#top" className="brand"><Image src="/brand/logo.png" alt="InnServe" width={240} height={55} unoptimized /></a>;
}

function Dashboard() {
  return <Image src="/brand/dashboard.svg" alt="InnServe dashboard showing sales, orders, table occupancy and payment mix" width={1440} height={920} unoptimized />;
}

function Hero() {
  return (
    <header className="night">
      <div className="intro">
        <div>
          <div className="badge">RESTAURANT &nbsp; / &nbsp; BAR &nbsp; / &nbsp; CAFÉ</div>
          <h1>Run your entire<br />restaurant from<br /><em>one place.</em></h1>
          <p>Orders, tables, kitchen, billing and your people.<br />The modern POS for a smoother service.</p>
          <div className="buttons"><Action href="#product">Explore the product</Action><Action white>Request demo</Action></div>
        </div>
        <figure><Dashboard /><figcaption>PRODUCT UI &nbsp; · &nbsp; ILLUSTRATIVE DATA</figcaption></figure>
      </div>
      <div className="venues">
        {venues.map(([title, desc, path]) => <div key={title}><Icon path={path} /><div><h3>{title}</h3><p>{desc}</p></div></div>)}
      </div>
      <div className="loop">
        <small>THE CONNECTED SERVICE LOOP</small>
        <h2>Order → Kitchen → Serve → Pay</h2>
        <p>A single flow for your whole team. Real-time order status, from the first guest to the final payment.</p>
      </div>
    </header>
  );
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
              {i === 0 ? <Dashboard /> : <Image src={["", "/brand/billing.svg", "/brand/kitchen.svg", "/brand/menu.svg"][i]} alt={title + " preview"} width={603} height={270} unoptimized />}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Workflow() {
  return (
    <section id="how">
      <small>CONNECTED BY DESIGN</small><h2>From order to insight.</h2><p>Every step is visible. Every team knows what happens next.</p>
      <div className="four">
        {steps.map(([title, desc, path], i) => (
          <article key={title} className={i === 0 ? "night" : ""}>
            <small>0{i + 1}</small><Icon path={path} /><h3>{title}</h3><p>{desc}</p>
          </article>
        ))}
      </div>
      <div className="night automation">
        <small>FROM SALE TO STOCK</small><h2>The automation we’re building toward.</h2><p>Track stock movements, review low-stock suggestions and create purchase orders. Automatic stock deduction from recipes is planned.</p>
        <ol>{["Sale", "Recipe", "Deduct stock", "Low stock", "Purchase suggestion"].map(item => <li key={item}>{item}</li>)}</ol>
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
        <FeatureGuide />
      </section>
      <section className="night" id="reports">
        <small>KNOW YOUR NUMBERS</small><h2>Decisions backed by data.</h2><p>See what sells, where service slows down, and how your team performs.</p>
        <div className="reports">
          <figure><Dashboard /></figure>
          <div>{metrics.map(([title, desc, path]) => (
            <div className="heading" key={title}><Icon path={path} /><div><h3>{title}</h3><p>{desc}</p></div></div>
          ))}</div>
        </div>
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
            <span><strong>₹12,000</strong> / year</span>
            <span>or <strong>₹1,399</strong> / month</span>
          </div>
          <ul><li>Tables, orders & QR menu</li><li>Kitchen display & billing</li><li>Staff and sales reports</li></ul>
          <Action white href="/signup">Join us</Action>
        </article>
        <article className="night">
          <h3>Advanced operations</h3>
          <p>Send us your requirements and we’ll contact you with a quote.</p>
          <div className="rates"><strong>Custom pricing</strong></div>
          <ul><li>Everything in Core POS</li><li>Detailed performance & permissions</li><li>Planned inventory and recipe capabilities</li></ul>
          <Action href={pricingRequest}>Request custom pricing</Action>
        </article>
      </div>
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
        <h3>InnServe in action</h3>
        <div className="service-examples">
          <article><h4>Restaurant</h4><p>A guest asks for a dish without onions. The waiter adds a note to the order, and the kitchen sees it on the ticket for that table.</p></article>
          <article><h4>Bar</h4><p>A group wants to split the bill. Enter one guest’s UPI payment and InnServe calculates the remaining cash amount.</p></article>
          <article><h4>Café</h4><p>The last brownie sells during the morning rush. Mark it unavailable in the menu so the next cashier sees only dishes they can sell.</p></article>
        </div>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section id="faq">
      <small>GOOD TO KNOW</small><h2>Questions before you start?</h2><p>Straight answers for restaurant, bar and café owners.</p>
      {questions.map(([q, a]) => <details open key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>
  );
}

function Footer() {
  return (
    <footer className="night" id="contact">
      <small>READY TO MODERNISE YOUR OUTLET?</small><h2>Make every service count.</h2><p>See how InnServe fits your team. Request a tailored product demo.</p>
      <div className="buttons"><Action>Book a demo</Action><Action white href={plans}>Discuss your plan</Action></div>
      <div className="footlinks">
        <div><Logo /><p>Restaurant · Bar · Café POS</p></div>
        <div><strong>Product</strong><a href="#guide">Features</a><a href="#how">How it works</a><a href="#pricing">Plans</a></div>
        <div><strong>Company</strong><a href="#about">About</a><a href="#stories">InnServe in action</a><a href="mailto:hello@innserve.com">Contact</a></div>
        <div><strong>Support</strong><a href="#faq">FAQ</a><a href={demo}>Book a demo</a><a href="mailto:hello@innserve.com?subject=Privacy">Privacy</a></div>
      </div>
      <p>© 2026 InnServe</p>
    </footer>
  );
}

export function HomePage() {
  return (
    <div id="top" className="marketing">
      <nav className="night" aria-label="Main">
        <Logo />
        <SectionLinks />
        <Action>Book a demo</Action>
        <Link className="join-us" href="/signup">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="9" cy="7" r="4" />
            <path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M19 8v6m-3-3h6" />
          </svg>
          Join us
        </Link>
      </nav>
      <Hero />
      <main><Platform /><Workflow /><Solutions /><About /><Plans /><Questions /></main>
      <Footer />
    </div>
  );
}
