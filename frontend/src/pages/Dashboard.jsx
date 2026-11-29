import React,{useEffect,useState} from "react";
import {Package,AlertTriangle,Boxes,Wallet,ArrowUpRight,ArrowDownRight,ArrowRight} from "lucide-react";
import {Link} from "react-router-dom";
import api from "../api";
const money=v=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(Number(v||0));
export default function Dashboard(){
 const [data,setData]=useState(null),[error,setError]=useState("");
 const load=()=>api.get("/dashboard/").then(r=>setData(r.data)).catch(()=>setError("Unable to load dashboard. Check that the backend is running."));
 useEffect(()=>{load()},[]);
 if(error)return <div className="alert alert-error">{error}</div>;
 if(!data)return <div className="loading">Loading your inventory…</div>;
 const stats=[["Total products",data.total_products,Package,"blue"],["Units in stock",data.total_units,Boxes,"violet"],["Low stock items",data.low_stock,AlertTriangle,"amber"],["Inventory value",money(data.inventory_value),Wallet,"green"]];
 return <><div className="page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Good day<span className="period">.</span></h1><p>Here’s what’s happening with your inventory today.</p></div><Link className="btn btn-primary" to="/products"> <Package size={17}/> Manage products</Link></div>
 <div className="stats-grid">{stats.map(([label,value,Icon,color])=><div className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-foot">Current inventory</div></div>)}</div>
 <div className="content-grid"><section className="panel"><div className="panel-head"><div><h3>Recent stock activity</h3><p>Latest inventory transactions</p></div><Link to="/movements" className="text-link">View all <ArrowRight size={15}/></Link></div>
 {data.recent_movements.length===0?<div className="empty-state"><ArrowUpRight size={24}/><b>No stock activity yet</b><span>Stock transactions will appear here.</span></div>:<div className="activity-list">{data.recent_movements.map(m=><div className="activity-row" key={m.id}><div className={`movement-icon ${m.movement_type==="IN"?"in":"out"}`}>{m.movement_type==="IN"?<ArrowDownRight/>:<ArrowUpRight/>}</div><div className="activity-main"><b>{m.product_name}</b><span>{m.sku} · {new Date(m.created_at).toLocaleString()}</span></div><div className={`movement-qty ${m.movement_type==="IN"?"positive":"negative"}`}>{m.movement_type==="IN"?"+":"−"}{m.quantity}</div></div>)}</div>}</section>
 <section className="panel quick-panel"><div className="panel-head"><div><h3>Quick actions</h3><p>Common inventory tasks</p></div></div><Link to="/products" className="quick-link"><div className="quick-icon"><Package/></div><div><b>Add or edit products</b><span>Keep your catalog up to date</span></div><ArrowRight size={17}/></Link><Link to="/movements" className="quick-link"><div className="quick-icon"><ArrowUpRight/></div><div><b>Record stock movement</b><span>Log stock received or dispatched</span></div><ArrowRight size={17}/></Link><Link to="/products?low=true" className="quick-link"><div className="quick-icon warning"><AlertTriangle/></div><div><b>Review low stock</b><span>{data.low_stock} items need attention</span></div><ArrowRight size={17}/></Link></section></div></>;
}
