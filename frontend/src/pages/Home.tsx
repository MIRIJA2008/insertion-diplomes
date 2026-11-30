import { Navigate } from "react-router-dom";
import { useAuth } from "../auth";
import Presentation from "./Presentation";

export default function Home() {
  const { user } = useAuth();
  if (!user) return <Presentation />;
  switch (user.role) {
    case "ADMIN":
    case "CONSULTANT":
      return <Navigate to="/tableau-de-bord" replace />;
    case "RECRUTEUR":
      return <Navigate to="/recruteur" replace />;
    default:
      return <Navigate to="/candidat" replace />;
  }
}