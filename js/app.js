/* app.js — router, layout, auth (demo), dashboard, public pages, settings. */
const App = (() => {
  const root = document.getElementById("root");
  let menuOpen = false;

  /* ---------- tiny helpers ---------- */
  function esc(s){
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  }
  function fmtMoney(n){
    const v = Number(n) || 0;
    return "PKR " + v.toLocaleString("en-PK");
  }
  function fmtDate(iso){
    if(!iso) return "—";
    const d = new Date(iso);
    return isNaN(d) ? "—" : d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
  }
  function session(){
    try { return JSON.parse(localStorage.getItem("tas_session")); } catch(e){ return null; }
  }
  function setSession(s){ s ? localStorage.setItem("tas_session", JSON.stringify(s)) : localStorage.removeItem("tas_session"); }
  function canPlatform(){
    const s = session();
    return !!s && (s.role === "Owner" || s.role === "Super Admin");
  }
  function toast(msg, kind){
    const old = document.querySelector(".toast"); if(old) old.remove();
    const t = document.createElement("div");
    t.className = "toast " + (kind || "ok");
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(()=>t.remove(), 3200);
  }
  function modal(title, bodyHtml, buttons){
    const back = document.createElement("div");
    back.className = "modal-back";
    back.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="'+esc(title)+'">'
      + '<h3>'+esc(title)+'</h3>' + bodyHtml + '<div class="form-actions"></div></div>';
    const acts = back.querySelector(".form-actions");
    buttons.forEach(b=>{
      const el = document.createElement("button");
      el.className = "btn " + (b.cls || "");
      el.textContent = b.label;
      el.addEventListener("click", ()=>{
        if(b.fn){ const keepOpen = b.fn(); if(keepOpen === false) return; }
        back.remove();
      });
      acts.appendChild(el);
    });
    document.body.appendChild(back);
    back.addEventListener("click", e=>{ if(e.target === back) back.remove(); });
    const first = back.querySelector("button"); if(first) first.focus();
  }
  function setView(html){ document.getElementById("view").innerHTML = html; }
  function lockedHtml(msg){
    return '<div class="notice err"><strong>Not available.</strong> '
      + esc(msg || "Your role does not have access to this screen.") + '</div>'
      + '<a class="btn ghost" href="#/dashboard">Back to dashboard</a>';
  }
  function headHtml(title, countStr, sub, actions){
    let h = '<div class="page-head"><div class="grow"><h1>'+esc(title)+'</h1>'
      + (sub ? sub : (countStr !== "" ? '<p class="muted">'+esc(countStr)+' in this list</p>' : ""))
      + '</div>';
    (actions||[]).forEach(a=>{
      h += '<a class="btn '+(a[2]||"")+'" href="'+a[1]+'">'+esc(a[0])+'</a>';
    });
    return h + '</div>';
  }

  /* ---------- layout shell (app side) ---------- */
  function appShell(contentHtml){
    const s = session();
    let side = "";
    let lastGroup = "";
    MODULES.forEach(m=>{
      if(m.adminOnly && !canPlatform()) return;
      if(m.key === "auditlog" && !(s && (s.role === "Owner" || s.role === "Super Admin"))) return;
      if(m.group !== lastGroup){ side += '<div class="nav-group"><h4>'+esc(m.group)+'</h4>'; lastGroup = m.group; }
      const active = location.hash.indexOf("#/m/"+m.key) === 0 ? " active" : "";
      side += '<a href="#/m/'+m.key+'" class="'+active.trim()+'">'+esc(m.title)+'</a>';
    });
    side += '</div>';
    root.innerHTML =
      '<div class="app-shell">'
      + '<aside class="sidebar'+(menuOpen?" open":"")+'" id="sidebar" aria-label="Modules">'+side+'</aside>'
      + '<div class="scrim'+(menuOpen?" show":"")+'" id="scrim"></div>'
      + '<div>'
      + '<header class="topbar no-print">'
      + '<button class="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="'+menuOpen+'">☰</button>'
      + '<a class="brand" href="#/dashboard"><span class="brand-mark">S</span><span class="brand-name">Safar Desk</span></a>'
      + '<nav>'
      + '<a href="#/dashboard">Dashboard</a>'
      + '<a href="#/report/bookings">Reports</a>'
      + '<a href="#/settings">Settings</a>'
      + '<a class="btn accent small" href="#/upgrade">Do you want to make this DYNAMIC?</a>'
      + '<button class="btn ghost small" id="logoutBtn">'+esc(s ? s.name.split(" ")[0]+" · Sign out" : "Sign in")+'</button>'
      + '</nav></header>'
      + '<main class="app-main" id="view">'+contentHtml+'</main>'
      + '</div></div>';

    const mb = document.getElementById("menuBtn");
    if(mb) mb.addEventListener("click", ()=>{ menuOpen = !menuOpen; render(); });
    const sc = document.getElementById("scrim");
    if(sc) sc.addEventListener("click", ()=>{ menuOpen = false; render(); });
    const lb = document.getElementById("logoutBtn");
    if(lb) lb.addEventListener("click", ()=>{
      if(session()){ setSession(null); toast("Signed out of the demo.", "ok"); location.hash = "#/login"; }
      else location.hash = "#/login";
      render();
    });
    const active = root.querySelector(".sidebar a.active");
    if(active) active.scrollIntoView({block:"nearest"});
  }

  /* ---------- dashboard ---------- */
  function dashboard(){
    if(!requireLogin()) return;
    const c = k => Store.count(k);
    const sum = (mod, f) => Store.list(mod)
      .filter(r => r.status !== "cancelled")
      .reduce((s,r) => s + (Number(r[f]) || 0), 0);
    const revenue = sum("receipts","amount");
    let outstanding = 0;
    Store.list("bookings").forEach(b => {
      if(b.status !== "cancelled") outstanding += Store.bookingBalance(b.id);
    });
    const expenses = sum("expenses","amount");
    const pendingVisas = Store.list("visas").filter(v => v.status === "submitted").length;
    const unpaidInv = Store.list("invoices").filter(i => i.status === "unpaid").length;

    let html =
      '<div class="banner"><p><strong>Do you want to make this DYNAMIC?</strong> '
      + 'This demo stores data only in this browser. The next step is Python + PostgreSQL with real logins.</p>'
      + '<a class="btn accent" href="#/upgrade">See the upgrade steps</a></div>';

    html += headHtml("Salaam, " + (session() ? session().name.split(" ")[0] : "guest"),
      "Everything below is calculated live from your stored data.", "", []);

    html += '<div class="kpis">'
      + kpi("Customers", c("customers"), "people in your book")
      + kpi("Active bookings", Store.list("bookings").filter(b=>b.status!=="cancelled").length, "tours, tickets, visas, Umrah")
      + kpi("Payments received", fmtMoney(revenue), "receipts, cancelled excluded")
      + kpi("Outstanding balance", fmtMoney(outstanding), "price − payments, per booking")
      + kpi("Unpaid invoices", unpaidInv, "awaiting settlement")
      + kpi("Expenses", fmtMoney(expenses), "cancelled excluded")
      + kpi("Visas in process", pendingVisas, "status: submitted")
      + kpi("Packages", c("packages"), "tours, Umrah, Hajj")
      + '</div>';

    const recent = Store.list("bookings").slice(0,5);
    html += '<h2 style="margin-bottom:var(--space-3)">Recent bookings</h2><div class="table-wrap"><table>'
      + '<thead><tr><th>Customer</th><th>Package</th><th>Travel</th><th class="num">Price</th>'
      + '<th class="num">Balance</th><th>Status</th></tr></thead><tbody>';
    if(!recent.length) html += '<tr><td colspan="6"><div class="empty"><strong>No bookings yet</strong>Add one from Sales → Bookings.</div></td></tr>';
    recent.forEach(b=>{
      const st = String(b.status||"");
      html += '<tr><td><a href="#/m/bookings/'+b.id+'">'+esc(displayRef("customers",b.customer))+'</a></td>'
        + '<td>'+esc(displayRef("packages",b.package))+'</td><td>'+esc(fmtDate(b.travelDate))+'</td>'
        + '<td class="num">'+fmtMoney(b.price)+'</td>'
        + '<td class="num">'+fmtMoney(Store.bookingBalance(b.id))+'</td>'
        + '<td><span class="badge '+badgeCls(st)+'">'+esc(st)+'</span></td></tr>';
    });
    html += '</tbody></table></div>';
    html += '<div class="form-actions" style="margin-top:var(--space-5)">'
      + '<a class="btn" href="#/m/bookings/new">New booking</a>'
      + '<a class="btn ghost" href="#/report/bookings">Bookings report</a>'
      + '<a class="btn ghost" href="#/admin">Super admin panel</a></div>';
    appShell(html);
  }
  function kpi(label, value, hint){
    return '<div class="kpi"><div class="label">'+esc(label)+'</div>'
      + '<div class="value">'+(typeof value === "number" ? value : esc(value))+'</div>'
      + '<div class="hint">'+esc(hint)+'</div></div>';
  }
  function displayRef(mod, id){
    const r = Store.get(mod, id);
    return r ? (r.name || r.title || r.id) : "—";
  }
  function badgeCls(v){
    const s = String(v).toLowerCase();
    if(["confirmed","paid","approved","active"].includes(s)) return "ok";
    if(["pending","submitted"].includes(s)) return "warn";
    if(["cancelled","rejected"].includes(s)) return "err";
    return "brand";
  }

  /* ---------- settings (singleton + export/import) ---------- */
  function settingsView(){
    if(!requireLogin()) return;
    const s = Store.list("settings")[0] || { company:"Safar Desk", currency:"PKR", phone:"042-3571-2200", address:"12-B, Gulberg III, Lahore" };
    let html = headHtml("Settings", "Company profile, data export and demo reset.", "", []);
    html += '<div class="form-card"><form id="setFrm"><div class="form-grid">'
      + fieldHtml("company","Company name","text",s.company)
      + fieldHtml("currency","Currency","text",s.currency)
      + fieldHtml("phone","Phone","tel",s.phone)
      + fieldHtml("address","Address","text",s.address)
      + '</div><div class="form-actions"><button class="btn accent" type="submit">Save settings</button></div></form></div>';
    html += '<div class="cards" style="margin-top:var(--space-5)">'
      + '<div class="card"><h3>Export data</h3><p>Download every module as one JSON file — a real backup.</p>'
      + '<div class="form-actions"><button class="btn" id="expBtn">Export JSON</button></div></div>'
      + '<div class="card"><h3>Import data</h3><p>Restore a previously exported JSON file. This replaces current data.</p>'
      + '<div class="form-actions"><input type="file" id="impFile" accept="application/json" class="input" aria-label="Choose JSON file"></div></div>'
      + '<div class="card"><h3>Reset demo data</h3><p>Brings back the original sample records.</p>'
      + '<div class="form-actions"><button class="btn danger" id="resetBtn">Reset demo</button></div></div></div>';
    appShell(html);

    document.getElementById("setFrm").addEventListener("submit", e=>{
      e.preventDefault();
      const data = {};
      ["company","currency","phone","address"].forEach(k=>{
        data[k] = document.getElementById("f_"+k).value.trim();
        if(!data[k]){ toast("All settings fields are required.", "err"); throw new Error("validation"); }
      });
      const existing = Store.list("settings")[0];
      if(existing) Store.update("settings", existing.id, data, session());
      else Store.create("settings", data, session());
      toast("Settings saved.", "ok");
    });
    document.getElementById("expBtn").addEventListener("click", ()=>{
      const blob = new Blob([Store.exportAll()], {type:"application/json"});
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "safar-desk-backup-" + new Date().toISOString().slice(0,10) + ".json";
      a.click(); URL.revokeObjectURL(a.href);
      toast("Backup downloaded.", "ok");
    });
    document.getElementById("impFile").addEventListener("change", e=>{
      const file = e.target.files[0]; if(!file) return;
      const fr = new FileReader();
      fr.onload = () => {
        try { Store.importAll(fr.result); toast("Data imported.", "ok"); render(); }
        catch(err){ toast("Import failed: " + err.message, "err"); }
      };
      fr.readAsText(file);
    });
    document.getElementById("resetBtn").addEventListener("click", ()=>{
      modal("Reset demo data?",
        '<p class="muted">All records you added in this browser will be replaced by the original sample data.</p>',
        [{label:"Keep my data", cls:"ghost"},
         {label:"Reset demo", cls:"danger", fn:()=>{ Store.resetDemo(); toast("Demo data restored.", "ok"); }}]);
    });
  }
  function fieldHtml(name, label, type, val){
    return '<div class="field"><label for="f_'+name+'">'+esc(label)+'</label>'
      + '<input class="input" type="'+type+'" id="f_'+name+'" value="'+esc(val||"")+'"></div>';
  }

  /* ---------- super admin panel ---------- */
  function adminView(){
    if(!canPlatform()){ appShell(lockedHtml()); return; }
    const c = k => Store.count(k);
    let html = headHtml("Super admin panel", "Platform-level modules: tenants, plans and subscriptions.", "", []);
    html += '<div class="kpis">'
      + kpi("Tenants", c("tenants"), "agencies on the platform")
      + kpi("Plans", c("plans"), "published monthly plans")
      + kpi("Subscriptions", c("subscriptions"), "active + cancelled kept")
      + kpi("Subscription payments", fmtMoney(Store.list("subpayments").filter(r=>r.status!=="cancelled").reduce((s,r)=>s+Number(r.amount||0),0)), "collected (cancelled excluded)")
      + '</div>';
    html += '<div class="cards">'
      + [['Tenants','tenants'],['Plans','plans'],['Subscriptions','subscriptions'],['Subscription payments','subpayments']]
        .map(p=>'<div class="card"><h3>'+p[0]+'</h3><p>Open the full CRUD screen.</p>'
          + '<div class="form-actions"><a class="btn" href="#/m/'+p[1]+'">Open '+p[0].toLowerCase()+'</a></div></div>').join("")
      + '</div>';
    appShell(html);
  }

  /* ---------- upgrade (DYNAMIC) page ---------- */
  function upgradeView(){
    const html =
      '<div class="public"><div class="section"><h1>Do you want to make this DYNAMIC?</h1>'
      + '<p style="margin-top:var(--space-3)">Right now every record you create lives only in <strong>this browser’s localStorage</strong>. '
      + 'It is a working demo of the system — but it is single-user and device-bound.</p>'
      + '<div class="notice info" style="margin-top:var(--space-5)"><strong>The next step:</strong> Python (Flask) + PostgreSQL with real logins, many users at once, and a live server.</div>'
      + '<ol class="steps">'
      + '<li><span><strong>Backend.</strong> A Flask app (app.py) with a PostgreSQL database replaces localStorage. The screen code stays — only data.js becomes API calls.</span></li>'
      + '<li><span><strong>Real logins.</strong> Passwords hashed with bcrypt, sessions or JWT, and the roles you already see (owner, agent, accountant, customer) enforced on the server.</span></li>'
      + '<li><span><strong>Many users.</strong> Every agent works on the same live data from any device or branch, with the audit log recording who did what.</span></li>'
      + '<li><span><strong>Live server.</strong> The app is published at its own address with its own database; daily backups are scheduled.</span></li>'
      + '<li><span><strong>Migrate.</strong> Use the Export JSON button in Settings — the same file loads into the new database.</span></li>'
      + '</ol>'
      + '<div class="form-actions" style="margin-top:var(--space-5)">'
      + '<a class="btn ghost" href="#/dashboard">Back to dashboard</a>'
      + '<a class="btn ghost" href="#/pricing">See plans</a></div>'
      + '</div></div>';
    root.innerHTML = publicShell(html, true);
  }

  /* ---------- public pages ---------- */
  function publicShell(content, isAuthed){
    const s = session();
    const links = [["Home","#/"],["About","#/about"],["Features","#/features"],["Services","#/services"],["Contact","#/contact"],["Pricing","#/pricing"]];
    return '<header class="topbar">'
      + '<a class="brand" href="#/"><span class="brand-mark">S</span><span class="brand-name">Safar Desk</span></a>'
      + '<nav>' + links.map(l=>'<a href="'+l[1]+'">'+l[0]+'</a>').join("")
      + (s ? '<a href="#/dashboard">Dashboard</a><button class="btn ghost small" id="pLogout">Sign out</button>'
           : '<a href="#/login">Sign in</a><a class="btn accent small" href="#/signup">Sign up</a>')
      + '</nav></header>' + content
      + '<footer class="public" style="padding-top:var(--space-6);border-top:1px solid var(--line)">'
      + '<p class="muted">Safar Desk — tours, tickets, visas and Umrah. '
      + 'This is a front-end demo: no real passwords or card details are collected, and data lives in this browser only.</p></footer>';
  }
  function bindPublicLogout(){
    const b = document.getElementById("pLogout");
    if(b) b.addEventListener("click", ()=>{ setSession(null); toast("Signed out.", "ok"); location.hash = "#/"; });
  }

  function homeView(){
    const hero =
      '<section class="hero"><div>'
      + '<h1>Every tour, ticket, visa and Umrah file — in one calm desk.</h1>'
      + '<p style="margin-top:var(--space-3)">Safar Desk keeps customers, bookings and money in order for Pakistani travel agencies.</p>'
      + '<div class="hero-cta"><a class="btn accent" href="#/signup">Start free demo</a>'
      + '<a class="btn ghost" href="#/services">See services</a></div>'
      + '<p class="hero-note">Demo mode: data stays in your browser.</p></div>'
      + '<div class="hero-art" role="img" aria-label="Illustration of a flight path over mountains">'
      + '<svg viewBox="0 0 400 300" fill="none" aria-hidden="true">'
      + '<path d="M20 260 L120 150 L190 210 L280 80 L380 200" stroke="var(--brand)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="280" cy="80" r="12" fill="var(--accent)"/>'
      + '<path d="M40 260 H370" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/></svg></div></section>';
    const cards =
      '<section class="section"><h2>What the desk handles</h2><div class="cards">'
      + [["Tours","Domestic and international packages with full itineraries."],
         ["Tickets","Flight bookings with fare, dates and status."],
         ["Visas","Applications tracked from submission to decision."],
         ["Umrah & Hajj","Groups, seats, hotels near the Haram."]]
        .map(c=>'<div class="card"><h3>'+c[0]+'</h3><p>'+c[1]+'</p></div>').join("")
      + '</div></section>';
    root.innerHTML = publicShell(hero + cards);
    bindPublicLogout();
  }

  function aboutView(){
    root.innerHTML = publicShell(
      '<div class="public"><div class="section"><h1>About Safar Desk</h1>'
      + '<p style="margin-top:var(--space-3)">Safar Desk is a management system for travel agencies that sell tours, tickets, visas and Umrah packages. '
      + 'It gives the owner, travel agents and the accountant one shared desk: customers, documents, quotations, bookings, suppliers, invoices and receipts.</p>'
      + '<p style="margin-top:var(--space-3)">The system follows one simple rule the accounts team can trust: <strong>the balance of every booking always equals its price minus its payments</strong>.</p>'
      + '</div></div>');
    bindPublicLogout();
  }

  function featuresView(){
    root.innerHTML = publicShell(
      '<div class="public"><div class="section"><h1>Features</h1>'
      + '<div class="cards">'
      + [["28 modules","Customers to subscription payments, each with full create, read, update and delete."],
         ["Booking balance","Every booking shows price, paid and live balance."],
         ["Finance safety","Invoices, receipts, refunds and expenses are never erased — only cancelled with a reason."],
         ["Audit log","Every create, update and delete is written automatically."],
         ["Reports","Printable per-module reports and JSON export / import."],
         ["Roles","Owner, travel agent, accountant and customer views."]]
        .map(c=>'<div class="card"><h3>'+c[0]+'</h3><p>'+c[1]+'</p></div>').join("")
      + '</div></div></div>');
    bindPublicLogout();
  }

  function servicesView(){
    root.innerHTML = publicShell(
      '<div class="public"><div class="section"><h1>Services</h1>'
      + '<p style="margin-top:var(--space-3)">Four services, one system.</p>'
      + '<div class="cards">'
      + [["Tour packages","Hunza, Skardu, Dubai, Turkey — packages, itineraries, hotels and transport."],
         ["Flight tickets","Search, book and track fares and ticket status per customer."],
         ["Visa processing","Applications with fees, dates and approval status."],
         ["Umrah & Hajj","Groups with seats, Makkah and Madinah hotels, premium and economy packages."]]
        .map(c=>'<div class="card"><h3>'+c[0]+'</h3><p>'+c[1]+'</p></div>').join("")
      + '</div><div class="form-actions"><a class="btn accent" href="#/contact">Ask about a service</a></div></div></div>');
    bindPublicLogout();
  }

  function contactView(){
    root.innerHTML = publicShell(
      '<div class="public"><div class="section"><h1>Contact us</h1>'
      + '<p style="margin-top:var(--space-3)">Send a message — in this demo it is stored in the Messages module inside the app.</p>'
      + '<div class="form-card" style="margin-top:var(--space-5)"><form id="cFrm" novalidate><div class="form-grid">'
      + fieldHtml("name","Your name","text","")
      + fieldHtml("email","Email","email","")
      + fieldHtml("subject","Subject","text","")
      + '<div class="field full"><label for="f_message">Message</label>'
      + '<textarea class="textarea" id="f_message"></textarea><span class="field-error" id="err_message"></span></div>'
      + '</div><div class="form-actions"><button class="btn accent" type="submit">Send message</button>'
      + '<span class="field-error" id="cErr"></span></div></form></div></div></div>');
    bindPublicLogout();
    document.getElementById("cFrm").addEventListener("submit", e=>{
      e.preventDefault();
      const name = document.getElementById("f_name").value.trim();
      const email = document.getElementById("f_email").value.trim();
      const msg = document.getElementById("f_message").value.trim();
      const err = document.getElementById("cErr");
      if(!name || !msg){ err.textContent = "Name and message are required."; return; }
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ err.textContent = "Please enter a valid email."; return; }
      Store.create("messages", {
        name, email, subject: document.getElementById("f_subject").value.trim(), message: msg, status:"new"
      }, {name:name, role:"Customer"});
      err.textContent = "";
      toast("Message received — the team will reply, insha’Allah.", "ok");
      e.target.reset();
    });
  }

  /* ---------- pricing / signup / login ---------- */
  function pricingView(){
    root.innerHTML = publicShell(
      '<div class="public"><div class="section"><h1>Pricing</h1>'
      + '<div class="card pricing-card"><h2>Safar Desk plan</h2>'
      + '<div class="price">PKR 6,000 <small>/ month</small></div>'
      + '<ul class="plan-list">'
      + '<li>All 28 modules for one agency</li>'
      + '<li>Unlimited customers and bookings</li>'
      + '<li>Printable reports and JSON backup</li>'
      + '<li>Audit log and role-based access</li>'
      + '<li>Cancel or reverse finance records safely</li>'
      + '</ul>'
      + '<a class="btn accent" href="#/signup">Start the demo</a>'
      + '<p class="muted" style="margin-top:var(--space-3)">Demo only — no card details are ever collected.</p>'
      + '</div></div></div>');
    bindPublicLogout();
  }

  function loginView(){
    const html =
      '<div class="auth-wrap"><div class="card auth-card"><h2 style="margin-bottom:var(--space-2)">Sign in</h2>'
      + '<p class="muted" style="margin-bottom:var(--space-4)">Demo login: any email and any password opens the desk. No real password is stored.</p>'
      + '<form id="lFrm" novalidate><div class="form-grid">'
      + '<div class="field full"><label for="f_email">Email</label><input class="input" type="email" id="f_email" placeholder="you@example.pk">'
      + '<span class="field-error" id="err_email"></span></div>'
      + '<div class="field full"><label for="f_pass">Password (demo)</label><input class="input" type="password" id="f_pass" placeholder="anything works in the demo">'
      + '<span class="field-error" id="err_pass"></span></div>'
      + '<div class="field full"><label for="f_role">I am a…</label><select class="select" id="f_role">'
      + ["Owner","Travel Agent","Accountant","Super Admin"].map(r=>'<option>'+r+'</option>').join("")
      + '</select></div></div>'
      + '<div class="form-actions"><button class="btn accent" type="submit">Sign in</button>'
      + '<a class="btn ghost" href="#/signup">Need an account?</a></div></form></div></div>';
    root.innerHTML = publicShell(html);
    bindPublicLogout();
    document.getElementById("lFrm").addEventListener("submit", e=>{
      e.preventDefault();
      const email = document.getElementById("f_email").value.trim();
      const pass = document.getElementById("f_pass").value;
      const role = document.getElementById("f_role").value;
      const eErr = document.getElementById("err_email"), pErr = document.getElementById("err_pass");
      eErr.textContent = ""; pErr.textContent = "";
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ eErr.textContent = "Enter a valid email."; return; }
      if(!pass){ pErr.textContent = "Enter any demo password."; return; }
      setSession({ name: email.split("@")[0].replace(/[._]/g," ").replace(/\b\w/g,c=>c.toUpperCase()), email, role });
      toast("Signed in as " + role + " (demo).", "ok");
      location.hash = "#/dashboard";
    });
  }

  function signupView(){
    const html =
      '<div class="auth-wrap"><div class="card auth-card"><h2 style="margin-bottom:var(--space-2)">Sign up</h2>'
      + '<p class="muted" style="margin-bottom:var(--space-4)">Creates a demo session only — no real password is stored anywhere.</p>'
      + '<form id="sFrm" novalidate><div class="form-grid">'
      + '<div class="field full"><label for="f_name">Full name</label><input class="input" id="f_name"><span class="field-error" id="err_name"></span></div>'
      + '<div class="field full"><label for="f_agency">Agency name</label><input class="input" id="f_agency"><span class="field-error" id="err_agency"></span></div>'
      + '<div class="field full"><label for="f_email">Email</label><input class="input" type="email" id="f_email"><span class="field-error" id="err_email"></span></div>'
      + '<div class="field full"><label for="f_pass">Password (demo)</label><input class="input" type="password" id="f_pass"><span class="field-error" id="err_pass"></span></div>'
      + '<div class="field full"><label for="f_role">Role</label><select class="select" id="f_role">'
      + ["Owner","Travel Agent","Accountant"].map(r=>'<option>'+r+'</option>').join("") + '</select></div>'
      + '</div><div class="form-actions"><button class="btn accent" type="submit">Create demo account</button>'
      + '<a class="btn ghost" href="#/login">I have one</a></div></form></div></div>';
    root.innerHTML = publicShell(html);
    bindPublicLogout();
    document.getElementById("sFrm").addEventListener("submit", e=>{
      e.preventDefault();
      const name = document.getElementById("f_name").value.trim();
      const agency = document.getElementById("f_agency").value.trim();
      const email = document.getElementById("f_email").value.trim();
      const pass = document.getElementById("f_pass").value;
      let ok = true;
      const show = (id,msg)=>{ document.getElementById(id).textContent = msg; ok = false; };
      if(!name) show("err_name","Name is required.");
      if(!agency) show("err_agency","Agency name is required.");
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) show("err_email","Enter a valid email.");
      if(!pass) show("err_pass","Any demo password works, but it cannot be empty.");
      if(!ok) return;
      setSession({ name, email, role: document.getElementById("f_role").value, agency });
      toast("Demo account ready. Welcome!", "ok");
      location.hash = "#/dashboard";
    });
  }

  /* ---------- router ---------- */
  function requireLogin(){
    if(!session()){ location.hash = "#/login"; return false; }
    return true;
  }
  function route(){
    menuOpen = false;
    const hash = location.hash || "#/";
    const parts = hash.replace(/^#\//,"").split("/").filter(Boolean);
    const p0 = parts[0] || "";

    if(p0 === "m" && parts[1]){ if(requireLogin()) appShell(""); if(requireLogin()) Crud.route(parts[1], parts.slice(2)); return; }
    if(p0 === "report" && parts[1]){ if(requireLogin()){ appShell(""); Crud.reportView(parts[1]); } return; }

    switch(p0){
      case "": homeView(); return;
      case "about": aboutView(); return;
      case "features": featuresView(); return;
      case "services": servicesView(); return;
      case "contact": contactView(); return;
      case "pricing": pricingView(); return;
      case "login": loginView(); return;
      case "signup": signupView(); return;
      case "upgrade": upgradeView(); return;
      case "dashboard": dashboard(); return;
      case "settings": settingsView(); return;
      case "admin": adminView(); return;
      default:
        root.innerHTML = publicShell('<div class="public"><div class="section"><h1>Page not found</h1>'
          + '<p style="margin-top:var(--space-3)">That link does not exist.</p>'
          + '<div class="form-actions"><a class="btn" href="#/">Go home</a></div></div></div>');
        bindPublicLogout();
    }
  }

  function render(){ route(); }
  window.addEventListener("hashchange", render);

  /* ---------- boot ---------- */
  if(!localStorage.getItem("tas_db_v1")) Seed.run();
  route();
  if(!location.hash) location.hash = "#/";

  return { session, setSession, toast, modal, setView, headHtml, canPlatform, lockedHtml, render };
})();