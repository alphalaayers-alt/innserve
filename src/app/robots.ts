import { site } from "@/components/marketing";
export default function robots(){
  return {rules:{userAgent:"*",allow:"/",disallow:["/dashboard","/api/","/customer/","/waiter"]},sitemap:site+"/sitemap.xml"};
}
