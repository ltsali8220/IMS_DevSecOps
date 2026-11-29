import React from "react";
import { X } from "lucide-react";
export default function Modal({ title, onClose, children, wide=false }) {
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div className={`modal ${wide?"modal-wide":""}`}><div className="modal-head"><h3>{title}</h3><button className="icon-button" onClick={onClose}><X size={19}/></button></div>{children}</div>
  </div>;
}
