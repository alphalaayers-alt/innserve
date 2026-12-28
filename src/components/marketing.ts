import type { Metadata } from "next";

export const site="https://www.innserve.in";
export const inbox="hello@innserve.com";
export const contactNumber="919635301453";
export const phoneLabel="+91 96353 01453";
export const taxNote="InnServe is not currently GST-registered. Both Core prices are final. No additional GST is charged.";
export const annual=12000;
export const monthly=1399;
export const compare="Twelve monthly payments total ₹16,788. Pay annually to save ₹4,788 (28.5%) over 12 months.";
export const availability=[
  ["Inventory","Record receipts, consumption and wastage manually. Check quantities against minimum levels."],
  ["Purchasing","Review low-stock suggestions, create purchase orders and update their status."],
  ["Recipes","Enter ingredient costs and selling prices to compare margins. Automatic stock deduction after a sale is planned."]
] as const;
export const inventoryNote="The browser demo includes manual stock updates, purchasing and recipe costing. Confirm availability for your plan. Automatic stock deduction is planned.";
export function seo(path:string,title:string,description:string,image="overview"):Metadata {
  const url=site+path;
  return {title,description,alternates:{canonical:url},openGraph:{title,description,url,siteName:"InnServe",type:"website",
    images:[{url:site+"/brand/"+image+".jpg",alt:title}]},twitter:{card:"summary_large_image",title,description,images:[site+"/brand/"+image+".jpg"]}};
}
