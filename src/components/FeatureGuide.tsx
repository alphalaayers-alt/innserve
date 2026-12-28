import { availability } from "./marketing";
const groups = [
  {
    name: "Orders & service",
    items: [
      ["Dashboard", "Check sales, average bill value and table occupancy. Review recent orders, alerts and the split between cash and online payments.",""],
      ["Tables & floor plans", "Group tables by area and assign a waiter. Download or print a table QR code and follow the table’s service status.",""],
      ["Orders", "Enter dine-in, takeaway or walk-in orders. Add a note, transfer a table, split or merge orders and export the order register.",""],
      ["Food & bar menus", "Set categories, descriptions, images, serving sizes, prices and GST rates. Import CSV rows and change availability in bulk.",""],
      ["Kitchen display (KDS)", "Read notes, filter by station and sort tickets by priority or time. Accept a ticket, mark the whole order ready and confirm service.",""],
      ["Billing & payments", "Check GST, apply a bill discount and preview a printable receipt. The demo records cash, UPI, card or a UPI and cash split without processing real payments.",""],
      ["Customer profiles & CRM", "Keep guest contact details, visit counts and spend in a directory. Add a guest’s name to an order.",""],
    ],
  },
  {
    name: "People & shifts",
    items: [
      ["Waiter dashboard", "Review table assignments and check whether a waiter is on duty or on a break.",""],
      ["Staff profiles", "Keep staff names, roles and shifts together. Update duty status when a shift changes.",""],
      ["Attendance & shifts", "Review attendance records and shift schedules before assigning tables.",""],
      ["Staff performance", "Compare the number of orders and sales by team member.",""],
      ["Waiter location", "Review the location screen with your team. Verify device and location requirements before rollout.",""],
    ],
  },
  {
    name: "Reports & controls",
    items: [
      ["Reports & analytics", "Compare sales by order channel and download a transaction CSV with order number, table, channel, amount and status.",""],
      ["Notifications", "Check order statuses and review outlet alerts from the dashboard.",""],
      ["Roles & permissions", "Review which actions each staff role should have access to. Confirm permission enforcement for your setup.",""],
      ["Restaurant & POS settings", "Review outlet details and POS settings in the demo.",""],
      ["System diagnostics", "Explore the sample system health view. It does not monitor your live infrastructure.",""],
    ],
  },
  {
    name: "Planned features",
    items: [
      ...availability.map(([title,text])=>[title,text,"Browser demo · confirm plan coverage before purchase."]),
    ],
  },
];

const modules = groups.flatMap(group => group.items);

const cards = [
  ["Dashboard","Sales, orders and live KPIs","M2 12h5l3-7 4 14 3-7h5",[0]],
  ["Tables & floor","Areas, occupancy, QR","M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",[1]],
  ["Orders","Dine-in, QR, takeaway","M4 7h16l1 14H3L4 7z M8 9V6a4 4 0 0 1 8 0v3",[2]],
  ["Menu","Categories, GST, bar variants","M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H3z M21 4h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h6z",[3]],
  ["Kitchen","Tickets and workload","M3 7h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M17 9h2a3 3 0 0 1 0 6h-2 M3 22h18 M7 2v2 M12 2v2",[4]],
  ["Staff & shifts","Roles, attendance, schedules","M5 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8",[7,8,9]],
  ["Billing","Tax, discounts, split pay","M3 5h18v14H3z M3 10h18 M6 15h5",[5]],
  ["Customers","Profiles and visit history","M5 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8",[6]],
  ["Reports","Revenue, channels and CSV","M4 20V9 M10 20V4 M16 20V12 M22 20H2",[12]],
  ["Performance","Staff and service timing","M2 12h5l3-7 4 14 3-7h5",[10]],
  ["Notifications","Live operational alerts","M5 16h14l-2-4V8a5 5 0 0 0-10 0v4z M10 20h4",[13]],
  ["Settings & access","Permissions, tax, diagnostics","M12 2l2 3 4-1 2 4-2 3 2 3-2 4-4-1-2 3-2-3-4 1-2-4 2-3-2-3 2-4 4 1z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8",[14,15,16]],
  ["Inventory · demo","Stock, waste and expiry","M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",[17]],
  ["Purchasing · demo","Suppliers and approvals","M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",[18]],
  ["Recipes · demo","Costing & stock deduction","M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H3z M21 4h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h6z",[19]],
  ["Location","Location settings","M12 22c4-5 8-9 8-14a8 8 0 1 0-16 0c0 5 4 9 8 14z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6",[11]],
] as const;

export function FeatureGuide() {
  return (
    <div id="guide">
      <h2>A complete operations toolkit.</h2>
      <p>Explore the browser demo and planned capabilities. Confirm device support and plan coverage for your outlet.</p>
      <div className="four toolkit">
        {cards.map(([name, description, path, indices]) => (
          <details key={name} name="module">
            <summary>
              <strong><svg viewBox="0 0 24 24" aria-hidden><path d={path} /></svg>{name}</strong>
              {description}
            </summary>
            {indices.map(index => {
              const [title, overview, detail] = modules[index];
              return <div key={title}><b>{title}</b><p>{overview}</p>{detail&&<p>{detail}</p>}</div>;
            })}
          </details>
        ))}
      </div>
    </div>
  );
}
