/** Register.jsx — no self-registration; redirect to /login */
import { Navigate } from "react-router-dom";
export default function Register() { return <Navigate to="/login" replace />; }

