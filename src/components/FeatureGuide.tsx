const groups = [
  {
    name: "Orders & service",
    items: [
      ["Dashboard", "Check today’s sales, cash and online payments, average bill, customer count and table occupancy. See active, pending, completed and cancelled orders alongside kitchen activity, waiter status and attendance.", "Review recent orders, payments and alerts. Compare revenue, order volume and cancellations on charts."],
      ["Tables & floor plans", "Group tables by dining room, outdoor seating, bar, café or private area. Create, number, rename, move, disable, reactivate or delete tables.", "See which tables are available, occupied or reserved. Follow pending and confirmed orders through the kitchen, ready, serving, billing and completed stages. Generate, download, print or replace a unique ordering QR code for each table."],
      ["Orders", "Take dine-in, walk-in, QR and takeaway orders. Add a customer, assign a waiter, change tables, edit quantities, add notes or remove items. Split, merge, transfer or cancel orders, check history and reopen bills for corrections.", "Follow each order from new to confirmed, in the kitchen, ready, served, billed, paid and completed. Delivery is planned."],
      ["Food & bar menus", "Organise starters, mains, rice, noodles, pizza, burgers and desserts with categories, subcategories, filters and tags. Set photos, descriptions, prices, availability, GST, CGST and SGST. Import a DOCX menu, create items in bulk and update prices or availability together.", "List beer, whisky, vodka, rum, gin, wine, cocktails and mocktails. Set peg sizes, single and double pours, half and full bottles, bottle prices and beverage combos."],
      ["Kitchen display (KDS)", "Accept new and confirmed orders, start preparation, add notes, prioritise tickets and cancel individual items. Mark a dish or the full order ready and see what has been served.", "Track preparation time and averages by shift, check station workloads and spot pending or delayed tickets."],
      ["Billing & payments", "Preview, generate, print, reprint, correct or cancel a bill. Calculate tax, mark complimentary items and apply separate food or beverage discounts of 2%, 5%, 10% or 15%.", "Take cash, online, UPI or card payments. Split one bill across multiple methods when guests want to pay separately."],
      ["Customer profiles & CRM", "Register guests by name and mobile number, update profiles and attach them to a table or order. Check previous bills, visits, order history, total spend and favourite items.", "Planned additions include loyalty points, memberships, coupons, birthday offers, customer segments and marketing campaigns."],
    ],
  },
  {
    name: "People & shifts",
    items: [
      ["Waiter dashboard", "Add or edit waiters, activate or deactivate accounts, reset passwords and remove users. Assign tables manually, move them between waiters or distribute them automatically.", "Each waiter can see their tables, pending orders, kitchen tickets, ready and served items, billing requests, sales, completed orders and performance."],
      ["Staff profiles", "Manage waiters, chefs, kitchen helpers, managers and other employees. Keep each person’s name, phone, email, username, role, joining date and assigned tables together.", "Check who is active, inactive or on leave before assigning a shift."],
      ["Attendance & shifts", "Create and assign morning, evening, night, split and overnight shifts. Record present, late, absent, half-day, leave or unscheduled status, clock-outs and reasons for late arrivals or early departures.", "Compare scheduled and worked minutes, attendance and punctuality percentages by day, week, month or year."],
      ["Staff performance", "Review orders handled, revenue, average bill and payments collected by waiter alongside attendance and punctuality.", "See how long it takes to claim and confirm orders, prepare dishes, serve ready items and hand off bills. Compare total table times."],
      ["Waiter location", "Set the venue location and geofence radius. Check a waiter’s live position, GPS accuracy and the time of the latest update.", "Review venue-location approvals against the configured boundary."],
    ],
  },
  {
    name: "Reports & controls",
    items: [
      ["Reports & analytics", "Compare daily, weekly, monthly, yearly or custom sales periods. Find bestsellers and slow movers by category, food or beverage. Review gross sales, discounts, taxes, net sales and payment breakdowns including cash and online totals.", "Compare order times, kitchen times, table duration, waiter performance and cancellation rates."],
      ["Notifications", "Managers see new orders, cancellations, billing requests, staff leave and kitchen delays. Waiters receive new tickets, ready alerts, guest calls and bill requests.", "Guests can follow confirmation, preparation, ready status, billing requests and completion. Low-stock alerts are planned with inventory."],
      ["Roles & permissions", "Super admins have full access. Managers oversee orders, tables, menus, staff, attendance, reports, billing and settings. Waiters handle assigned tables, orders, customers, service and billing.", "Kitchen staff manage preparation and ready status. Guests can browse the menu, use a cart, place and track orders, call a waiter and request a bill."],
      ["Restaurant & POS settings", "Set the venue name, logo, address, phone, GST details, currency, taxes and invoice format. Configure orders, billing, payment methods, discounts, tables and QR codes.", "Choose who can open tables, claim and confirm orders, add or remove items, cancel orders, confirm service and access guest information."],
      ["System diagnostics", "Check database and environment health, migrations, APIs and notification delivery.", "Trace errors with request IDs, review database retries and manage user sessions."],
    ],
  },
  {
    name: "Planned features",
    items: [
      ["Inventory & stock alerts", "Track raw materials, vegetables, meat, dairy, drinks, alcohol, packaging and cleaning supplies. Reconcile opening and closing stock with receipts, consumption, adjustments, transfers, waste and damage.", "Review total stock and purchase values, daily usage, waste and expiring items. Flag low or depleted stock, overstock, expiry and unusual consumption."],
      ["Purchases & suppliers", "Store supplier contacts, payment terms and purchase history. Turn low-stock suggestions into purchase orders after manager approval.", "Record invoices and stock receipts, including partial deliveries, damaged goods and returns."],
      ["Recipes & automatic deductions", "Set ingredient quantities, units and costs to compare recipe cost with selling price and profit margin. A burger sale would deduct the bun, chicken, cheese, lettuce, sauce and packaging.", "A mojito would deduct rum, lime, syrup, mint, soda and ice. After payment, the system would update stock, sales, profit and staff performance, then suggest purchases for low ingredients."],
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
  ["Reports","Revenue, category and ops","M4 20V9 M10 20V4 M16 20V12 M22 20H2",[12]],
  ["Performance","Staff and service timing","M2 12h5l3-7 4 14 3-7h5",[10]],
  ["Notifications","Live operational alerts","M5 16h14l-2-4V8a5 5 0 0 0-10 0v4z M10 20h4",[13]],
  ["Settings & access","Permissions, tax, diagnostics","M12 2l2 3 4-1 2 4-2 3 2 3-2 4-4-1-2 3-2-3-4 1-2-4 2-3-2-3 2-4 4 1z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8",[14,15,16]],
  ["Inventory · planned","Stock, waste and expiry","M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",[17]],
  ["Purchasing · planned","Suppliers and approvals","M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",[18]],
  ["Recipes · planned","Costing & stock deduction","M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H3z M21 4h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h6z",[19]],
  ["Location","Geofence and approval","M12 22c4-5 8-9 8-14a8 8 0 1 0-16 0c0 5 4 9 8 14z M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6",[11]],
] as const;

export function FeatureGuide() {
  return (
    <div id="guide">
      <h2>A complete operations toolkit.</h2>
      <p>Open a module to explore its features and planned additions.</p>
      <div className="four toolkit">
        {cards.map(([name, description, path, indices]) => (
          <details key={name} name="module">
            <summary>
              <strong><svg viewBox="0 0 24 24" aria-hidden><path d={path} /></svg>{name}</strong>
              {description}
            </summary>
            {indices.map(index => {
              const [title, overview, detail] = modules[index];
              return <div key={title}><b>{title}</b><p>{overview}</p><p>{detail}</p></div>;
            })}
          </details>
        ))}
      </div>
    </div>
  );
}
