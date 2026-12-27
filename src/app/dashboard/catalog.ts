import { useSaved } from "./store";

// Keep the first four columns compatible with existing browser menus.
export const itemTypes = ["Veg","Non-veg","Drink","30ml/60ml"];
const defaults = [
  ["Paneer tikka","Starters","299","Available","Veg","5"],
  ["Chicken biryani","Main course","349","Available","Non-veg","5"],
  ["Masala dosa","Breakfast","110","Available","Veg","5"],
  ["Cappuccino","Coffee","179","Available","Drink","5"],
  ["Mojito","Beverages","249","Available","Drink","5","Mocktails","Refreshing, mint, lime","Fresh lime, mint, syrup, soda and ice.","","","Single / 30ml","149","Double / 60ml","249"],
  ["Classic whisky","Whisky","220","Available","30ml/60ml","18"],
  ["Chocolate brownie","Desserts","159","Sold out","Veg","5"],
  ["Blueberry shake","Beverages","269","Available","Drink","5"],
  ["Apple juice","Beverages","199","Available","Drink","5"],
  ["Banana shake","Beverages","229","Available","Drink","5"],
  ["Chocolate shake","Beverages","249","Available","Drink","5"],
  ["Brownie","Desserts","159","Available","Veg","5"],
  ["Cold brew","Beverages","160","Sold out","Drink","5"],
];

export function useCatalog(email:string) {
  const [rows,save] = useSaved(email,"Menu",defaults);
  const items = rows.map(([name,category,price,status,type,gst,...details])=>[
    name,category,price,status,type || defaults.find(row=>row[0]===name)?.[4] ||
      (/bar|beverage|coffee|drink/i.test(category)?"Drink":"Veg"),gst ?? "5",...details
  ]);
  return [items,save] as const;
}
