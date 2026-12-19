import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiCalendar,FiMapPin } from "react-icons/fi";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import RequestModal from "../components/RequestModal";
const API_ROOT=(import.meta.env.VITE_API_URL||"http://localhost:5000/api").replace(/\/api\/?$/,"");
export default function TicketDetails(){
 const {id}=useParams(); const {user}=useAuth(); const navigate=useNavigate(); const [ticket,setTicket]=useState(null); const [open,setOpen]=useState(false);
 useEffect(()=>{api.get(`/tickets/${id}`).then(({data})=>setTicket(data)).catch(()=>navigate("/tickets"));},[id,navigate]);
 if(!ticket)return <div className="loading">Loading...</div>;
 const own=user?._id===ticket.owner?._id;
 return <div className="page details-page"><div className="details-image">{ticket.image?<img src={`${API_ROOT}/ticket-images/${ticket.image}`} alt={ticket.eventName}/>:<div className="image-placeholder large">🎟️</div>}</div><div className="details-info"><span className="category">{ticket.category}</span><h1>{ticket.eventName}</h1><p className="detail-line"><FiCalendar/> {new Date(ticket.eventDate).toLocaleDateString()} at {ticket.eventTime}</p><p className="detail-line"><FiMapPin/> {ticket.venue}</p><p>{ticket.description}</p><div className="detail-box"><div><small>Price</small><strong>₹{ticket.price}</strong></div><div><small>Available</small><strong>{ticket.availableQuantity}</strong></div><div><small>Type</small><strong>{ticket.ticketType}</strong></div></div>{ticket.additionalInfo&&<p><b>Exchange instructions:</b> {ticket.additionalInfo}</p>}<p><b>Seller:</b> {ticket.owner?.name} · {ticket.owner?.college}</p>{!user?<button className="btn btn-primary" onClick={()=>navigate("/login")}>Sign in to request</button>:own?<button className="btn btn-ghost" disabled>Your ticket</button>:<button className="btn btn-primary" onClick={()=>setOpen(true)}>Request Ticket</button>}</div>{open&&<RequestModal ticket={ticket} onClose={()=>setOpen(false)} onSuccess={()=>setTicket({...ticket,availableQuantity:ticket.availableQuantity})}/>}</div>;
}
