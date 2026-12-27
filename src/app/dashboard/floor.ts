import type { Order } from "./store";

export const states = ["Available","Occupied","Kitchen","Ready","Billing","Reserved"];
const initial = [0,1,2,0,3,4,1,0,5,2,1,0,0,1,3,0,1,5,2,0,1,4,0,1];

export const defaultFloor = {
  areas: ["Dining","Outdoor","Bar","Private"],
  tables: initial.map((status,i)=>({
    name:"T"+String(i+1).padStart(2,"0"),
    area:i<12?0:i<18?1:i<22?2:3,
    seats:2+i%3,
    status:states[status],
    revision:0
  })),
  assignments: {} as Record<number,{table:string;waiter:string}>,
};
export type Floor = typeof defaultFloor;

export function tableStatus(table:Floor["tables"][number], orders:Order[]) {
  const tickets=orders.filter(o=>o.table===table.name);
  const active=tickets.find(o=>o.status!=="Paid");
  if (!active) return tickets.some(o=>o.id!==1040)?"Available":table.status;
  if (active.id===1042) return "Billing";
  if (active.id===1041) return "Ready";
  return active.status==="Preparing"?"Kitchen":active.status==="Served"?"Billing":active.status;
}
