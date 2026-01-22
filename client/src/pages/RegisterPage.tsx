import { registerUser, saveSession } from "../services/auth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const data = await registerUser({ name, email, password });
      saveSession(data);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Register failed");
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Register</h2>

      <form onSubmit={onSubmit}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <br /><br />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <br /><br />
        <input
          placeholder="Password (min 8 chars)"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br /><br />
        <button type="submit">Create account</button>
      </form>

      {error && <p style={{ marginTop: 12 }}>{error}</p>}
    </div>
  );
}
