import { useEffect, useState } from "react";
import api from "../services/api";
import TicketCard from "../components/TicketCard";
export default function BrowseTickets() {
  const [tickets,setTickets]=useState([]); const [filters,setFilters]=useState({search:"",category:"",date:"",maxPrice:"",sort:"newest"});
  const load=async()=>{ const params={search:filters.search,category:filters.category,date:filters.date,maxPrice:filters.maxPrice,sort:filters.sort==="price"?"price":"newest"}; const {data}=await api.get("/tickets",{params}); setTickets(data); };
  useEffect(()=>{load()},[]);
  return <div className="page"><header className="page-header"><div><span className="eyebrow">MARKETPLACE</span><h1>Browse Tickets</h1></div></header><div className="filter-bar">
    <input placeholder="Search events" value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})}/>
    <select value={filters.category} onChange={e=>setFilters({...filters,category:e.target.value})}><option value="">All categories</option><option>Cultural</option><option>Technical</option><option>Sports</option><option>Concert</option><option>Workshop</option></select>
    <input type="date" value={filters.date} onChange={e=>setFilters({...filters,date:e.target.value})}/><input type="number" min="0" placeholder="Max price" value={filters.maxPrice} onChange={e=>setFilters({...filters,maxPrice:e.target.value})}/>
    <select value={filters.sort} onChange={e=>setFilters({...filters,sort:e.target.value})}><option value="newest">Newest</option><option value="price">Lowest price</option></select><button className="btn btn-primary" onClick={load}>Apply</button>
  </div><div className="ticket-grid">{tickets.map(t=><TicketCard key={t._id} ticket={t}/>)}{tickets.length===0&&<div className="empty">No tickets match these filters.</div>}</div></div>;
}
