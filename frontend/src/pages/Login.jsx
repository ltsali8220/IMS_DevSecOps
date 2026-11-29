import React, { useState } from "react";
import { Boxes, LockKeyhole, User } from "lucide-react";
import api from "../api";
import { useAuth } from "../App";
export default function Login() {
  const {login}=useAuth(); const [username,setUsername]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setError("");setBusy(true);try{const {data}=await api.post("/auth/token/",{username,password});login(data,username);}catch{setError("Invalid username or password. Please try again.");}finally{setBusy(false);}};
  return <div className="login-page"><div className="login-decoration"><div className="login-orb orb-one"/><div className="login-orb orb-two"/><div className="login-copy"><div className="brand-icon large"><Boxes size={30}/></div><h1>Know your stock.<br/><em>Own your growth.</em></h1><p>A clearer view of your inventory, purchasing, and stock movement — all in one place.</p><div className="login-stat"><b>INVENTORY CONTROL</b><span>One workspace. Total visibility.</span></div></div></div>
  <div className="login-form-side"><form className="login-card" onSubmit={submit}><div className="mobile-login-logo"><Boxes/> StockPilot</div><div className="eyebrow">WELCOME BACK</div><h2>Sign in to your workspace</h2><p className="muted">Enter your account details to continue.</p>
  <label>Username</label><div className="input-icon"><User size={17}/><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Your username" required autoFocus/></div>
  <label>Password</label><div className="input-icon"><LockKeyhole size={17}/><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" required/></div>
  {error&&<div className="form-error">{error}</div>}<button className="btn btn-primary login-submit" disabled={busy}>{busy?"Signing in…":"Sign in"} <span>→</span></button><div className="login-foot">Secure inventory management</div></form></div></div>;
}
