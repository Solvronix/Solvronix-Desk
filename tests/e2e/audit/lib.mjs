// Shared helpers for the browser audit. See README.md. Runs on a throw-away .test site only.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
export const HOST=process.env.HOST||"compat3.test", BASE=process.env.BASE||`http://${HOST}:8010`, OUT=(process.env.AUDIT_OUT||tmpdir()+"/desk-audit").replace(/\/?$/,"/");
export const SIDS=JSON.parse(readFileSync(process.env.AUDIT_SIDS,"utf8"));
if(!HOST.endsWith(".test"))throw new Error("The audit publishes themes and creates records: use a .test site");
mkdirSync(OUT,{recursive:true});
export const browser=async(kind="chromium")=>kind==="firefox"?pw.firefox.launch({firefoxUserPrefs:{"network.dns.localDomains":HOST}}):pw.chromium.launch({executablePath:`${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,args:["--no-sandbox",`--host-resolver-rules=MAP ${HOST} 127.0.0.1`]});
export const IGN=/socket\.io|WebSocket|favicon|net::ERR_ABORTED/;
export async function page(b,user,o={}){
  const ctx=await b.newContext({viewport:o.phone?{width:390,height:844}:o.tablet?{width:820,height:1180}:{width:1440,height:860},hasTouch:!!(o.phone||o.tablet),...(o.phone&&b.browserType().name()==="chromium"?{isMobile:true}:{}),colorScheme:o.dark?"dark":"light"});
  if(user)await ctx.addCookies([{name:"sid",value:SIDS[user],domain:HOST,path:"/"}]);
  const p=await ctx.newPage(); p.setDefaultTimeout(9000); p.errs=[];
  p.on("pageerror",e=>p.errs.push("JS "+(e.stack||e.message).split("\n").slice(0,2).join(" @ ").slice(0,260)));
  p.on("response",r=>{if(r.status()>=400&&!IGN.test(r.url()))p.errs.push(`HTTP ${r.status()} ${r.url().replace(BASE,"").slice(0,140)}`)});
  p.on("console",m=>{if(m.type()==="error"&&!IGN.test(m.text())&&!/Failed to load resource/.test(m.text()))p.errs.push("LOG "+m.text().slice(0,200))});
  await p.addInitScript(()=>{try{sessionStorage.setItem("audit","1")}catch{}});
  if(!o.keepAnn)await p.addInitScript(()=>document.addEventListener("DOMContentLoaded",()=>{const s=document.createElement("style");s.textContent="[id^=st-ann],[class^=st-ann]{display:none!important}";document.head.append(s)}));
  return p;
}
export const go=async(p,url)=>{await p.goto(BASE+url,{waitUntil:"domcontentloaded",timeout:30000});if(/^\/(desk|app)/.test(url)){await p.waitForSelector("#st-top-toolbar",{timeout:25000});await idle(p)}};
export const idle=async p=>{await p.waitForFunction(()=>window.frappe&&frappe.request&&frappe.request.ajax_count===0&&!document.querySelector("#freeze"),null,{timeout:12000}).catch(()=>{});await p.waitForTimeout(500)};
export const spa=async(p,...r)=>{await p.evaluate(r=>frappe.set_route(...r),r);await idle(p)};
export const pool=async(n,jobs)=>{await Promise.all(Array.from({length:n},async()=>{while(jobs.length)await jobs.shift()()}))};
