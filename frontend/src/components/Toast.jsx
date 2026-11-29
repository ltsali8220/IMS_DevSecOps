import React from "react";
export default function Toast({message,type="success"}) { return message ? <div className={`toast toast-${type}`}>{message}</div> : null; }
