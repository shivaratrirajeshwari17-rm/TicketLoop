import { useEffect, useState } from "react";
import api from "../../services/api";
export default function ManageExchanges() {
  const [exchanges,setExchanges]=useState([]);
  useEffect(()=>{api.get("/admin/exchanges").then(({data})=>setExchanges(data)).catch(()=>{})},[]);
  return <div className="page"><header className="page-header"><div><span className="eyebrow">ADMIN</span><h1>Exchange Monitoring</h1></div></header><div className="panel"><table><thead><tr><th>Event</th><th>Owner</th><th>Requester</th><th>Quantity</th><th>Transfer</th><th>Confirmation</th></tr></thead><tbody>{exchanges.map(x=><tr key={x._id}><td>{x.ticket?.eventName}</td><td>{x.owner?.name}</td><td>{x.requester?.name}</td><td>{x.quantity}</td><td>{x.transferStatus}</td><td>{x.confirmationStatus}</td></tr>)}</tbody></table>{exchanges.length===0&&<p className="muted">No exchanges found.</p>}</div></div>;
}
