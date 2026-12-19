import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import BrowseTickets from "./pages/BrowseTickets";
import PostTicket from "./pages/PostTicket";
import TicketDetails from "./pages/TicketDetails";
import MyListings from "./pages/MyListings";
import MyRequests from "./pages/MyRequests";
import ReceivedRequests from "./pages/ReceivedRequests";
import Exchanges from "./pages/Exchanges";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageTickets from "./pages/admin/ManageTickets";
import ManageExchanges from "./pages/admin/ManageExchanges";
import "./styles/global.css";

function AppShell() {
  return (
    <BrowserRouter>
      <Navbar />
      <main><Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/tickets" element={<BrowseTickets />} />
        <Route path="/tickets/:id" element={<TicketDetails />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/post-ticket" element={<PostTicket />} />
          <Route path="/my-listings" element={<MyListings />} />
          <Route path="/my-requests" element={<MyRequests />} />
          <Route path="/received-requests" element={<ReceivedRequests />} />
          <Route path="/exchanges" element={<Exchanges />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route element={<ProtectedRoute admin />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/tickets" element={<ManageTickets />} />
          <Route path="/admin/exchanges" element={<ManageExchanges />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes></main>
      <Footer />
      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}

export default function App() {
  return <AuthProvider><AppShell /></AuthProvider>;
}
