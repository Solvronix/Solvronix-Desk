// Every page x user/device: JS errors, failed calls, overflow, dead skeletons, clipped fixed panels
import { browser,page,go,spa,OUT } from "./lib.mjs";
const set=process.argv[2];
const PAGES=[["all-apps"],["smart-home"],["Workspaces","Selling"],["Workspaces","Accounting"],["Workspaces","Stock"],["List","Customer"],["List","ToDo"],["List","ToDo","Kanban"],["List","Event","Calendar"],["Form","Customer","Audit Customer 0"],["Form","Customer","new-customer-1"],["Form","Sales Invoice","new-sales-invoice-1"],["Form","User","$me"],["Tree","Account"],["query-report","General Ledger"],["query-report","Stock Balance"],["List","Notification Log"],["print","Customer","Audit Customer 0"],["Form","Company","$co"],["List","File"]];
const SETS={classic:["sales@audit.test",{prof:"builtin-workspace"}],classicphone:["blocked@audit.test",{prof:"builtin-workspace",phone:1}],hc:["blocked@audit.test",{prof:"builtin-high-contrast"}],admin:["Administrator",{}],dark:["Administrator",{dark:1,mode:"dark"}],sales:["sales@audit.test",{}],blocked:["blocked@audit.test",{}],arabic:["arabic@audit.test",{}],phone:["Administrator",{phone:1}],arphone:["arabic@audit.test",{phone:1}],tablet:["sales@audit.test",{tablet:1}]};
const [user,o]=SETS[set]; const b=await browser(process.argv[3]||"chromium"); const p=await page(b,user,o); let n=0;
if(o.mode)await p.addInitScript(m=>localStorage.setItem("st_theme_mode",m),o.mode);
await go(p,"/desk"); if(o.prof){await p.evaluate(x=>frappe.xcall("solvronix_desk.theme_api.set_user_theme_profile",{profile_id:x}),o.prof);await go(p,"/desk")} const co=await p.evaluate(()=>frappe.defaults.get_default("company"));
for(const r of PAGES){ p.errs.length=0; const route=r.map(x=>x==="$me"?user:x==="$co"?co:x), name=route.join("-").replace(/[^\w-]/g,"").slice(0,40);
  try{ await spa(p,...route); await p.waitForTimeout(350);
    const f=await p.evaluate(()=>{const out=[],vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden";const de=document.documentElement,vw=innerWidth;
      if(de.scrollWidth>vw+1)out.push("overflow-x "+(de.scrollWidth-vw)+"px: "+[...document.querySelectorAll("body *")].filter(e=>vis(e)&&(e.getBoundingClientRect().right>vw+1||e.getBoundingClientRect().left<-1)&&!e.closest("[style*=overflow]")).slice(0,3).map(e=>e.tagName+"."+String(e.className.baseVal??e.className).split(" ").slice(0,2).join(".")).join(","));
      const sk=[...document.querySelectorAll("[class*=skeleton]")].filter(vis);if(sk.length)out.push("skeleton left: "+sk[0].className);
      const modal=[...document.querySelectorAll(".modal.show .modal-title")].map(x=>x.textContent.trim()+": "+(x.closest(".modal").querySelector(".modal-body")?.innerText||"").slice(0,120));if(modal.length)out.push("dialog "+modal.join("|"));
      const bar=document.querySelector("#st-top-toolbar"),r=bar&&bar.getBoundingClientRect();if(r&&vis(bar)){const kids=[...bar.querySelectorAll("button,a,input")].filter(vis).map(e=>[e,e.getBoundingClientRect()]);for(const[e,q]of kids)if(q.width&&(q.right>vw+1||q.left<-1))out.push("toolbar item off screen: "+(e.id||e.className||e.textContent).slice(0,40));
        for(let i=0;i<kids.length;i++)for(let j=i+1;j<kids.length;j++){const[a,x]=kids[i],[c,y]=kids[j];if(a.contains(c)||c.contains(a))continue;const w=Math.min(x.right,y.right)-Math.max(x.left,y.left),h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);if(w>3&&h>3)out.push("toolbar overlap "+(a.id||a.textContent.trim().slice(0,15))+" / "+(c.id||c.textContent.trim().slice(0,15)))}
        const head=[...document.querySelectorAll(".page-head")].find(vis);if(head&&head.getBoundingClientRect().top<r.bottom-2&&scrollY===0)out.push("page head under toolbar "+Math.round(head.getBoundingClientRect().top)+"<"+Math.round(r.bottom))}
      return [...new Set(out)]});
    const all=[...f,...new Set(p.errs)]; if(all.length)console.log(`[${set}] ${route.join("/")}\n   `+all.join("\n   ")); else n++;
    await p.screenshot({path:`${OUT}${set}-${name}.png`}); await p.evaluate(()=>{(window.cur_dialog&&cur_dialog.hide&&cur_dialog.hide());window.cur_frm&&(cur_frm.doc.__unsaved=0)});
  }catch(e){console.log(`[${set}] ${route.join("/")} SCRIPT ${e.message.split("\n")[0]}`)} }
if(o.prof)await p.evaluate(()=>frappe.xcall("solvronix_desk.theme_api.set_user_theme_profile",{profile_id:""}));
console.log(`[${set}] clean: ${n}/${PAGES.length} dir=${await p.evaluate(()=>document.documentElement.dir)}`); await b.close();
