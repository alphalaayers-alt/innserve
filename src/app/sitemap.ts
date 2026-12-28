import { site } from "@/components/marketing";
import { publicPages } from "@/components/publicPages";
export default function sitemap(){
  return ["",...Object.keys(publicPages)].map(path=>({url:site+"/"+path}));
}
