import React,{useEffect,useState} from "react";
import {Plus,Pencil,Trash2,Tags,Truck} from "lucide-react";
import api from "../api";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
export default function SimpleResource({type,title,fields}){
 const [items,setItems]=useState([]),[modal,setModal]=useState(false),[editing,setEditing]=useState(null),[form,setForm]=useState({}),[toast,setToast]=useState(""),[error,setError]=useState("");
 const load=()=>api.get(`/${type}/`).then(r=>setItems(r.data)).catch(()=>setError(`Unable to load ${title.toLowerCase()}.`));
 useEffect(()=>{load()},[type]);
 const open=(item=null)=>{setEditing(item);const f={};fields.forEach(x=>f[x.name]=item?.[x.name]||"");setForm(f);setModal(true)};
 const save=async e=>{e.preventDefault();try{if(editing)await api.put(`/${type}/${editing.id}/`,form);else await api.post(`/${type}/`,form);setModal(false);setToast(`${title.slice(0,-1)} saved`);load()}catch(err){setError(Object.values(err.response?.data||{}).flat().join(" ")||"Unable to save record.")}};
 const remove=async item=>{if(!confirm(`Delete ${item.name}?`))return;try{await api.delete(`/${type}/${item.id}/`);setToast("Record deleted");load()}catch{setError("Unable to delete record.")}};
 const Icon=type==="categories"?Tags:Truck;
 return <><div className="page-heading"><div><div className="eyebrow">SETUP</div><h1>{title}<span className="period">.</span></h1><p>Manage your inventory {title.toLowerCase()}.</p></div><button className="btn btn-primary" onClick={()=>open()}><Plus size={17}/> Add {title.slice(0,-1).toLowerCase()}</button></div>
 <Toast message={toast}/>{error&&<div className="alert alert-error">{error}<button onClick={()=>setError("")}>×</button></div>}
 <div className="table-panel"><div className="table-summary"><b>{items.length} records</b><span>{title}</span></div><div className="table-wrap"><table><thead><tr>{fields.map(f=><th key={f.name}>{f.label.toUpperCase()}</th>)}<th></th></tr></thead><tbody>{items.map(item=><tr key={item.id}>{fields.map(f=><td key={f.name}>{item[f.name]||"—"}</td>)}<td><div className="row-actions"><button className="icon-button" onClick={()=>open(item)}><Pencil size={16}/></button><button className="icon-button danger-hover" onClick={()=>remove(item)}><Trash2 size={16}/></button></div></td></tr>)}{items.length===0&&<tr><td colSpan={fields.length+1}><div className="empty-state"><Icon size={25}/><b>No {title.toLowerCase()} yet</b><span>Create your first record to get started.</span></div></td></tr>}</tbody></table></div></div>
 {modal&&<Modal title={`${editing?"Edit":"Add"} ${title.slice(0,-1).toLowerCase()}`} onClose={()=>setModal(false)}><form className="modal-form" onSubmit={save}>{fields.map(f=><div className="field" key={f.name}><label>{f.label}{f.required?" *":""}</label>{f.type==="textarea"?<textarea rows="3" value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})}/>:<input type={f.type||"text"} required={f.required} value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})}/>}</div>)}<div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary">Save record</button></div></form></Modal>}
 </>;
}
