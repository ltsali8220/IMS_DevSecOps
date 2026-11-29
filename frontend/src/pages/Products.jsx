import React,{useEffect,useMemo,useState} from "react";
import {Plus,Search,Pencil,Trash2,Package,AlertTriangle,RefreshCw} from "lucide-react";
import {useSearchParams} from "react-router-dom";
import api from "../api";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
const blank={name:"",sku:"",description:"",category:"",supplier:"",unit_price:"",quantity:0,reorder_level:5};
export default function Products(){
 const [items,setItems]=useState([]),[categories,setCategories]=useState([]),[suppliers,setSuppliers]=useState([]);
 const [search,setSearch]=useState(""),[lowOnly,setLowOnly]=useState(false),[modal,setModal]=useState(false),[editing,setEditing]=useState(null),[form,setForm]=useState(blank),[toast,setToast]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const [params]=useSearchParams();
 const load=async()=>{try{const [p,c,s]=await Promise.all([api.get("/products/",{params:{search,low_stock:lowOnly?"true":undefined}}),api.get("/categories/"),api.get("/suppliers/")]);setItems(p.data);setCategories(c.data);setSuppliers(s.data);setError("");}catch{setError("Could not load products. Please check the API connection.");}};
 useEffect(()=>{setLowOnly(params.get("low")==="true")},[]);
 useEffect(()=>{load()},[search,lowOnly]);
 const openNew=()=>{setEditing(null);setForm(blank);setModal(true)};
 const openEdit=p=>{setEditing(p);setForm({...p,category:p.category||"",supplier:p.supplier||""});setModal(true)};
 const save=async e=>{e.preventDefault();setBusy(true);try{const payload={...form,category:form.category||null,supplier:form.supplier||null,unit_price:form.unit_price};if(editing)await api.put(`/products/${editing.id}/`,payload);else await api.post("/products/",payload);setModal(false);setToast(editing?"Product updated":"Product created");load();}catch(err){setError(Object.values(err.response?.data||{}).flat().join(" ")||"Unable to save product.");}finally{setBusy(false)}};
 const remove=async p=>{if(!confirm(`Delete ${p.name}?`))return;try{await api.delete(`/products/${p.id}/`);setToast("Product deleted");load()}catch{setError("Unable to delete product.")}};
 return <><div className="page-heading"><div><div className="eyebrow">CATALOG</div><h1>Products<span className="period">.</span></h1><p>Manage your products, pricing, and stock levels.</p></div><button className="btn btn-primary" onClick={openNew}><Plus size={17}/> Add product</button></div>
 <Toast message={toast}/>{error&&<div className="alert alert-error">{error}<button onClick={()=>setError("")}>×</button></div>}
 <div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search by product name or SKU…" value={search} onChange={e=>setSearch(e.target.value)}/></div><button className={`filter-btn ${lowOnly?"active":""}`} onClick={()=>setLowOnly(!lowOnly)}><AlertTriangle size={16}/> Low stock only</button><button className="icon-button refresh" onClick={load} title="Refresh"><RefreshCw size={17}/></button></div>
 <div className="table-panel"><div className="table-summary"><b>{items.length} products</b><span>Product inventory</span></div><div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>UNIT PRICE</th><th>QUANTITY</th><th>STATUS</th><th></th></tr></thead><tbody>
 {items.map(p=><tr key={p.id}><td><div className="product-cell"><div className="product-thumb"><Package size={18}/></div><div><b>{p.name}</b><small>{p.supplier_name||"No supplier"}</small></div></div></td><td className="sku">{p.sku}</td><td>{p.category_name||"—"}</td><td className="price">₹{Number(p.unit_price).toLocaleString("en-IN",{minimumFractionDigits:2})}</td><td><b>{p.quantity}</b><small className="subtle">Reorder at {p.reorder_level}</small></td><td><span className={`status-pill ${p.is_low_stock?"low":"healthy"}`}><i/>{p.is_low_stock?"Low stock":"In stock"}</span></td><td><div className="row-actions"><button className="icon-button" onClick={()=>openEdit(p)} title="Edit"><Pencil size={16}/></button><button className="icon-button danger-hover" onClick={()=>remove(p)} title="Delete"><Trash2 size={16}/></button></div></td></tr>)}
 {items.length===0&&<tr><td colSpan="7"><div className="empty-state"><Package size={25}/><b>No products found</b><span>Add a product or adjust your search.</span></div></td></tr>}
 </tbody></table></div></div>
 {modal&&<Modal title={editing?"Edit product":"Add a product"} onClose={()=>setModal(false)} wide><form className="modal-form" onSubmit={save}><div className="form-grid">
 <div className="field"><label>Product name *</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
 <div className="field"><label>SKU *</label><input required value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})}/></div>
 <div className="field"><label>Category</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option value="">Select category</option>{categories.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></div>
 <div className="field"><label>Supplier</label><select value={form.supplier} onChange={e=>setForm({...form,supplier:e.target.value})}><option value="">Select supplier</option>{suppliers.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></div>
 <div className="field"><label>Unit price (₹) *</label><input type="number" min="0" step="0.01" required value={form.unit_price} onChange={e=>setForm({...form,unit_price:e.target.value})}/></div>
 <div className="field"><label>Opening quantity *</label><input type="number" min="0" required value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} disabled={!!editing}/>{editing&&<small>Use Stock movements to change quantity.</small>}</div>
 <div className="field"><label>Reorder level</label><input type="number" min="0" value={form.reorder_level} onChange={e=>setForm({...form,reorder_level:e.target.value})}/></div>
 <div className="field full"><label>Description</label><textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
 </div><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy?"Saving…":editing?"Save changes":"Create product"}</button></div></form></Modal>}
 </>;
}
