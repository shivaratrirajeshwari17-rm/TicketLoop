import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
export default function Register() {
  const [form, setForm] = useState({ name:"", email:"", studentId:"", college:"", department:"", year:"", password:"", confirmPassword:"" });
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth(); const navigate = useNavigate();
  const submit = async e => {
    e.preventDefault();
    if (submitting) return;
    if (form.password !== form.confirmPassword) return toast.error("Passwords do not match");
    if (form.password.length < 8) return toast.error("Password must be at least 8 characters");
    setSubmitting(true);
    try {
      await register({...form, name: form.name.trim(), email: form.email.trim().toLowerCase(), studentId: form.studentId.trim(), college: form.college.trim(), department: form.department.trim(), year:Number(form.year)});
      toast.success("Account created");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed. Check the API connection.");
    } finally {
      setSubmitting(false);
    }
  };
  const set = e => setForm({...form,[e.target.name]:e.target.value});
  return <div className="auth-page"><form className="auth-card wide" onSubmit={submit}><span className="eyebrow">JOIN TICKETLOOP</span><h1>Create student account</h1><div className="form-grid">
    {["name","email","studentId","college","department","year","password","confirmPassword"].map(name => <label key={name}>{name === "confirmPassword" ? "Confirm Password" : name.replace(/([A-Z])/g," $1").replace(/^./,s=>s.toUpperCase())}
      <input name={name} type={name.includes("password") ? "password" : name === "email" ? "email" : name === "year" ? "number" : "text"} value={form[name]} onChange={set} required min={name==="year"?1:undefined} max={name==="year"?8:undefined} />
    </label>)}
  </div><button className="btn btn-primary full" disabled={submitting}>{submitting ? "Creating account..." : "Create Account"}</button><p>Already have an account? <Link to="/login">Sign in</Link></p></form></div>;
}
