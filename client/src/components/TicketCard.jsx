import { FiCalendar, FiMapPin } from "react-icons/fi";
import { Link } from "react-router-dom";
const API_ROOT = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
export default function TicketCard({ ticket }) {
  return <article className="ticket-card">
    <div className="ticket-image">{ticket.image ? <img src={`${API_ROOT}/ticket-images/${ticket.image}`} alt={ticket.eventName} /> : <div className="image-placeholder">🎟️</div>}</div>
    <div className="ticket-content">
      <div className="ticket-meta"><span className="category">{ticket.category}</span><span className="status">Available</span></div>
      <h3>{ticket.eventName}</h3>
      <p><FiCalendar /> {new Date(ticket.eventDate).toLocaleDateString()} · {ticket.eventTime}</p>
      <p><FiMapPin /> {ticket.venue}</p>
      <div className="ticket-bottom"><div><strong>₹{ticket.price}</strong><small>{ticket.availableQuantity} tickets left</small></div><Link className="btn btn-primary" to={`/tickets/${ticket._id}`}>View</Link></div>
    </div>
  </article>;
}
