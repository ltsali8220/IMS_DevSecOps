import React, { createContext, useContext, useEffect, useState } from "react";
import { Routes, Route, Navigate, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, Tags, Truck, ArrowLeftRight, LogOut, Boxes, Menu, X } from "lucide-react";
import api from "./api";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import SimpleResource from "./pages/SimpleResource";
import Movements from "./pages/Movements";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function Shell({ children }) {
  const [open, setOpen] = useState(false);
  const { logout, username } = useAuth();
  const links = [
    ["/", "Dashboard", LayoutDashboard], ["/products", "Products", Package],
    ["/categories", "Categories", Tags], ["/suppliers", "Suppliers", Truck],
    ["/movements", "Stock movements", ArrowLeftRight]
  ];
  return <div className="app-shell">
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-icon"><Boxes size={22}/></div><span>StockPilot</span><button className="mobile-close" onClick={()=>setOpen(false)}><X/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{links.map(([to,label,Icon])=><NavLink key={to} to={to} end={to==="/"} onClick={()=>setOpen(false)}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="avatar">{(username||"U")[0].toUpperCase()}</div><div className="user-info"><b>{username}</b><small>Administrator</small></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={18}/></button></div>
    </aside>
    {open && <div className="scrim" onClick={()=>setOpen(false)}/>}
    <main className="main-area"><header className="topbar"><button className="mobile-menu icon-button" onClick={()=>setOpen(true)}><Menu/></button><span className="breadcrumb">Workspace <span>/</span> Inventory</span><div className="topbar-right"><span className="status-dot"/> System online</div></header><div className="page-content">{children}</div></main>
  </div>;
}

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem("access"));
  const [username, setUsername] = useState(localStorage.getItem("username") || "User");
  const navigate = useNavigate();
  const logout = () => { localStorage.clear(); setAuthed(false); navigate("/login"); };
  const login = (data, name) => { localStorage.setItem("access", data.access); localStorage.setItem("refresh", data.refresh); localStorage.setItem("username", name); setUsername(name); setAuthed(true); };
  useEffect(()=>{ setAuthed(!!localStorage.getItem("access")); },[]);
  return <AuthContext.Provider value={{authed,username,login,logout}}>
    <Routes>
      <Route path="/login" element={authed ? <Navigate to="/" replace/> : <Login/>}/>
      <Route path="*" element={authed ? <Shell><Routes>
        <Route path="/" element={<Dashboard/>}/>
        <Route path="/products" element={<Products/>}/>
        <Route path="/categories" element={<SimpleResource type="categories" title="Categories" fields={[{name:"name",label:"Category name",required:true},{name:"description",label:"Description",type:"textarea"}]}/>}/>
        <Route path="/suppliers" element={<SimpleResource type="suppliers" title="Suppliers" fields={[{name:"name",label:"Supplier name",required:true},{name:"email",label:"Email",type:"email"},{name:"phone",label:"Phone"},{name:"address",label:"Address",type:"textarea"}]}/>}/>
        <Route path="/movements" element={<Movements/>}/>
      </Routes></Shell> : <Navigate to="/login" replace/>}/>
    </Routes>
  </AuthContext.Provider>;
}
