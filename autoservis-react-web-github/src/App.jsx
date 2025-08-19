
import React, { useEffect, useMemo, useState } from "react";

const LS_KEY = "autoservis_data_v3_localonly";

function loadData() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveData(data) {
  try {
    const payload = { ...data, _meta: { savedAt: new Date().toISOString(), version: 3 } };
    localStorage.setItem(LS_KEY, JSON.stringify(payload));
  } catch {}
}

function calcTotal(items) {
  return (items || []).reduce((sum, it) => sum + (Number(it.price) || 0), 0);
}

function formatALL(v) {
  const n = Number(v || 0);
  try {
    return new Intl.NumberFormat('sq-AL', { style: 'currency', currency: 'ALL', maximumFractionDigits: 0, useGrouping: false }).format(n);
  } catch {
    return `${Math.round(n)} ALL`;
  }
}

const seedData = {
  clients: [
    { id: 1, name: "Arben Hoxha", phone: "068 11 22 333", cars: [ { plate: "AA123BB", model: "VW Golf 7" }, { plate: "AA555CC", model: "BMW 320" } ] },
    { id: 2, name: "Lira Dervishi", phone: "069 22 33 444", cars: [ { plate: "AB456CD", model: "Audi A4" } ] },
  ],
  invoices: [
    { id: 1, clientId: 1, carPlate: "AA123BB", date: "2025-08-18", items: [ { desc: "Ndërrim vaji", price: 30 }, { desc: "Filter vaji", price: 10 } ], paid: false },
    { id: 2, clientId: 1, carPlate: "AA555CC", date: "2025-08-17", items: [ { desc: "Frena + Balancim", price: 100 } ], paid: true },
    { id: 3, clientId: 2, carPlate: "AB456CD", date: "2025-08-15", items: [ { desc: "Kontroll i përgjithshëm", price: 80 } ], paid: false },
  ],
};

function runTests(data) {
  const assert = (c, m) => { if (!c) throw new Error("Test failed: " + m); };
  const t1 = calcTotal([{ price: 10 }, { price: 5.5 }]) === 15.5;
  const t2 = calcTotal([]) === 0;
  const paid = data.invoices.filter((i) => i.paid).length;
  const unpaid = data.invoices.filter((i) => !i.paid).length;
  const t3 = paid === 1 && unpaid === 2;
  const c1Invoices = data.invoices.filter((i) => i.clientId === 1).length === 2;
  assert(t1, "calcTotal sums correctly");
  assert(t2, "calcTotal empty is 0");
  assert(t3, "seed paid/unpaid counts");
  assert(c1Invoices, "client 1 has 2 invoices");
}

const Section = ({ title, children, right }) => (
  <div style={{ marginBottom: 16 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
      <h3 style={{ margin: 0 }}>{title}</h3>
      {right}
    </div>
    <div>{children}</div>
  </div>
);

const Card = ({ children, style }) => (
  <div style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:12, boxShadow:"0 1px 2px rgba(0,0,0,0.04)", ...style }}>{children}</div>
);

const Button = ({ children, onClick, kind="default", disabled, style }) => {
  const bg = kind === "primary" ? "#111827" : kind === "danger" ? "#ef4444" : "#f3f4f6";
  const fg = kind === "primary" ? "#fff" : kind === "danger" ? "#fff" : "#111827";
  return <button onClick={onClick} disabled={disabled} style={{ background: disabled ? "#e5e7eb" : bg, color: disabled ? "#9ca3af" : fg, border:"1px solid #e5e7eb", borderRadius:10, padding:"10px 12px", cursor: disabled ? "not-allowed" : "pointer", fontWeight:600, ...style }}>{children}</button>;
};

const TextInput = ({ value, onChange, placeholder, type="text", style }) => (
  <input value={value} type={type} placeholder={placeholder} onChange={(e)=>onChange(e.target.value)} style={{ width:"100%", padding:10, borderRadius:10, border:"1px solid #e5e7eb", outline:"none", ...style }}/>
);

const Toggle = ({ checked, onChange, label }) => (
  <label style={{ display:"flex", alignItems:"center", gap:8, userSelect:"none" }}>
    <input type="checkbox" checked={checked} onChange={(e)=>onChange(e.target.checked)} />
    <span>{label}</span>
  </label>
);

