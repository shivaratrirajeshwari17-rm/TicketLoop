import { useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
export default function RequestModal({ ticket, onClose, onSuccess }) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submit = async e => {
    e.preventDefault(); setSubmitting(true);
    try { await api.post("/requests", { ticketId: ticket._id, quantity, message }); toast.success("Request sent"); onSuccess?.(); onClose(); }
    catch (error) { toast.error(error.response?.data?.message || "Could not send request"); } finally { setSubmitting(false); }
  };
  return <div className="modal-backdrop" onMouseDown={onClose}><form className="modal" onSubmit={submit} onMouseDown={e => e.stopPropagation()}>
    <h2>Request tickets</h2><p>{ticket.eventName}</p>
    <label>Number of tickets<input type="number" min="1" max={ticket.availableQuantity} value={quantity} onChange={e => setQuantity(e.target.value)} required /></label>
    <label>Message to owner<textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Add a short message..." /></label>
    <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={submitting}>{submitting ? "Sending..." : "Send Request"}</button></div>
  </form></div>;
}
