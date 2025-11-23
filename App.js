import React, { useEffect, useState } from "react";

// VIP Marketplace — Single-file React (with Admin Panel + Orders Dashboard)
// Usage: copy this file into src/App.js of your project
// QR image path (uploaded by you):
const QR_LOCAL_PATH = "/mnt/data/WhatsApp Image 2025-11-16 at 17.29.30_d2b26c55.jpg";
const STORAGE_KEY = "vip_marketplace_v3";

// Pre-filled numbers (category + price)
const INITIAL_NUMBERS = [
  /* Super VIP 20 */
  ...Array.from({ length: 20 }, (_, i) => ({ id: i + 1, number: `90000000${String(i + 1).padStart(2, "0")}`, label: "Super VIP", price: 4999, sold: false, order: null })),
  /* Gold 30 */
  ...Array.from({ length: 30 }, (_, i) => ({ id: 21 + i, number: `80808${String(100 + i)}`, label: "Gold VIP", price: 3999, sold: false, order: null })),
  /* Silver 30 */
  ...Array.from({ length: 30 }, (_, i) => ({ id: 51 + i, number: `78787${String(200 + i)}`, label: "Silver VIP", price: 2999, sold: false, order: null })),
  /* Basic 20 */
  ...Array.from({ length: 20 }, (_, i) => ({ id: 81 + i, number: `90091${String(300 + i)}`, label: "Basic VIP", price: 1999, sold: false, order: null })),
];