const Dialog = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", display:"flex", alignItems:"center", justifyContent:"center", padding:16, zIndex:1000 }}>
      <div style={{ background:"#fff", borderRadius:12, width:"min(620px, 100%)", maxHeight:"90vh", overflow:"auto" }}>
        <div style={{ padding:12, borderBottom:"1px solid #e5e7eb", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h3 style={{ margin:0 }}>{title}</h3>
          <Button onClick={onClose}>Mbyll</Button>
        </div>
        <div style={{ padding:12 }}>{children}</div>
      </div>
    </div>
  );
};

function AddClientForm({ onAdd, onCancel }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [cars, setCars] = useState([{ plate:"", model:"" }]);

  const addCarRow = () => setCars((rows)=>[...rows, { plate:"", model:"" }]);
  const updateCar = (idx, field, value) => setCars((rows)=>rows.map((r,i)=>(i===idx?{...r,[field]:value}:r)));
  const removeCar = (idx) => setCars((rows)=>rows.filter((_,i)=>i!==idx));

  const submit = () => {
    if (!name.trim()) return alert("Vendos emrin e klientit");
    const validCars = cars.filter((c)=>c.plate.trim());
    onAdd({ name:name.trim(), phone:phone.trim(), cars:validCars });
  };

  return (
    <div style={{ display:"grid", gap:8 }}>
      <TextInput value={name} onChange={setName} placeholder="Emri" />
      <TextInput value={phone} onChange={setPhone} placeholder="Telefoni (opsional)" />
      <div>
        <b>Makina</b>
        {cars.map((c,i)=>(
          <div key={i} style={{ display:"grid", gridTemplateColumns:"1fr 1fr auto", gap:8, marginTop:6 }}>
            <TextInput value={c.model} onChange={(v)=>updateCar(i,"model",v)} placeholder="Model p.sh. VW Golf" />
            <TextInput value={c.plate} onChange={(v)=>updateCar(i,"plate",v)} placeholder="Targa p.sh. AA123BB" />
            <Button kind="danger" onClick={()=>removeCar(i)}>Hiq</Button>
          </div>
        ))}
        <div style={{ marginTop:8 }}><Button onClick={addCarRow}>+ Makinë</Button></div>
      </div>
      <div style={{ display:"flex", gap:8, justifyContent:"flex-end" }}>
        <Button onClick={onCancel}>Anulo</Button>
        <Button kind="primary" onClick={submit}>Ruaj klientin</Button>
      </div>
    </div>
  );
}

