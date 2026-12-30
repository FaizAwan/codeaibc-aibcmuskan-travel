/* crud.js — one generic Create/Read/Update/Delete engine used by every module. */
const Crud = (() => {
  const state = {}; // per-module list state: search, filter, sort, page

  function cfg(mod){
    const m = MOD(mod);
    if(!m) return null;
    if(!state[mod]) state[mod] = { q:"", filter:"", sortKey:"", sortDir:1, page:1 };
    return m;
  }

  function display(m, rec, f){
    let v = rec[f.name];
    if(f.type === "ref"){
      const ref = Store.get(f.ref, v);
      return ref ? (f.titleFn ? f.titleFn(ref) : (ref.name || ref.title || ref.id)) : "—";
    }
    if(f.type === "checkbox") return v ? "Yes" : "No";
    if(f.type === "money") return fmtMoney(v);
    if(v === undefined || v === null || v === "") return "—";
    return String(v);
  }

  function badgeClass(v){
    const s = String(v||"").toLowerCase();
    if(["approved","paid","confirmed","active","ticketed","accepted","completed"].includes(s)) return "ok";
    if(["submitted","pending","part paid","contacted","new","sent","draft","booked"].includes(s)) return "warn";
    if(["rejected","cancelled","disabled","suspended","closed"].includes(s)) return "err";
    return "brand";
  }

  /* ---------- LIST ---------- */
  function listView(mod){
    const m = cfg(mod), st = state[mod];
    if(!m) return notFound();
    if(m.adminOnly && !App.canPlatform()) { App.setView(App.lockedHtml()); return; }

    let rows = Store.list(mod);
    if(m.readOnly) rows = Store.list(mod); // audit log comes from Store automatically

    const fields = m.fields;
    const filterField = fields.find(f => f.options);

    // search
    if(st.q){
      const q = st.q.toLowerCase();
      rows = rows.filter(r => fields.some(f =>
        String(display(m, r, f)).toLowerCase().includes(q)));
    }
    // filter
    if(filterField && st.filter){
      rows = rows.filter(r => String(r[filterField.name]) === st.filter);
    }
    // sort
    if(st.sortKey){
      const f = fields.find(x => x.name === st.sortKey);
      rows.sort((a,b) => {
        let va = display(m,a,f||{name:st.sortKey}), vb = display(m,b,f||{name:st.sortKey});
        const na = Number(va.replace(/[^\d.-]/g,"")), nb = Number(vb.replace(/[^\d.-]/g,""));
        if(!isNaN(na) && !isNaN(nb) && va.match(/[\d]/)) return (na-nb)*st.sortDir;
        return String(va).localeCompare(String(vb))*st.sortDir;
      });
    }

    const PER = 8;
    const pages = Math.max(1, Math.ceil(rows.length/PER));
    st.page = Math.min(st.page, pages);
    const slice = rows.slice((st.page-1)*PER, st.page*PER);

    const cols = fields.filter((f,i)=> i < 5 || f.type==="money");
    const extras = m.extraCols || [];

    let html = App.headHtml(m.title, rows.length,
      m.readOnly ? "" : (mod==='bookings' ? '' : ''),
      m.readOnly ? [] : [["New " + singular(m.title), '#/m/'+mod+'/new', 'accent']]);
    html += '<div class="toolbar no-print">'
      + '<input class="input" id="q" placeholder="Search…" value="'+esc(st.q)+'" aria-label="Search records">'
      + (filterField ? '<select class="select" id="flt" aria-label="Filter by '+esc(filterField.label)+'">'
          + '<option value="">All '+esc(filterField.label.toLowerCase())+'</option>'
          + filterField.options.map(o=>'<option value="'+esc(o)+'"'+(st.filter===o?" selected":"")+'>'
              + esc(o) + '</option>').join("") + '</select>' : "")
      + '<a class="btn ghost small" href="#/report/'+mod+'">Print report</a></div>';

    html += '<div class="table-wrap"><table><thead><tr>'
      + cols.map(c=>'<th data-sort="'+c.name+'">'+esc(c.label)+(st.sortKey===c.name?(st.sortDir>0?" ▲":" ▼"):"")+'</th>').join("")
      + extras.map(e=>'<th class="num">'+esc(e.label)+'</th>').join("")
      + '<th class="no-print">Actions</th></tr></thead><tbody>';

    if(slice.length === 0){
      html += '<tr><td colspan="9"><div class="empty"><strong>Nothing here yet</strong>'
        + (st.q || st.filter ? 'Try clearing the search or filter.' :
          (m.readOnly ? 'Actions will appear here automatically as staff work.' :
          'Use the “New ' + singular(m.title) + '” button to add the first record.'))
        + '</div></td></tr>';
    } else {
      slice.forEach(r=>{
        html += '<tr>' + cols.map(c=>{
            const cls = c.type==="money" ? " num" : "";
            const val = display(m,r,c);
            const badged = c.options ? '<span class="badge '+badgeClass(val)+'">'+esc(val)+'</span>' : esc(val);
            return '<td class="'+cls+'">'+badged+'</td>';
          }).join("")
          + extras.map(e=>'<td class="num">'+e.fn(r)+'</td>').join("")
          + '<td class="no-print"><div class="row-actions">'
          + '<a class="btn ghost small" href="#/m/'+mod+'/'+r.id+'">View</a>'
          + (m.readOnly ? "" :
              '<a class="btn ghost small" href="#/m/'+mod+'/'+r.id+'/edit">Edit</a>'
              + '<button class="btn danger small" data-del="'+r.id+'">'+(m.cancelOnly?"Cancel":"Delete")+'</button>')
          + '</div></td></tr>';
      });
    }
    html += '</tbody></table></div>'
      + '<div class="pager no-print"><span class="muted">'
      + rows.length + ' record(s), page ' + st.page + ' of ' + pages + '</span>'
      + '<button class="btn ghost small" id="prev"'+(st.page<=1?" disabled":"")+'>Prev</button>'
      + '<button class="btn ghost small" id="next"'+(st.page>=pages?" disabled":"")+'>Next</button></div>';

    App.setView(html);
    wireList(mod, m);
  }

  function wireList(mod, m){
    const st = state[mod];
    const q = document.getElementById("q");
    if(q) q.addEventListener("input", ()=>{ st.q = q.value; st.page = 1; listView(mod); });
    const flt = document.getElementById("flt");
    if(flt) flt.addEventListener("change", ()=>{ st.filter = flt.value; st.page = 1; listView(mod); });
    document.querySelectorAll("th[data-sort]").forEach(th=>{
      th.addEventListener("click", ()=>{
        const k = th.getAttribute("data-sort");
        if(st.sortKey === k) st.sortDir *= -1; else { st.sortKey = k; st.sortDir = 1; }
        listView(mod);
      });
    });
    const p = document.getElementById("prev"), n = document.getElementById("next");
    if(p) p.addEventListener("click", ()=>{ st.page--; listView(mod); });
    if(n) n.addEventListener("click", ()=>{ st.page++; listView(mod); });
    document.querySelectorAll("[data-del]").forEach(btn=>{
      btn.addEventListener("click", ()=> confirmRemove(mod, m, btn.getAttribute("data-del")));
    });
  }

  /* ---------- DELETE / CANCEL with confirmation ---------- */
  function confirmRemove(mod, m, id){
    const rec = Store.get(mod, id);
    if(!rec) return;
    const isCancel = !!m.cancelOnly;
    App.modal(
      (isCancel ? "Cancel / reverse this record?" : "Delete this record?"),
      isCancel
        ? '<p class="muted">“'+esc(titleOf(m,rec))+'” will be kept but marked <span class="badge err">cancelled</span>. Finance records are never erased.</p>'
          + '<div class="field"><label for="reason">Reason (required)</label>'
          + '<textarea class="textarea" id="reason" required></textarea>'
          + '<span class="field-error" id="reasonErr"></span></div>'
        : '<p class="muted">“'+esc(titleOf(m,rec))+'” will be removed permanently. This cannot be undone.</p>',
      [
        {label:"Keep it", cls:"ghost"},
        {label: isCancel ? "Confirm cancel" : "Yes, delete", cls:"danger", fn:()=>{
          if(isCancel){
            const reason = document.getElementById("reason").value.trim();
            if(!reason){ document.getElementById("reasonErr").textContent = "Please write a reason."; return false; }
            Store.cancel(mod, id, reason, App.session());
            App.toast("Record cancelled — the record is kept with your reason.", "ok");
          } else {
            Store.remove(mod, id, App.session());
            App.toast("Record deleted.", "ok");
          }
          listView(mod);
        }}
      ]
    );
  }

  /* ---------- FORM (create / update) ---------- */
  function formView(mod, id){
    const m = cfg(mod);
    if(!m) return notFound();
    if(m.adminOnly && !App.canPlatform()) { App.setView(App.lockedHtml()); return; }
    if(m.readOnly) { App.setView(App.lockedHtml("The audit log is written automatically and is read-only.")); return; }
    const rec = id ? Store.get(mod, id) : null;
    if(id && !rec){ App.setView(App.lockedHtml("Record not found.")); return; }

    let html = App.headHtml((id?"Edit ":"New ") + singular(m.title), "", "",
      [["Back to list", '#/m/'+mod, 'ghost']]);
    html += '<div class="form-card"><form id="frm" novalidate><div class="form-grid">';
    m.fields.forEach(f=>{
      const v = rec ? (rec[f.name] !== undefined ? rec[f.name] : (f.default||"")) : (f.default||"");
      const req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
      const fid = "f_" + f.name;
      html += '<div class="field'+(f.full||f.type==="textarea"?" full":"")+'">'
        + '<label for="'+fid+'">'+esc(f.label)+req+'</label>';
      if(f.type==="textarea"){
        html += '<textarea class="textarea" id="'+fid+'" name="'+f.name+'">'+esc(v)+'</textarea>';
      } else if(f.type==="select"){
        html += '<select class="select" id="'+fid+'" name="'+f.name+'">'
          + '<option value="">— choose —</option>'
          + f.options.map(o=>'<option'+(v===o?" selected":"")+'>'+esc(o)+'</option>').join("")
          + '</select>';
      } else if(f.type==="ref"){
        const opts = Store.list(f.ref);
        html += '<select class="select" id="'+fid+'" name="'+f.name+'">'
          + '<option value="">— choose —</option>'
          + opts.map(o=>'<option value="'+esc(o.id)+'"'+(String(v)===String(o.id)?" selected":"")+'>'
              + esc(f.titleFn ? f.titleFn(o) : (o.name||o.title||o.id)) + '</option>').join("")
          + '</select>';
      } else if(f.type==="checkbox"){
        html += '<input class="input" style="width:auto;min-width:24px" type="checkbox" id="'+fid+'" name="'+f.name+'"'+(v?" checked":"")+'>';
      } else {
        const t = f.type==="money"||f.type==="number" ? "number" : (f.type==="email"?"email":(f.type==="tel"?"tel":f.type));
        html += '<input class="input" type="'+t+'" id="'+fid+'" name="'+f.name+'" value="'+esc(v)+'"'
          + (t==="number"?' min="0" step="any"':"") + ' inputmode="'+(t==="number"?"decimal":"text")+'">';
      }
      html += '<span class="field-error" id="err_'+f.name+'"></span></div>';
    });
    html += '</div><div class="form-actions">'
      + '<button type="submit" class="btn accent">'+(id?"Save changes":"Create record")+'</button>'
      + '<a class="btn ghost" href="'+(id?'#/m/'+mod+'/'+id:'#/m/'+mod)+'">Discard</a>'
      + (id ? '<a class="btn ghost" href="#/m/'+mod+'">Cancel edit</a>' : '')
      + '</div></form></div>';
    App.setView(html);

    document.getElementById("frm").addEventListener("submit", ev=>{
      ev.preventDefault();
      if(validate(m)){
        const data = collect(m);
        if(id){ Store.update(mod, id, data, App.session()); App.toast("Changes saved.", "ok"); }
        else { Store.create(mod, data, App.session()); App.toast(singular(m.title)+" created.", "ok"); }
        state[mod].page = 1;
        listView(mod);
      }
    });
  }

  function collect(m){
    const data = {};
    m.fields.forEach(f=>{
      const el = document.getElementById("f_"+f.name);
      if(!el) return;
      if(f.type==="checkbox") data[f.name] = el.checked;
      else if(f.type==="money"||f.type==="number") data[f.name] = el.value === "" ? "" : Number(el.value);
      else data[f.name] = el.value.trim();
    });
    return data;
  }

  function validate(m){
    let ok = true;
    m.fields.forEach(f=>{
      const el = document.getElementById("f_"+f.name);
      const err = document.getElementById("err_"+f.name);
      if(!el || !err) return;
      err.textContent = "";
      const v = f.type==="checkbox" ? el.checked : el.value.trim();
      if(f.required && (v === "" || v === false)){
        err.textContent = f.label + " is required."; ok = false;
      } else if(f.type==="email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){
        err.textContent = "Please enter a valid email address."; ok = false;
      } else if((f.type==="number"||f.type==="money") && v !== "" && (isNaN(Number(v)) || Number(v) < 0)){
        err.textContent = "Please enter a valid non-negative number."; ok = false;
      } else if(f.name==="stars" && v !== "" && (Number(v) < 1 || Number(v) > 5)){
        err.textContent = "Stars must be between 1 and 5."; ok = false;
      }
    });
    if(!ok) App.toast("Please fix the highlighted fields.", "err");
    return ok;
  }

  /* ---------- DETAIL ---------- */
  function detailView(mod, id){
    const m = cfg(mod);
    if(!m) return notFound();
    const rec = Store.get(mod, id);
    if(!rec){ App.setView(App.lockedHtml("Record not found.")); return; }

    let html = App.headHtml(singular(m.title) + " detail", "", "",
      [["Back", '#/m/'+mod, 'ghost']]
      .concat(m.readOnly ? [] : [["Edit", '#/m/'+mod+'/'+id+'/edit', '']])
    );
    if(rec.status === "cancelled" && rec.cancelReason){
      html += '<div class="notice err"><strong>Cancelled / reversed.</strong> Reason: '
        + esc(rec.cancelReason) + ' — on ' + esc(fmtDate(rec.cancelledAt)) + '. The record is kept for the accounts.</div>';
    }
    if(mod === "bookings"){
      const b = Store.get("bookings", id);
      html += '<div class="notice info"><strong>Balance rule:</strong> price '
        + fmtMoney(b.price) + ' − payments ' + fmtMoney(receiptsPaid(id))
        + ' = <strong>' + fmtMoney(Store.bookingBalance(id)) + '</strong> still due.</div>';
    }
    html += '<div class="table-wrap" style="padding:var(--space-5)"><dl class="detail-list">';
    m.fields.forEach(f=>{
      html += '<dt>'+esc(f.label)+'</dt><dd>'+esc(display(m, rec, f))+'</dd>';
    });
    html += '<dt>Created</dt><dd>'+esc(fmtDate(rec.createdAt))+'</dd></dl></div>';
    App.setView(html);
  }

  /* ---------- PRINTABLE REPORT ---------- */
  function reportView(mod){
    const m = cfg(mod);
    if(!m) return notFound();
    const rows = Store.list(mod);
    const cols = m.fields.filter((f,i)=> i < 6);
    let html = App.headHtml("Report — " + m.title, rows.length + " record(s)",
      '<p class="muted">Generated ' + esc(fmtDate(new Date().toISOString()))
      + ' · Safar Desk · data stored in this browser only</p>', []);
    html += '<div class="table-wrap"><table><thead><tr>'
      + cols.map(c=>'<th>'+esc(c.label)+'</th>').join("")
      + '</tr></thead><tbody>';
    if(!rows.length) html += '<tr><td colspan="'+cols.length+'"><div class="empty"><strong>No records</strong>Nothing to report yet.</div></td></tr>';
    rows.forEach(r=>{
      html += '<tr>' + cols.map(c=>{
        const v = display(m,r,c);
        return '<td class="'+(c.type==="money"?"num":"")+'">'+esc(v)+'</td>';
      }).join("") + '</tr>';
    });
    html += '</tbody></table></div>'
      + '<div class="form-actions no-print" style="margin-top:var(--space-4)">'
      + '<button class="btn accent" onclick="window.print()">Print / save as PDF</button>'
      + '<a class="btn ghost" href="#/m/'+mod+'">Back to list</a></div>';
    App.setView(html);
  }

  function titleOf(m, rec){
    return rec.name || rec.title || rec.number || rec.category || rec.subject || rec.id;
  }
  function singular(t){ return t.replace(/s$/, "").replace(/ie$/, "y").replace(/ss$/, "s"); }
  function notFound(){ App.setView(App.lockedHtml("That screen does not exist. Use the sidebar to pick a module.")); }

  function route(mod, parts){
    if(parts[0] === "new") formView(mod, null);
    else if(parts.length === 1) listView(mod);
    else if(parts[1] === "edit") formView(mod, parts[0]);
    else detailView(mod, parts[0]);
  }
  return { route, reportView, listView, state };
})();