export default function App() {
  const [numbers, setNumbers] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", city: "", state: "", pincode: "" });
  const [page, setPage] = useState("home"); // home | form | pay | confirm | admin | orders
  const [currentOrder, setCurrentOrder] = useState(null);
  const [adminMode, setAdminMode] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) setNumbers(JSON.parse(raw));
    else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_NUMBERS));
      setNumbers(INITIAL_NUMBERS);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(numbers));
  }, [numbers]);

  function openForm(num) {
    setSelected(num);
    setForm({ name: "", phone: "", city: "", state: "", pincode: "" });
    setPage("form");
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  }

  function submitOrder(e) {
    e && e.preventDefault();
    if (!selected) return;
    const orderId = "ORD" + Date.now();
    const order = { id: orderId, number: selected.number, numberId: selected.id, price: selected.price, customer: { ...form }, status: "pending", createdAt: new Date().toISOString() };
    setNumbers((prev) => prev.map((p) => (p.id === selected.id ? { ...p, order } : p)));
    setCurrentOrder(order);
    setPage("pay");
  }

  function markPaid(orderId) {
    setNumbers((prev) => prev.map((p) => (p.order && p.order.id === orderId ? { ...p, sold: true, order: { ...p.order, status: "paid", paidAt: new Date().toISOString() } } : p)));
    if (currentOrder && currentOrder.id === orderId) setPage("confirm");
  }

  function cancelOrder(orderId) {
    setNumbers((prev) => prev.map((p) => (p.order && p.order.id === orderId ? { ...p, sold: false, order: null } : p)));
  }

  function exportOrdersCSV() {
    const rows = [
      ["Order ID", "Number", "Price", "Customer Name", "Phone", "City", "State", "Pincode", "Status", "Created At"],
    ];
    numbers.forEach((n) => {
      if (n.order) {
        rows.push([n.order.id, n.number, n.price, n.order.customer.name, n.order.customer.phone, n.order.customer.city, n.order.customer.state, n.order.customer.pincode, n.order.status, n.order.createdAt]);
      }
    });
    const csv = rows.map((r) => r.map((c) => `"${String(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vip_orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function enterAdmin() {
    if (adminPassword === "admin123") {
      setAdminMode(true);
      setPage("admin");
    } else alert("गलत पासवर्ड");
  }

  // search filter
  const filtered = numbers.filter((n) => n.number.includes(query) || n.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">VIP Numbers Marketplace</h1>
          <div className="flex items-center gap-2">
            <input placeholder="Search number or category" value={query} onChange={(e) => setQuery(e.target.value)} className="px-2 py-1 border rounded" />
            {!adminMode ? (
              <>
                <input type="password" placeholder="Admin पासवर्ड" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} className="px-2 py-1 border rounded" />
                <button onClick={enterAdmin} className="px-3 py-1 bg-blue-600 text-white rounded">Admin Login</button>
              </>
            ) : (
              <button onClick={() => { setAdminMode(false); setAdminPassword(""); setPage("home"); }} className="px-3 py-1 bg-red-500 text-white rounded">Logout Admin</button>
            )}
          </div>
        </header>

        {/* NAV */}
        <nav className="mb-4 flex gap-2">
          <button onClick={() => setPage("home")} className={`px-3 py-1 rounded border ${page === "home" ? "bg-white shadow" : ""}`}>Numbers</button>
          <button onClick={() => setPage("orders")} className={`px-3 py-1 rounded border ${page === "orders" ? "bg-white shadow" : ""}`}>Orders</button>
          {adminMode && <button onClick={() => setPage("admin")} className={`px-3 py-1 rounded border ${page === "admin" ? "bg-white shadow" : ""}`}>Admin Panel</button>}
        </nav>

        {page === "home" && (
          <section>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((n) => (
                <div key={n.id} className={`p-3 rounded shadow ${n.sold ? "bg-gray-200" : "bg-white"}`}>
                  <div className="font-mono text-lg">{n.number}</div>
                  <div className="text-sm">{n.label} — ₹{n.price}</div>
                  <div className="mt-2 flex gap-2">
                    <button disabled={n.sold} onClick={() => openForm(n)} className={`px-2 py-1 rounded ${n.sold ? "bg-gray-400" : "bg-green-600 text-white"}`}>{n.sold ? "Sold" : "Buy"}</button>
                    {adminMode && <button onClick={() => { const p = prompt('New price for ' + n.number, n.price); if (p) { setNumbers(prev => prev.map(x => x.id===n.id?{...x,price: Number(p)}:x)); } }} className="px-2 py-1 rounded bg-yellow-500 text-white">Edit Price</button>}
                  </div>
                  {n.order && <div className="mt-2 text-xs">Order: {n.order.id} — {n.order.status}</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        {page === "form" && selected && (
          <section className="max-w-md bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-2">Order for {selected.number} — ₹{selected.price}</h3>
            <form onSubmit={submitOrder} className="space-y-2">
              <input name="name" value={form.name} onChange={handleChange} required placeholder="Name" className="w-full px-2 py-1 border rounded" />
              <input name="phone" value={form.phone} onChange={handleChange} required placeholder="Contact Number" className="w-full px-2 py-1 border rounded" />
              <input name="city" value={form.city} onChange={handleChange} placeholder="City" className="w-full px-2 py-1 border rounded" />
              <input name="state" value={form.state} onChange={handleChange} placeholder="State" className="w-full px-2 py-1 border rounded" />
              <input name="pincode" value={form.pincode} onChange={handleChange} placeholder="Pincode" className="w-full px-2 py-1 border rounded" />
              <div className="flex gap-2">
                <button type="submit" className="px-3 py-1 rounded bg-indigo-600 text-white">Proceed to Pay</button>
                <button type="button" onClick={() => setPage('home')} className="px-3 py-1 rounded border">Cancel</button>
              </div>
            </form>
          </section>
        )}

        {page === "pay" && currentOrder && (
          <section className="max-w-md bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-2">Pay for {currentOrder.number} — ₹{currentOrder.price}</h3>
            <p className="text-sm text-gray-600">Scan the Paytm QR below or use UPI to pay. After payment click "I have paid" and Admin will verify.</p>
            <div className="mt-4 text-center">
              {/* Show the uploaded QR image if available */}
              <img src={QR_LOCAL_PATH} alt="Pay QR" style={{ maxWidth: 260, width: '100%' }} onError={(e)=>{ e.target.onerror=null; e.target.src=''; }} />
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { /* simulate payment */ markPaid(currentOrder.id); }} className="px-3 py-1 rounded bg-green-600 text-white">I've Paid (simulate)</button>
              <button onClick={() => setPage('home')} className="px-3 py-1 rounded border">Cancel</button>
            </div>
          </section>
        )}

        {page === "confirm" && currentOrder && (
          <section className="max-w-md bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-2">Order Confirmed</h3>
            <p className="text-sm">Order <strong>{currentOrder.id}</strong> for <strong>{currentOrder.number}</strong> has been marked paid.</p>
            <div className="mt-3">
              <button onClick={() => { setCurrentOrder(null); setPage('home'); }} className="px-3 py-1 rounded bg-blue-600 text-white">Back to Numbers</button>
            </div>
          </section>
        )}

        {page === "orders" && (
          <section className="bg-white p-4 rounded shadow">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">All Orders</h3>
              <div className="flex gap-2">
                <button onClick={exportOrdersCSV} className="px-2 py-1 rounded bg-indigo-600 text-white text-sm">Export CSV</button>
                <button onClick={() => setPage('home')} className="px-2 py-1 rounded border text-sm">Back</button>
              </div>
            </div>
            <div className="max-h-96 overflow-auto">
              {numbers.filter(n => n.order).length===0 && <div className="text-sm text-gray-600">No orders yet.</div>}
              {numbers.filter(n => n.order).map(n => (
                <div key={n.order.id} className="border-b py-2 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-mono">{n.order.id} — {n.number} — ₹{n.price}</div>
                    <div className="text-xs text-gray-600">{n.order.customer.name} — {n.order.customer.phone} — {n.order.status}</div>
                  </div>
                  <div className="flex gap-2">
                    {adminMode && <button onClick={() => markPaid(n.order.id)} className="px-2 py-1 rounded bg-green-600 text-white text-sm">Mark Paid</button>}
                    {adminMode && <button onClick={() => cancelOrder(n.order.id)} className="px-2 py-1 rounded bg-red-500 text-white text-sm">Cancel</button>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === "admin" && adminMode && (
          <section className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-2">Admin Panel</h3>
            <div className="mb-3 text-sm">Total: {numbers.length} — Sold: {numbers.filter(n=>n.sold).length} — Orders: {numbers.filter(n=>n.order).length}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {numbers.map(n => (
                <div key={n.id} className="p-2 border rounded">
                  <div className="font-mono">{n.number} — {n.label}</div>
                  <div className="text-sm">Price: <input type="number" defaultValue={n.price} onBlur={(e)=>{ const v = Number(e.target.value); if(v) setNumbers(prev=>prev.map(x=>x.id===n.id?{...x,price:v}:x)); }} className="w-32 px-1 py-0.5 border rounded" /></div>
                  <div className="mt-2 flex gap-2">
                    <button onClick={()=>{ if(n.order) markPaid(n.order.id); else alert('No order to mark'); }} className="px-2 py-1 rounded bg-green-600 text-white text-sm">Mark Paid</button>
                    <button onClick={()=>{ resetNumber(n.id); }} className="px-2 py-1 rounded bg-yellow-500 text-white text-sm">Reset</button>
                  </div>
                  {n.order && <div className="mt-2 text-xs">Order: {n.order.id} — {n.order.status}</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="mt-6 text-sm text-gray-600">Tip: This app uses localStorage. For production use a backend + real payment gateway and webhook to confirm payments.</footer>
      </div>
    </div>
  );

  function resetNumber(id) {
    setNumbers(prev => prev.map(p => p.id===id?{...p, sold:false, order:null}:p));
  }
}
