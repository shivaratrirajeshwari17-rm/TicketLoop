import { Link, NavLink, useNavigate } from "react-router-dom";
import { FiBell, FiLogOut, FiUser } from "react-icons/fi";
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!user) return setUnread(0);
    api.get("/notifications").then(({data}) => setUnread(data.filter(n => !n.isRead).length)).catch(() => {});
  }, [user]);
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate("/"); };
  return <nav className="navbar">
    <Link className="brand" to="/"><span>T</span> TicketLoop</Link>
    <div className="nav-links">
      <NavLink to="/">Home</NavLink><NavLink to="/tickets">Browse Tickets</NavLink>
      {user && <NavLink to={user.role === "admin" ? "/admin" : "/dashboard"}>Dashboard</NavLink>}
    </div>
    <div className="nav-actions">
      {user ? <>
        <NavLink className="icon-button" to="/notifications" aria-label="Notifications"><FiBell />{unread > 0 && <b className="unread-count">{unread}</b>}</NavLink>
        <NavLink className="icon-button" to="/profile" aria-label="Profile"><FiUser /></NavLink>
        <button className="logout" onClick={signOut}><FiLogOut /> Logout</button>
      </> : <><Link className="btn btn-ghost" to="/login">Login</Link><Link className="btn btn-primary" to="/register">Register</Link></>}
    </div>
  </nav>;
}
