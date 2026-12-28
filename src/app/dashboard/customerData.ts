import { useSaved } from "./store";

const seed=[
  ["Customer A","•••• 9211","12","8680","2026-12-26","Paneer tikka","","sample-a","","2026-11-02"],
  ["Customer B","•••• 2355","6","4220","2026-12-25","Cappuccino"],
  ["Customer C","•••• 8291","4","2280","2026-12-25","Mojito"],
  ["Customer D","•••• 6342","16","12640","2026-12-24","Chicken biryani"],
  ["Customer E","•••• 7831","2","1310","2026-12-24","Masala dosa"],
  ["Customer F","•••• 2112","3","2140","2026-12-23","Chocolate shake"],
  ["Customer G","•••• 9820","8","5720","2026-12-22","Latte"],
  ["Customer H","•••• 4419","1","689","2026-12-22","Brownie"]
];

// Original rows had six fields. New customers are prepended, so existing
// records can keep a stable key counted from the end of the list.
export function useCustomers(email:string){
  const [rows,save]=useSaved(email,"Customers",seed);
  const records=rows.map((row,i)=>{
    const copy=row.slice();
    copy[7] ||= row[1]===seed[0][1]?"sample-a":"guest-"+(rows.length-i);
    return copy;
  });
  return [records,save] as const;
}
export const sampleMobiles=seed.map(row=>row[1]);
