import { useEffect, useState } from "react";

export type Settlement = {method:string;discount:number;upi:number;cash:number;total:number};
export type Order = { id: number; table: string; type: string; amount: number; status: string; items?: string[];
  payment?:Settlement; sentAt?: number; prices?: number[]; tax?: number; created?: string; customer?: string; customerId?:string; visitDate?:string; archived?: boolean; waiter?: string
};
export const closed = (order:Order) => ["Cancelled","Completed","Paid"].includes(order.status);
export const orderTime = () => new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
export const money = (amount: number) => "₹" + amount.toLocaleString("en-IN");

export function useSaved<T>(email: string, key: string, fallback: T) {
  const storageKey = "innserve.demo." + key + "." + email;
  const [data,setData] = useState<T>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) ?? "null") ?? fallback; }
    catch { return fallback; }
  });
  useEffect(()=>{
    function sync(event: StorageEvent) {
      if (event.key===storageKey && event.newValue) setData(JSON.parse(event.newValue));
    }
    window.addEventListener("storage",sync);
    return ()=>window.removeEventListener("storage",sync);
  },[storageKey]);
  function save(value: T) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
      setData(value);
      return true;
    } catch { window.alert("Could not save changes. Check browser storage."); }
  }
  return [data,save] as const;
}
