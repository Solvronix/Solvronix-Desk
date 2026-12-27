"""Test users + a few records for the browser audit, on a throw-away .test site only."""
import sys, json, os, frappe
from werkzeug.test import EnvironBuilder
from werkzeug.wrappers import Request
SITE = os.environ.get("AUDIT_SITE", "compat3.test")
assert SITE.endswith(".test"), "use a throw-away .test site"
frappe.init(site=SITE, sites_path="."); frappe.connect(); frappe.set_user("Administrator")
frappe.flags.mute_emails=True
def user(email, first, roles, block=()):
    u = frappe.get_doc("User", email) if frappe.db.exists("User", email) else frappe.new_doc("User")
    u.update({"email": email, "first_name": first, "send_welcome_email": 0, "enabled": 1, "user_type":"System User","language":"en"})
    u.roles=[]; [u.append("roles", {"role": r}) for r in roles if frappe.db.exists("Role", r)]
    u.block_modules=[]; [u.append("block_modules", {"module": m}) for m in block]
    u.save(ignore_permissions=True)
user("sales@audit.test","Sara Sales",["Sales User","Stock User","Accounts User"])
user("blocked@audit.test","Bilal Blocked",["Sales User","Stock User"],["Stock","Buying"])
user("arabic@audit.test","Amal Arabic",["System Manager","Sales Manager"]); frappe.db.set_value("User","arabic@audit.test","language","ar")
frappe.db.set_value("Language","ar","enabled",1)
c=frappe.defaults.get_global_default("company")
for i in range(3):
    n=f"Audit Customer {i}"
    if not frappe.db.exists("Customer",{"customer_name":n}):
        frappe.get_doc({"doctype":"Customer","customer_name":n,"customer_type":"Company"}).insert()
    # the scripts open customers by this name, whatever the site's naming rule is
    name=frappe.db.get_value("Customer",{"customer_name":n})
    if name!=n: frappe.rename_doc("Customer",name,n,force=True)
if not frappe.db.exists("Event",{"subject":["like","Audit%"]}):
    for s in ['Audit &lt;b&gt; <b>bold</b>','Audit <img src=x onerror="window.__xss=1"> evt']:
        frappe.get_doc({"doctype":"Event","subject":s,"starts_on":frappe.utils.add_days(frappe.utils.now(),1),"event_type":"Public"}).insert()
for t in range(3):
    if frappe.db.count("ToDo",{"description":["like","Audit%"]})<3: frappe.get_doc({"doctype":"ToDo","description":f"Audit todo {t}","allocated_to":"sales@audit.test"}).insert()
frappe.db.commit()
from frappe.sessions import Session
out={}
for u in ("Administrator","sales@audit.test","blocked@audit.test","arabic@audit.test"):
    frappe.local.request=Request(EnvironBuilder(path="/").get_environ()); frappe.local.request_ip="127.0.0.1"; frappe.local.form_dict=frappe._dict(sid="x")
    s=Session(u,resume=False,full_name=u,user_type="System User"); out[u]=s.sid; frappe.db.commit()
fd=os.open(sys.argv[1],os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600); os.write(fd,json.dumps(out).encode())
print("company",c,"| events",[e.subject for e in frappe.get_all("Event",fields=["subject"])],"| frappe",frappe.__version__)
frappe.destroy()
