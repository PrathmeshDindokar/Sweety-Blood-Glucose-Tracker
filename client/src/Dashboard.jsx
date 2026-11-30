import { useEffect, useMemo, useState } from "react";
import {
    LayoutDashboard, Activity, FileBarChart, Plus, Bell,
    Search, LogOut, Menu, X, TrendingUp, TrendingDown,
    CalendarDays, Droplets, HeartPulse, Clock, ArrowUpRight,
    Trash2, RefreshCw
} from "lucide-react";
import {
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
    CartesianGrid, Tooltip
} from "recharts";
import { useNavigate } from "react-router-dom";
import api from "./api";
import "./Dashboard.css";

const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const formatDate = (date) =>
    new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString(
        "en-IN", { day: "2-digit", month: "short", year: "numeric" }
    );

function Dashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [readings, setReadings] = useState([]);
    const [daily, setDaily] = useState({});
    const [monthly, setMonthly] = useState({});
    const [previous, setPrevious] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [mobileMenu, setMobileMenu] = useState(false);
    const [form, setForm] = useState({
        reading_date: today(),
        time_slot: "Morning (fasting)",
        value: ""
    });

    const loadDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            const results = await Promise.all([
                api.get("/readings"),
                api.get(`/reports/daily?date=${today()}`),
                api.get("/reports/monthly"),
                api.get("/reports/previous-month")
            ]);

            setReadings(results[0].data.readings || []);
            setDaily(results[1].data.summary || {});
            setMonthly(results[2].data.summary || {});
            setPrevious(results[3].data.summary || {});
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const chartData = useMemo(() => {
        return [...readings]
            .sort((a, b) => new Date(a.reading_date) - new Date(b.reading_date))
            .slice(-7)
            .map((item) => ({
                date: new Date(`${String(item.reading_date).slice(0, 10)}T00:00:00`)
                    .toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
                value: Number(item.value),
                slot: item.time_slot
            }));
    }, [readings]);

    const handleAddReading = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            await api.post("/readings", {
                ...form,
                value: Number(form.value)
            });

            setShowForm(false);
            setForm({
                reading_date: today(),
                time_slot: "Morning (fasting)",
                value: ""
            });
            await loadDashboard();
        } catch (err) {
            setError(err.response?.data?.message || "Could not save reading.");
        } finally {
            setSaving(false);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const stats = [
        {
            label: "Today's Highest",
            value: daily.highest ?? 0,
            icon: TrendingUp,
            color: "purple",
            note: "Highest reading today"
        },
        {
            label: "Today's Lowest",
            value: daily.count ? daily.lowest : 0,
            icon: TrendingDown,
            color: "green",
            note: "Lowest reading today"
        },
        {
            label: "Today's Average",
            value: daily.average ?? 0,
            icon: Activity,
            color: "blue",
            note: "Daily average level"
        },
        {
            label: "Total Readings",
            value: daily.count ?? 0,
            icon: Droplets,
            color: "orange",
            note: "Readings recorded today",
            unit: ""
        }
    ];

    return (
        <div className="sweety-app">
            <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
                <div className="side-brand">
                    <div className="brand-symbol"><HeartPulse size={23} /></div>
                    <span>Sweety<span className="brand-dot">.</span></span>
                    <button className="mobile-close" onClick={() => setMobileMenu(false)}>
                        <X size={20} />
                    </button>
                </div>

                <div className="side-label">WORKSPACE</div>
                <nav className="side-nav">
                    <button className="nav-link active">
                        <LayoutDashboard size={19} /> Dashboard
                    </button>
                    <button className="nav-link" onClick={() => document.getElementById("recent-readings")?.scrollIntoView({ behavior: "smooth" })}>
                        <Activity size={19} /> My Readings
                    </button>
                    <button className="nav-link" onClick={() => document.getElementById("reports-overview")?.scrollIntoView({ behavior: "smooth" })}>
                        <FileBarChart size={19} /> Reports
                    </button>
                </nav>

                <div className="sidebar-bottom">
                    <div className="help-card">
                        <div className="help-icon"><HeartPulse size={19} /></div>
                        <strong>Your health matters</strong>
                        <p>Track consistently and share your records with your healthcare professional.</p>
                    </div>
                    <button className="nav-link logout-link" onClick={logout}>
                        <LogOut size={19} /> Sign out
                    </button>
                    <div className="side-version">SWEETY HEALTH TRACKER · v1.0</div>
                </div>
            </aside>

            {mobileMenu && <div className="sidebar-overlay" onClick={() => setMobileMenu(false)} />}

            <main className="main-content">
                <header className="top-header">
                    <div className="header-left">
                        <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
                            <Menu size={22} />
                        </button>
                        <div>
                            <div className="breadcrumb">Workspace / <b>Dashboard</b></div>
                            <h2>Overview</h2>
                        </div>
                    </div>
                    <div className="header-actions">
                        <div className="today-chip"><CalendarDays size={16} /> {formatDate(today())}</div>
                        <button className="icon-button" title="Notifications">
                            <Bell size={19} />
                        </button>
                        <div className="user-profile">
                            <div className="avatar">{(user.name || "U").charAt(0).toUpperCase()}</div>
                            <div className="profile-text">
                                <strong>{user.name || "User"}</strong>
                                <span>Patient account</span>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="dashboard-body">
                    <section className="welcome-row">
                        <div>
                            <p className="eyebrow">YOUR HEALTH, YOUR INSIGHTS</p>
                            <h1>Good day, {user.name?.split(" ")[0] || "there"} <span>👋</span></h1>
                            <p className="welcome-sub">Here is your blood glucose overview for today.</p>
                        </div>
                        <button className="primary-button" onClick={() => setShowForm(true)}>
                            <Plus size={19} /> Add Reading
                        </button>
                    </section>

                    {error && <div className="dashboard-error">{error}</div>}

                    <section className="section-heading">
                        <div>
                            <h3>Today's Overview</h3>
                            <p>A snapshot of your daily glucose readings</p>
                        </div>
                        <button className="refresh-button" onClick={loadDashboard}>
                            <RefreshCw size={16} /> Refresh
                        </button>
                    </section>

                    <section className="stats-grid">
                        {stats.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div className="stat-card" key={item.label}>
                                    <div className="stat-top">
                                        <span>{item.label}</span>
                                        <div className={`stat-icon ${item.color}`}><Icon size={19} /></div>
                                    </div>
                                    <div className="stat-value">
                                        {loading ? "—" : item.value}
                                        {item.unit !== "" && item.unit !== undefined && (
                                            <small>mg/dL</small>
                                        )}
                                    </div>
                                    <div className="stat-note">{item.note}</div>
                                </div>
                            );
                        })}
                    </section>

                    <section className="analytics-grid">
                        <div className="panel chart-panel">
                            <div className="panel-heading">
                                <div>
                                    <h3>Glucose Analytics</h3>
                                    <p>Your latest 7 recorded readings</p>
                                </div>
                                <span className="chart-tag"><span /> Reading trend</span>
                            </div>
                            <div className="chart-area">
                                {loading ? (
                                    <div className="empty-state">Loading analytics...</div>
                                ) : chartData.length ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={chartData} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="glucoseGradient" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.22} />
                                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.01} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="4 5" vertical={false} stroke="#edf0f5" />
                                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#8992a5", fontSize: 12 }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8992a5", fontSize: 12 }} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: 12, border: "1px solid #eee", boxShadow: "0 8px 25px #1c254014" }}
                                                formatter={(value) => [`${value} mg/dL`, "Glucose"]}
                                                labelStyle={{ color: "#30364b", fontWeight: 700 }}
                                            />
                                            <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} fill="url(#glucoseGradient)" activeDot={{ r: 6, strokeWidth: 0 }} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="empty-state">
                                        <Activity size={30} />
                                        <strong>No readings yet</strong>
                                        <span>Add your first reading to see your trend.</span>
                                    </div>
                                )}
                            </div>
                            <div className="chart-footnote">Values shown in mg/dL · Latest readings based on your saved records</div>
                        </div>

                        <div className="panel monthly-panel" id="reports-overview">
                            <div className="panel-heading">
                                <div>
                                    <h3>Monthly Summary</h3>
                                    <p>Current month to date</p>
                                </div>
                                <div className="monthly-icon"><CalendarDays size={19} /></div>
                            </div>
                            <div className="monthly-main">
                                <span>Total readings</span>
                                <strong>{loading ? "—" : monthly.count ?? 0}</strong>
                                <small>Recorded this month</small>
                            </div>
                            <div className="monthly-divider" />
                            <div className="monthly-stat-row">
                                <span>Average glucose</span>
                                <strong>{loading ? "—" : monthly.average ?? 0} <small>mg/dL</small></strong>
                            </div>
                            <div className="monthly-stat-row">
                                <span>Highest reading</span>
                                <strong>{loading ? "—" : monthly.highest ?? 0} <small>mg/dL</small></strong>
                            </div>
                            <div className="monthly-stat-row">
                                <span>Lowest reading</span>
                                <strong>{loading ? "—" : monthly.count ? monthly.lowest : 0} <small>mg/dL</small></strong>
                            </div>
                            <div className="previous-month">
                                <span>Previous month average</span>
                                <b>{loading ? "—" : previous.average ?? 0} mg/dL</b>
                            </div>
                        </div>
                    </section>

                    <section className="panel readings-panel" id="recent-readings">
                        <div className="panel-heading readings-heading">
                            <div>
                                <h3>Recent Readings</h3>
                                <p>Your latest blood glucose records</p>
                            </div>
                            <span className="record-count">{readings.length} records</span>
                        </div>

                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>DATE</th>
                                        <th>TIME SLOT</th>
                                        <th>GLUCOSE LEVEL</th>
                                        <th>UNIT</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="4" className="table-empty">Loading readings...</td></tr>
                                    ) : readings.length ? (
                                        [...readings].slice(0, 6).map((item) => (
                                            <tr key={item.id}>
                                                <td><span className="date-cell"><CalendarDays size={15} /> {formatDate(item.reading_date)}</span></td>
                                                <td>{item.time_slot}</td>
                                                <td><span className="glucose-value">{item.value}</span></td>
                                                <td><span className="unit-pill">mg/dL</span></td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="4" className="table-empty">No readings found. Add your first reading to get started.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <footer className="dashboard-footer">
                        <span>© 2026 Sweety Health Tracker</span>
                        <span><HeartPulse size={14} /> Your health journey, made simpler.</span>
                    </footer>
                </div>
            </main>

            {showForm && (
                <div className="modal-backdrop" onClick={() => setShowForm(false)}>
                    <div className="reading-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-heading">
                            <div>
                                <span className="eyebrow">HEALTH RECORD</span>
                                <h2>Add Glucose Reading</h2>
                                <p>Enter your blood glucose measurement.</p>
                            </div>
                            <button className="modal-close" onClick={() => setShowForm(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleAddReading}>
                            <label>Reading date</label>
                            <input
                                type="date"
                                max={today()}
                                value={form.reading_date}
                                onChange={(e) => setForm({ ...form, reading_date: e.target.value })}
                                required
                            />
                            <label>Time slot</label>
                            <select
                                value={form.time_slot}
                                onChange={(e) => setForm({ ...form, time_slot: e.target.value })}
                            >
                                <option>Morning (fasting)</option>
                                <option>After breakfast</option>
                                <option>After lunch</option>
                                <option>After dinner</option>
                            </select>
                            <label>Glucose value (mg/dL)</label>
                            <input
                                type="number"
                                min="40"
                                max="600"
                                step={1}
                                value={form.value}
                                onChange={(e) => setForm({ ...form, value: e.target.value })}
                                required
                            />
                            <div className="modal-actions">
                                <button type="button" className="secondary-button" onClick={() => setShowForm(false)} disabled={saving}>
                                    Cancel
                                </button>
                                <button type="submit" className="primary-button" disabled={saving}>
                                    {saving ? "Saving..." : "Save Reading"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;