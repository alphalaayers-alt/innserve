export const groups = {
  Operations: ["Dashboard", "Tables", "Orders", "Menu", "Kitchen"],
  Management: ["Inventory", "Billing", "Customers", "Staff"],
  Insights: ["Reports", "Performance", "Notifications", "Settings"],
} as const;

export const pages = [...Object.values(groups).flat(), "Roles", "System", "Movements", "Purchases", "Suppliers", "Recipes", "Attendance", "Shifts", "Waiters", "Location"] as const;
export type PageName = typeof pages[number] | "New order" | "Item editor";
export const route = (name: string) => name === "Item editor" ? "/dashboard/menu/item" : name === "New order" ? "/dashboard/orders/new" : name === "Dashboard" ? "/dashboard" : "/dashboard/" + name.toLowerCase();