function AddInvoiceForm({ clients, onAdd, onCancel }) {
  const [clientId, setClientId] = useState(clients[0]?.id || "");
  const selectedClient = clients.find((c)=>c.id===Number(clientId));
  const [carPlate, setCarPlate] = useState(selectedClient?.cars[0]?.plate || "");
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [paid, setPaid] = useState(false);
  const [items, setItems] = useState([{ desc:"", price:"" }]);

  useEffect(()=>{ setCarPlate(selectedClient?.cars?.[0]?.plate || ""); }, [clientId]);

  const addRow = () => setItems((rows)=>[...rows, { desc:"", price:"" }]);
  const updateRow = (idx, field, value) => setItems((rows)=>rows.map((r,i)=>(i===idx?{...r,[field]:value}:r)));
  const removeRow = (idx) => setItems((rows)=>rows.filter((_,i)=>i!==idx));

  const total = useMemo(()=>calcTotal(items), [items]);

  const submit = () => {
    if (!clientId) return alert("Zgjidh klientin");
    if (!carPlate) return alert("Zgjidh targën e makinës");
    const cleaned = items.map((it)=>({ desc: it.desc.trim(), price: Number(it.price) || 0 })).filter((it)=>it.desc);
    if (cleaned.length===0) return alert("Shto të paktën një rresht shërbimi");
    onAdd({ clientId:Number(clientId), carPlate, date, items:cleaned, paid });
  };

  const selectStyle = { width:"100%", padding:10, borderRadius:10, border:"1px solid #e5e7eb", background:"#fff" };

  return (
    <div style={{ display:"grid", gap:8 }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
        <select value={clientId} onChange={(e)=>setClientId(e.target.value)} style={selectStyle}>
          {clients.map((c)=>(<option key={c.id} value={c.id}>{c.name}</option>))}
        </select>
        <select value={carPlate} onChange={(e)=>setCarPlate(e.target.value)} style={selectStyle}>
          {(selectedClient?.cars||[]).map((car)=>(<option key={car.plate} value={car.plate}>{car.model} ({car.plate})</option>))}
        </select>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
        <TextInput type="date" value={date} onChange={setDate} />
        <Toggle checked={paid} onChange={setPaid} label={paid ? "✅ Paguar" : "❌ Jo e paguar (borxh)"} />
      </div>
      <div>
        <b>Rreshtat e shërbimit</b>
        {items.map((it,i)=>(
          <div key={i} style={{ display:"grid", gridTemplateColumns:"2fr 1fr auto", gap:8, marginTop:6 }}>
            <TextInput value={it.desc} onChange={(v)=>updateRow(i,"desc",v)} placeholder="P.sh. Ndërrim vaji" />
            <TextInput type="number" value={it.price} onChange={(v)=>updateRow(i,"price",v)} placeholder="Çmimi" />
            <Button kind="danger" onClick={()=>removeRow(i)}>Hiq</Button>
          </div>
        ))}
        <div style={{ marginTop:8, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <Button onClick={addRow}>+ Rresht</Button>
          <div><b>Totali: {formatALL(total)}</b></div>
        </div>
      </div>
      <div style={{ display:"flex", gap:8, justifyContent:"flex-end" }}>
        <Button onClick={onCancel}>Anulo</Button>
        <Button kind="primary" onClick={submit}>Ruaj faturën</Button>
      </div>
    </div>
  );
}

function EditClientForm({ client, onSave }) {
  const [name, setName] = useState(client.name);
  const [phone, setPhone] = useState(client.phone || "");
  return (
    <div style={{ display:"grid", gap:8 }}>
      <TextInput value={name} onChange={setName} placeholder="Emri" />
      <TextInput value={phone} onChange={setPhone} placeholder="Telefoni" />
      <div style={{ display:"flex", gap:8, justifyContent:"flex-end" }}>
        <Button onClick={()=>onSave({ ...client, name:name.trim(), phone:phone.trim() })} kind="primary">Ruaj</Button>
      </div>
    </div>
  );
}

function EditCarForm({ car, onSave, onDelete }) {
  const [model, setModel] = useState(car.model || "");
  const [plate, setPlate] = useState(car.plate || "");
  return (
    <div style={{ display:"grid", gap:8 }}>
      <TextInput value={model} onChange={setModel} placeholder="Model" />
      <TextInput value={plate} onChange={setPlate} placeholder="Targa" />
      <div style={{ display:"flex", gap:8, justifyContent:"space-between" }}>
        <Button kind="danger" onClick={onDelete}>Fshi</Button>
        <Button kind="primary" onClick={()=>onSave({ ...car, model:model.trim(), plate:plate.trim().toUpperCase() })}>Ruaj</Button>
      </div>
    </div>
  );
}

function InvoiceRow({ invoice, onMarkPaid }) {
  const total = calcTotal(invoice.items);
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:"1px dashed #e5e7eb" }}>
      <div>
        <div style={{ fontWeight:600 }}>{invoice.carPlate} • {invoice.date}</div>
        <div style={{ fontSize:14, color:"#374151" }}>
          {(invoice.items||[]).map((it,idx)=>(
            <span key={idx}>{it.desc} {it.price ? `(${formatALL(it.price)})` : ""}{idx < (invoice.items?.length || 0) - 1 ? ", " : ""}</span>
          ))}
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        <b>{formatALL(total)}</b>
        {!invoice.paid && <Button kind="primary" onClick={onMarkPaid}>Shëno si Paguar</Button>}
      </div>
    </div>
  );
}

