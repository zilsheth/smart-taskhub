import { useNavigate } from "react-router-dom";
import { clearSession } from "../services/auth";
import { useAuth } from "../hooks/useAuth";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  if (loading) return <div style={{ padding: 24 }}>Loading...</div>;

  return (
    <div style={{ padding: 24 }}>
      <h2>Dashboard</h2>
      <p>Welcome {user?.name || "User"}!</p>
      <button onClick={() => navigate("/projects")} style={{ marginRight: 10 }}>
  Go to Projects
</button>

      <button onClick={logout}>Logout</button>
    </div>
  );
}
