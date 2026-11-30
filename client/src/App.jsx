import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import api from "./api";
import "./index.css";
import Dashboard from "./Dashboard";

function AuthPage({ isRegister }) {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const endpoint = isRegister
                ? "/auth/register"
                : "/auth/login";

            const response = await api.post(endpoint, form);

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user));

            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="brand">💗 Sweety</div>
                <h1>{isRegister ? "Create Account" : "Welcome Back"}</h1>
                <p className="subtitle">
                    {isRegister
                        ? "Start tracking your blood glucose"
                        : "Login to your glucose tracker"}
                </p>

                <form onSubmit={handleSubmit}>
                    {isRegister && (
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                    />

                    {error && <p className="error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Please wait..."
                            : isRegister ? "Create Account" : "Login"}
                    </button>
                </form>

                <p className="switch-auth">
                    {isRegister ? "Already have an account?" : "Don't have an account?"}
                    {" "}
                    <Link to={isRegister ? "/login" : "/register"}>
                        {isRegister ? "Login" : "Register"}
                    </Link>
                </p>
            </div>
        </div>
    );
}

function ProtectedRoute({ children }) {
    return localStorage.getItem("token")
        ? children
        : <Navigate to="/login" replace />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<AuthPage isRegister={false} />} />
                <Route path="/register" element={<AuthPage isRegister={true} />} />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;