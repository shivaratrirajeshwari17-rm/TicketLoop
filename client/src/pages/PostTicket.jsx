import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
export default function PostTicket(){
 const navigate=useNavigate(); const location=useLocation(); const editing=location.state?.ticket;
 const [form,setForm]=useState({
  eventName:editing?.eventName||"",category:editing?.category||"Technical",description:editing?.description||"",
  eventDate:editing?.eventDate?editing.eventDate.slice(0,10):"",eventTime:editing?.eventTime||"",venue:editing?.venue||"",
  price:editing?.price||"",totalQuantity:editing?.totalQuantity||"1",ticketType:editing?.ticketType||"Regular",additionalInfo:editing?.additionalInfo||""
 });
 const [image,setImage]=useState(null),[proof,setProof]=useState(null);
 const set=e=>setForm({...form,[e.target.name]:e.target.value});
 const submit=async e=>{
  e.preventDefault();const data=new FormData();Object.entries(form).forEach(([k,v])=>data.append(k,v));
  if(image)data.append("image",image);if(proof)data.append("proofImage",proof);
  try{if(editing){await api.put(`/tickets/${editing._id}`,data,{headers:{"Content-Type":"multipart/form-data"}});toast.success("Ticket updated");}else{await api.post("/tickets",data,{headers:{"Content-Type":"multipart/form-data"}});toast.success("Ticket posted");}navigate("/my-listings");}catch(error){toast.error(error.response?.data?.message||"Could not save ticket");}};
 return <div className="page narrow"><header className="page-header"><div><span className="eyebrow">NEW LISTING</span><h1>Post a Ticket</h1></div></header><form className="panel form-grid" onSubmit={submit}>
 {["eventName","eventDate","eventTime","venue","price","totalQuantity","additionalInfo"].map(name=><label key={name}>{name.replace(/([A-Z])/g," $1").replace(/^./,s=>s.toUpperCase())}<input name={name} type={name==="eventDate"?"date":name==="eventTime"?"time":["price","totalQuantity"].includes(name)?"number":"text"} value={form[name]} onChange={set} required={["eventName","eventDate","eventTime","venue","price","totalQuantity"].includes(name)} min={name==="price"?0:name==="totalQuantity"?1:undefined}/></label>)}
 <label>Category<select name="category" value={form.category} onChange={set}><option>Cultural</option><option>Technical</option><option>Sports</option><option>Concert</option><option>Workshop</option></select></label><label>Ticket Type<select name="ticketType" value={form.ticketType} onChange={set}><option>Regular</option><option>VIP</option><option>Premium</option></select></label>
 <label className="span-2">Event Description<textarea name="description" value={form.description} onChange={set} required/></label><label>Ticket Image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setImage(e.target.files[0])}/></label><label>Ticket Proof / Reference<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setProof(e.target.files[0])}/><small>Private; never shown publicly</small></label>
 <button className="btn btn-primary span-2">Publish Ticket</button></form></div>;
}
