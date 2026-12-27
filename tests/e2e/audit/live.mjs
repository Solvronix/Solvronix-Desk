import { browser,page,go,spa,idle,OUT,BASE } from "./lib.mjs"; const b=await browser(process.argv[2]||"chromium"); let ok=0; const ck=(n,c,x="")=>{c?ok++:console.log("FAIL [live]",n,JSON.stringify(x))};
const X=async(p,m,a)=>{await p.waitForFunction(()=>window.frappe&&frappe.xcall&&document.querySelector("#st-top-toolbar"),null,{timeout:20000});return p.evaluate(([m,a])=>frappe.xcall(m,a),[m,a])}; const TA="solvronix_desk.theme_api.";
const admin=await page(b,"Administrator"), user=await page(b,"sales@audit.test"), dirty=await page(b,"blocked@audit.test");
await Promise.all([go(admin,"/desk/all-apps"),go(user,"/desk/all-apps"),go(dirty,"/desk/customer/Audit Customer 0")]);
const st=await X(admin,TA+"get_theme_studio_state"), orig=st.published, prof=st.flags.active_profile||"";
try{
  ck("socket connected",await user.evaluate(()=>!!(frappe.realtime.socket&&frappe.realtime.socket.connected)));
  const accent=p=>p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--st-accent").trim().toUpperCase());
  await dirty.evaluate(()=>cur_frm.set_value("website","https://audit.test")); await dirty.waitForTimeout(500); ck("form is dirty",await dirty.evaluate(()=>cur_frm.is_dirty()));
  await user.evaluate(()=>window.__mark=1);
  await X(admin,TA+"publish_theme_config",{config:JSON.stringify({...orig,accent_color:"#0E7490"}),profile_id:prof}); await user.waitForTimeout(2500);
  ck("colour reaches another open Desk",(await accent(user))==="#0E7490",await accent(user)); ck("no reload for a colour",await user.evaluate(()=>window.__mark===1));
  /* the notice goes away by itself: watch from now on */ const told=dirty.waitForFunction(()=>/new layout/.test(document.body.innerText),null,{timeout:40000}).then(()=>true,()=>false); await X(admin,TA+"publish_theme_config",{config:JSON.stringify({...orig,desk_layout:orig.desk_layout==="Workspace"?"Standard":"Workspace"}),profile_id:prof}); await user.waitForFunction(()=>window.__mark!==1&&document.documentElement.dataset.stLayout==="workspace"&&document.querySelector("#st-top-toolbar"),null,{timeout:20000}).catch(()=>{});
  ck("layout reaches another open Desk",await user.evaluate(()=>document.documentElement.dataset.stLayout==="workspace"));
  ck("unsaved form kept",await dirty.evaluate(()=>window.cur_frm&&cur_frm.is_dirty()&&cur_frm.doc.website==="https://audit.test"));
  ck("user is told",await told); await dirty.screenshot({path:OUT+"live-dirty.png"});
}finally{await X(admin,TA+"publish_theme_config",{config:JSON.stringify(orig),profile_id:prof})}
await dirty.evaluate(()=>{cur_frm.doc.__unsaved=0});
// site policy: lock, schedule, profile choice
const flags=async o=>X(admin,TA+"save_theme_assignments",{data:JSON.stringify(st.assignments),switches:JSON.stringify(o)});
try{ await flags({theme_lock:1}); const r=await X(user,TA+"set_user_theme_profile",{profile_id:"builtin-dark"}).then(()=>"allowed",()=>"refused"); ck("locked: user cannot choose",r==="refused",r); await go(user,"/desk/all-apps"); ck("locked: no theme picker",!(await user.locator("#st-user-theme-profile").count())); }finally{await flags({theme_lock:st.flags.theme_lock?1:0})}
await X(user,TA+"set_user_theme_profile",{profile_id:"builtin-forest"}); await go(user,"/desk/all-apps"); ck("own profile kept after reload",await user.evaluate(()=>frappe.boot.st_active_theme_profile)==="builtin-forest");
const other=await X(admin,TA+"get_resolved_theme_runtime"); ck("others unaffected",other.active_profile!=="builtin-forest",other.active_profile); await X(user,TA+"set_user_theme_profile",{profile_id:""});
try{ await X(admin,TA+"save_theme_schedule",{data:JSON.stringify({enabled:1,profile_id:"builtin-high-contrast",activate_at:"2020-01-01 00:00:00",deactivate_at:"2099-01-01 00:00:00"})}); ck("schedule applies",(await X(user,TA+"get_resolved_theme_runtime")).active_profile==="builtin-high-contrast"); await X(admin,TA+"save_theme_schedule",{data:JSON.stringify({enabled:1,profile_id:"builtin-high-contrast",activate_at:"2020-01-01 00:00:00",deactivate_at:"2021-01-01 00:00:00"})}); ck("schedule ends",(await X(user,TA+"get_resolved_theme_runtime")).active_profile!=="builtin-high-contrast"); }finally{await X(admin,TA+"save_theme_schedule",{data:JSON.stringify(st.schedule)})}
// profile life cycle
await X(admin,TA+"manage_theme_profile",{action:"create",name:'Audit <b>"P"</b>',config:JSON.stringify(orig)}); let s2=await X(admin,TA+"get_theme_studio_state"); const np=s2.profiles.find(p=>/^Audit/.test(p.name)); ck("profile created",!!np); await X(user,TA+"set_user_theme_profile",{profile_id:np.id}); await X(admin,TA+"manage_theme_profile",{action:"delete",profile_id:np.id}); await user.waitForTimeout(1500);await go(user,"/desk/all-apps"); ck("deleted profile falls back",await user.evaluate(()=>frappe.boot.st_active_theme_profile)!==np.id&&await user.evaluate(()=>!!document.querySelector("#st-top-toolbar")));
ck("page errors",![admin,user,dirty].flatMap(p=>p.errs).filter(e=>!/theme_api.set_user_theme_profile|Theme selection is locked|^LOG Traceback/.test(e) /* a refused call also logs its traceback */).length,[...new Set([admin,user,dirty].flatMap(p=>p.errs))]);
console.log("[live] ok",ok); await b.close();
