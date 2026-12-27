import { useEffect, useId, useRef, type ReactNode } from "react";

export function RowActions({label,disabled,children}:{label:string;disabled?:boolean;children:ReactNode}) {
  const id=useId();
  const trigger=useRef<HTMLButtonElement>(null);
  const popup=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const menu=popup.current!;
    const button=trigger.current!;
    function place() {
      if (!menu.matches(":popover-open")) return;
      const rect=button.getBoundingClientRect();
      const bounds=button.closest(".order-scroll")!.getBoundingClientRect();
      if(rect.right<bounds.left || rect.left>bounds.right || rect.bottom<0 || rect.top>innerHeight) {
        menu.hidePopover();
        return;
      }
      const above=rect.bottom+menu.offsetHeight+16>innerHeight;
      menu.style.top=Math.max(8,above?rect.top-menu.offsetHeight-6:rect.bottom+6)+"px";
      menu.style.left=Math.max(8,rect.right-menu.offsetWidth)+"px";
    }
    menu.addEventListener("toggle",place);
    window.addEventListener("scroll",place,true);
    window.addEventListener("resize",place);
    return ()=>{
      menu.removeEventListener("toggle",place);
      window.removeEventListener("scroll",place,true);
      window.removeEventListener("resize",place);
    };
  },[]);

  return <>
    <button ref={trigger} className="order-more" popoverTarget={id}
      aria-label={label} disabled={disabled} onClick={event=>event.stopPropagation()}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        {[4,10,16].map(y=><circle key={y} cx="10" cy={y} r="1.7"/>)}
      </svg>
    </button>
    <div ref={popup} popover="auto" id={id} className="order-popup" onClick={event=>{event.stopPropagation();event.currentTarget.hidePopover()}}>
      {children}
    </div>
  </>;
}
