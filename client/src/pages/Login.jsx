import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login } = useAuth(); const navigate = useNavigate();
  const submit = async e => { e.preventDefault(); try { const user = await login(form); toast.success("Welcome back"); navigate(user.role === "admin" ? "/admin" : "/dashboard"); } catch (error) { toast.error(error.response?.data?.message || "Login failed"); } };
  return <div className="auth-page"><form className="auth-card" onSubmit={submit}><span className="eyebrow">WELCOME BACK</span><h1>Sign in to TicketLoop</h1><label>Email<input type="email" required value={form.email} onChange={e => setForm({...form,email:e.target.value})}/></label><label>Password<input type="password" required value={form.password} onChange={e => setForm({...form,password:e.target.value})}/></label><button className="btn btn-primary full">Sign In</button><p>New student? <Link to="/register">Create an account</Link></p></form></div>;
}