function InvoiceCard({ invoice, client, onMarkPaid }) {
  const total = calcTotal(invoice.items);
  return (
    <Card style={{ marginBottom: 8 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontWeight:700 }}>{client?.name || "(Klient)"} — {invoice.carPlate}</div>
          <div style={{ color:"#6b7280" }}>{invoice.date}</div>
          <div style={{ fontSize:14, color:"#374151" }}>
            {(invoice.items||[]).map((it,idx)=>(
              <div key={idx}>• {it.desc} — {formatALL(it.price)}</div>
            ))}
          </div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontWeight:800 }}>{formatALL(total)}</div>
          <div style={{ marginTop:4 }}>{invoice.paid ? "✅ Paguar" : "❌ Jo e paguar"}</div>
          {!invoice.paid && <div style={{ marginTop:8 }}><Button kind="primary" onClick={onMarkPaid}>Shëno si Paguar</Button></div>}
        </div>
      </div>
    </Card>
  );
}

function Stat({ label, value }) {
  return (
    <div className="card">
      <div style={{ color:"#6b7280", fontSize:12 }}>{label}</div>
      <div style={{ fontWeight:800, fontSize:18 }}>{value}</div>
    </div>
  );
}

export default function App() {
  const persisted = loadData();
  const [clients, setClients] = useState(persisted?.clients || seedData.clients);
  const [invoices, setInvoices] = useState(persisted?.invoices || seedData.invoices);
  const [activeTab, setActiveTab] = useState("clients");
  const [showAddClient, setShowAddClient] = useState(false);
  const [showAddInvoice, setShowAddInvoice] = useState(false);
  const [search, setSearch] = useState("");
  const [expandedClientId, setExpandedClientId] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = React.useRef(null);
  const [editClient, setEditClient] = useState(null);
  const [editCar, setEditCar] = useState(null);

  useEffect(()=>{ saveData({ clients, invoices }); }, [clients, invoices]);
  useEffect(()=>{ try { runTests(seedData); } catch(e) { console.error(e); alert(e.message); } }, []);

  const addClient = ({ name, phone, cars }) => {
    const id = Math.max(0, ...clients.map((c)=>c.id)) + 1;
    setClients((prev)=>[...prev, { id, name, phone, cars }]);
    setShowAddClient(false);
  };

  const addInvoice = ({ clientId, carPlate, date, items, paid }) => {
    const id = Math.max(0, ...invoices.map((i)=>i.id)) + 1;
    setInvoices((prev)=>[...prev, { id, clientId, carPlate, date, items, paid }]);
    setShowAddInvoice(false);
  };

  const markPaid = (invoiceId) => setInvoices((prev)=>prev.map((i)=>(i.id===invoiceId?{...i, paid:true}:i)));

  const saveEditedClient = (updated) => {
    setClients((prev)=>prev.map((c)=>(c.id===updated.id?{...c, name:updated.name, phone:updated.phone}:c)));
    setEditClient(null);
  };

  const saveEditedCar = (clientId, updatedCar) => {
    setClients((prev)=>prev.map((c)=>{
      if (c.id !== clientId) return c;
      const cars = (c.cars||[]).map((car)=>(car.plate===editCar.car.plate?updatedCar:car));
      return { ...c, cars };
    }));
    setInvoices((prev)=>prev.map((i)=>(i.carPlate===editCar.car.plate?{...i, carPlate:updatedCar.plate}:i)));
    setEditCar(null);
  };

  const deleteCar = (clientId, car) => {
    const hasInvoices = invoices.some((i)=>i.carPlate===car.plate && i.clientId===clientId);
    if (hasInvoices) return alert("Nuk mund të fshihet makina: ka fatura të lidhura.");
    setClients((prev)=>prev.map((c)=>(c.id===clientId?{...c, cars:(c.cars||[]).filter((x)=>x.plate!==car.plate)}:c)));
    setEditCar(null);
  };

  const clientsFiltered = useMemo(()=>{
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c)=>
      c.name.toLowerCase().includes(q) ||
      (c.phone||"").toLowerCase().includes(q) ||
      (c.cars||[]).some((car)=>car.plate.toLowerCase().includes(q)||(car.model||"").toLowerCase().includes(q))
    );
  }, [clients, search]);

  const totals = useMemo(()=>{
    const all = invoices.map((i)=>({ ...i, total: calcTotal(i.items) }));
    const total = all.reduce((s,i)=>s+i.total,0);
    const paid = all.filter((i)=>i.paid).reduce((s,i)=>s+i.total,0);
    const unpaid = total - paid;
    return { total, paid, unpaid };
  }, [invoices]);

  const debtsByClient = useMemo(()=>{
    return clients.map((c)=>{
      const invs = invoices.filter((i)=>i.clientId===c.id && !i.paid);
      const sum = invs.reduce((s,i)=>s+calcTotal(i.items),0);
      return { client:c, invoices:invs, total:sum };
    }).filter((row)=>row.total>0);
  }, [clients, invoices]);

  const printClient = (clientId) => {
    const client = clients.find((c)=>c.id===clientId);
    const invs = invoices.filter((i)=>i.clientId===clientId);
    const paidInvs = invs.filter((i)=>i.paid);
    const unpaidInvs = invs.filter((i)=>!i.paid);
    const sumPaid = paidInvs.reduce((s,i)=>s+calcTotal(i.items),0);
    const sumUnpaid = unpaidInvs.reduce((s,i)=>s+calcTotal(i.items),0);

    const win = window.open("", "_blank");
    if (!win) { alert("Lejo pop-ups në shfletues për printim."); return; }
    const styles = `body{font-family:Arial,Helvetica,sans-serif;padding:24px;color:#111}
    h1{margin:0 0 6px 0} h2{margin:16px 0 8px 0} .muted{color:#666}
    .row{display:flex;justify-content:space-between;border-bottom:1px dashed #ddd;padding:6px 0}
    .total{font-weight:700} .tag{padding:2px 8px;border-radius:999px;background:#f1f5f9;display:inline-block;margin-left:6px;font-size:12px}`;
    const lineItems = (arr) => arr.map((inv)=>{
      const total = calcTotal(inv.items);
      const items = inv.items.map((it)=>`${it.desc} (${formatALL(it.price)})`).join(", ");
      return `<div class="row"><div>${inv.date} • ${inv.carPlate}<div class="muted">${items}</div></div><div class="total">${formatALL(total)}</div></div>`;
    }).join("");
    win.document.write(`<!doctype html><html><head><title>Faturat - ${client.name}</title><style>${styles}</style></head><body>
      <h1>${client.name}</h1>
      <div class="muted">${client.phone || ""}</div>
      <div class="muted">${(client.cars||[]).map(c=>`${c.model} (${c.plate})`).join(" • ")}</div>
      <h2>✅ Të paguara <span class="tag">${formatALL(sumPaid)}</span></h2>
      ${paidInvs.length ? lineItems(paidInvs) : '<div class="muted">(asgjë)</div>'}
      <h2>❌ Jo të paguara <span class="tag">${formatALL(sumUnpaid)}</span></h2>
      ${unpaidInvs.length ? lineItems(unpaidInvs) : '<div class="muted">(asgjë)</div>'}
      <h2>Totale</h2>
      <div class="row"><div>Totali i paguar</div><div class="total">${formatALL(sumPaid)}</div></div>
      <div class="row"><div>Totali i papaguar</div><div class="total">${formatALL(sumUnpaid)}</div></div>
      <script>window.onload=()=>window.print()</script></body></html>`);
    win.document.close();
  };

  const handleExport = () => {
    const data = { clients, invoices, _meta: { exportedAt: new Date().toISOString(), version: 3 } };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `autoservis-backup-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const isValidBackup = (json) => {
    if (!json || typeof json !== "object") return false;
    if (!Array.isArray(json.clients) || !Array.isArray(json.invoices)) return false;
    const okClients = json.clients.every(c => typeof c.id !== 'undefined' && typeof c.name === 'string' && Array.isArray(c.cars));
    const okInvoices = json.invoices.every(i => typeof i.id !== 'undefined' && typeof i.clientId !== 'undefined' && typeof i.carPlate === 'string' && Array.isArray(i.items));
    return okClients && okInvoices;
  };

  const fileRef = fileInputRef;

  return (
    <div className="container">
      <header className="row" style={{ justifyContent:"space-between", marginBottom:12 }}>
        <h2 style={{ margin:0 }}>🔧 Autoservis</h2>
        <nav className="row">
          {["clients","services","reports"].map((k)=>(
            <button key={k} className={`button ${activeTab===k?"button--primary":""}`} onClick={()=>setActiveTab(k)}>
              {k==="clients"?"Klientët":k==="services"?"Shërbimet":"Raportet"}
            </button>
          ))}
        </nav>
      </header>

      {activeTab==="clients" && (
        <Section title="Klientët" right={<div className="row">
          <input className="input" style={{ width:240 }} value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Kërko emër / targë / tel" />
          <button className="button button--primary" onClick={()=>setShowAddClient(true)}>+ Shto klient</button>
        </div>}>
          {showAddClient && <Card><AddClientForm onAdd={addClient} onCancel={()=>setShowAddClient(false)} /></Card>}

          {clients.filter((c)=>{
            const q = search.trim().toLowerCase();
            if (!q) return true;
            return c.name.toLowerCase().includes(q) || (c.phone||"").toLowerCase().includes(q) || (c.cars||[]).some((car)=>car.plate.toLowerCase().includes(q)||(car.model||"").toLowerCase().includes(q));
          }).map((c)=>{
            const invs = invoices.filter((i)=>i.clientId===c.id);
            const paid = invs.filter((i)=>i.paid);
            const unpaid = invs.filter((i)=>!i.paid);
            return (
              <Card key={c.id} style={{ marginBottom:12 }}>
                <div className="row" style={{ justifyContent:"space-between" }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:16 }}>{c.name}</div>
                    <div style={{ color:"#6b7280", fontSize:14 }}>📞 {c.phone||"-"}</div>
                    <div style={{ color:"#374151", marginTop:4, fontSize:14 }}>
                      {(c.cars||[]).map((car)=>(
                        <span key={car.plate} style={{ marginRight:8 }}>
                          🚗 {car.model} ({car.plate})
                          <button className="button" onClick={()=>setEditCar({ clientId:c.id, car })} style={{ marginLeft:8 }}>Edito</button>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="row">
                    <button className="button" onClick={()=>setEditClient(c)}>Edito klientin</button>
                    <button className="button" onClick={()=>printClient(c.id)}>Printo</button>
                    <button className="button" onClick={()=>setExpandedClientId(expandedClientId===c.id?null:c.id)}>{expandedClientId===c.id?"Mbyll":"Hap detajet"}</button>
                  </div>
                </div>

                {expandedClientId===c.id && (
                  <div style={{ marginTop:12 }}>
                    <Section title="✅ Të paguara">
                      {paid.length ? paid.map((inv)=>(<InvoiceRow key={inv.id} invoice={inv} />)) : (<div style={{ color:"#6b7280" }}>Asnjë shërbim i paguar.</div>)}
                    </Section>
                    <Section title="❌ Jo të paguara (borxh)">
                      {unpaid.length ? unpaid.map((inv)=>(<InvoiceRow key={inv.id} invoice={inv} onMarkPaid={()=>markPaid(inv.id)} />)) : (<div style={{ color:"#6b7280" }}>Nuk ka borxhe.</div>)}
                    </Section>
                  </div>
                )}
              </Card>
            );
          })}
        </Section>
      )}

      {activeTab==="services" && (
        <Section title="Shërbimet (Faturat)" right={<button className="button button--primary" onClick={()=>setShowAddInvoice(true)}>+ Regjistro shërbim</button>}>
          {showAddInvoice && <Card><AddInvoiceForm clients={clients} onAdd={addInvoice} onCancel={()=>setShowAddInvoice(false)} /></Card>}
          {invoices.slice().sort((a,b)=>a.date<b.date?1:-1).map((inv)=>(
            <InvoiceCard key={inv.id} invoice={inv} client={clients.find((c)=>c.id===inv.clientId)} onMarkPaid={()=>markPaid(inv.id)} />
          ))}
        </Section>
      )}

      {activeTab==="reports" && (
        <>
          <Section title="Raporte">
            <div className="grid-3">
              <Stat label="Totali i faturave" value={formatALL(totals.total)} />
              <Stat label="Paguar" value={formatALL(totals.paid)} />
              <Stat label="Jo të paguara" value={formatALL(totals.unpaid)} />
            </div>
          </Section>

          <Section title="Backup / Restore" right={<div className="row">
            <button className="button" onClick={handleExport}>Eksporto (JSON)</button>
            <button className="button button--primary" onClick={()=>fileRef.current?.click()} disabled={isImporting}>{isImporting?"Duke importuar...":"Importo nga skedar"}</button>
          </div>}>
            <input ref={fileRef} type="file" accept="application/json" style={{ display:"none" }} onChange={(e)=>{
              (async ()=>{
                try {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setIsImporting(true);
                  const text = await file.text();
                  const json = JSON.parse(text);
                  if (!isValidBackup(json)) { alert("Skedari nuk është backup i vlefshëm."); return; }
                  setClients(json.clients); setInvoices(json.invoices);
                  saveData({ clients: json.clients, invoices: json.invoices });
                  alert("Importi u krye me sukses.");
                } catch { alert("Nuk u importua. Verifiko skedarin JSON."); }
                finally { setIsImporting(false); if (fileRef.current) fileRef.current.value = ""; }
              })();
            }} />
            <Card>
              <div style={{ color:"#6b7280", fontSize:14 }}>
                Shkarko një skedar JSON dhe ruaje diku të sigurt. Më pas mund ta importosh për të rikthyer të dhënat.
              </div>
            </Card>
          </Section>

          <Section title="Borxhet">
            {debtsByClient.length===0 && <Card>Asnjë borxh aktiv.</Card>}
            {debtsByClient.map((row)=>(
              <Card key={row.client.id} style={{ marginBottom:8 }}>
                <div style={{ fontWeight:700 }}>{row.client.name} — <span style={{ color:"#ef4444" }}>{formatALL(row.total)}</span></div>
                {row.invoices.map((inv)=>(
                  <div key={inv.id} className="row" style={{ justifyContent:"space-between", padding:"6px 0", borderBottom:"1px dashed #e5e7eb" }}>
                    <div>
                      <span>🔴 {inv.carPlate}</span>
                      <span style={{ marginLeft:6, color:"#6b7280" }}>{inv.date}</span>
                      <div style={{ fontSize:14, color:"#374151" }}>
                        {(inv.items||[]).map((it,idx)=>(<span key={idx}>{it.desc}{idx < (inv.items?.length || 0) - 1 ? ", " : ""}</span>))}
                      </div>
                    </div>
                    <div className="row">
                      <b>{formatALL(calcTotal(inv.items))}</b>
                      {!inv.paid && <button className="button button--primary" onClick={()=>markPaid(inv.id)}>Shëno si Paguar</button>}
                    </div>
                  </div>
                ))}
              </Card>
            ))}
          </Section>
        </>
      )}

      <footer style={{ marginTop:24, color:"#9ca3af", fontSize:12, textAlign:"center" }}>
        Të dhënat ruhen lokalisht në pajisjen tënde (LocalStorage). Për përdorim personal.
      </footer>

      <Dialog open={showAddClient} onClose={()=>setShowAddClient(false)} title="Shto klient">
        <AddClientForm onAdd={addClient} onCancel={()=>setShowAddClient(false)} />
      </Dialog>

      <Dialog open={showAddInvoice} onClose={()=>setShowAddInvoice(false)} title="Regjistro shërbim (faturë)">
        <AddInvoiceForm clients={clients} onAdd={addInvoice} onCancel={()=>setShowAddInvoice(false)} />
      </Dialog>

      <Dialog open={!!editClient} onClose={()=>setEditClient(null)} title="Edito klientin">
        {editClient && <EditClientForm client={editClient} onSave={saveEditedClient} />}
      </Dialog>

      <Dialog open={!!editCar} onClose={()=>setEditCar(null)} title="Edito makinën">
        {editCar && <EditCarForm car={editCar.car} onSave={(updated)=>saveEditedCar(editCar.clientId, updated)} onDelete={()=>deleteCar(editCar.clientId, editCar.car)} />}
      </Dialog>
    </div>
  );
}
