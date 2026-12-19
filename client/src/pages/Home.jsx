import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import TicketCard from "../components/TicketCard";
export default function Home() {
  const [tickets, setTickets] = useState([]);
  useEffect(() => { api.get("/tickets").then(({ data }) => setTickets(data.slice(0, 6))).catch(() => {}); }, []);
  return <>
    <section className="hero"><div><span className="eyebrow">STUDENT TICKET EXCHANGE</span><h1>Your Ticket Deserves<br/><em>Another Chance.</em></h1><p>Can't attend your college event? Exchange your ticket with another student.</p><div className="hero-actions"><Link className="btn btn-primary" to="/tickets">Explore Tickets</Link><Link className="btn btn-secondary" to="/post-ticket">Post a Ticket</Link></div></div><div className="hero-art"><div className="ticket-art">🎟️</div></div></section>
    <section className="section"><h2>How It Works</h2><div className="steps"><div><b>1</b><h3>Post Your Ticket</h3><p>List event details and available tickets.</p></div><div><b>2</b><h3>Receive Requests</h3><p>Students send requests directly to you.</p></div><div><b>3</b><h3>Accept an Exchange</h3><p>Review and accept the best request.</p></div><div><b>4</b><h3>Complete the Transfer</h3><p>Transfer, confirm, and finish securely.</p></div></div></section>
    {tickets.length > 0 && <section className="section"><div className="section-heading"><h2>Recently Listed</h2><Link to="/tickets">View all</Link></div><div className="ticket-grid">{tickets.map(t => <TicketCard key={t._id} ticket={t} />)}</div></section>}
  </>;
}
