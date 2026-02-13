import { useEffect, useMemo, useState } from "react";
import api from "../api";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";

export default function AdminDashboard() {
    const [loading, setLoading] = useState(true);

    const [stats, setStats] = useState({
        totalReports: 0,
        byStatus: [],
        byArea: [],
    });

    const [reports, setReports] = useState([]);
    const [statusFilter, setStatusFilter] = useState("all");
    const [search, setSearch] = useState("");

    const [fullName, setFullName] = useState("");
    const [resEmail, setResEmail] = useState("");
    const [area, setArea] = useState("");
    const [creating, setCreating] = useState(false);
    const [createMsg, setCreateMsg] = useState("");
    const [tempPassword, setTempPassword] = useState("");

    async function handleCreateResident(e) {
        e.preventDefault();
        setCreateMsg("");
        setTempPassword("");

        try {
            setCreating(true);

            // match backend expected fields
            const res = await api.post("/admin/users", {
                full_name: fullName,
                email: resEmail,
                area,
            });

            setCreateMsg(res.data.message || "Resident account created!");
            setTempPassword(res.data.tempPassword || "");
            setFullName("");
            setResEmail("");
            setArea("");

            // optional: refresh reports/stats
            // fetchAll();
        } catch (err) {
            setCreateMsg(err?.response?.data?.message || "Failed to create resident account.");
        } finally {
            setCreating(false);
        }
    }

    async function fetchAll() {
        setLoading(true);
        try {
            const [statsRes, reportsRes] = await Promise.all([
                api.get("/analytics"),
                api.get("/reports"),
            ]);

            setStats(statsRes.data);
            setReports(reportsRes.data);
        } catch (err) {
            console.log(err);
            alert("Failed to load admin data. Check backend is running.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchAll();
    }, []);

    function logout() {
        localStorage.clear();
        window.location.href = "/";
    }

    function badge(status) {
        const base = 
            "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold border";
            if (status === "pending") return `${base} bg-yellow-500/10 border-yellow-500/30 text-yellow-200`;
            if (status === "in_progress") return `${base} bg-blue-500/10 border-blue-500/30 text-blue-200`;
            if (status === "resolved") return `${base} bg-green-500/10 border-green-500/30 text-green-200`;
            return `${base} bg-white/5 border-white/10 text-white/70`;
    }

    const counts = useMemo(() => {
        const map = { pending: 0, in_progress: 0, resolved: 0 };
        for (const row of stats.byStatus || []) {
            map[row.status] = row.count;
        }
        return map;
    }, [stats]);

    const areaData = useMemo(() => {
        return (stats.byArea || []).map((x) => ({
            area: x.area,
            count: x.count,
        }));
    }, [stats]);

    const filteredReports = useMemo(() => {
        const q = search.trim().toLowerCase();

        return reports.filter((r) => {
            const matchesStatus = statusFilter === "all" ? true : r.status === statusFilter;

            const blob = [
                r.title,
                r.description,
                r.location,
                r.area,
                r.person_involved,
                r.full_name,
                r.email,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            
                const matchesSearch = q ? blob.includes(q) : true;
                return matchesStatus && matchesSearch;
        });
    }, [reports, statusFilter, search]);

    async function updateStatus(reportId, status) {
        try {
            await api.patch(`/reports/${reportId}/status`, { status });

            setReports((prev) =>
                prev.map((r) => (r.id === reportId ? { ...r, status } : r ))
            );
        } catch (err) {
            console.log(err);
            alert("Failed to update status.");
        }
    }

    return (
        <div className="min-h-screen bg-[#0b1220] text-white">
            <div className="sticky top-0 z-10 border-b border-white/10 bg-[#0b1220]/80 backdrop-blur">
                <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs tracking-widest text-white/50">ADMIN</p>
                        <h1 className="text-xl font-bold">Dashboard</h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchAll}
                            className="rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm hover:bg-white/10">
                                Refresh
                        </button>

                        <button
                            onClick={logout}
                            className="rounded-xl bg-red-500/15 border border-red-500/30 px-4 py-2 text-sm text-red-200 hover:bg-red-500/25">
                                Logout
                        </button>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-6 py-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card title="Total Reports" value={stats.totalReports} />
                    <Card title="Pending" value={counts.pending} />
                    <Card title="In Progress" value={counts.in_progress} />
                    <Card title="Resolved" value={counts.resolved} />
                </div>

                {/* Create Resident Account */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
                    <h2 className="text-lg font-semibold mb-4">Create Resident Account</h2>

                    <form onSubmit={handleCreateResident} className="grid gap-4 md:grid-cols-3">
                        <div>
                            <label className="block text-sm text-white/70 mb-2">Full Name</label>
                            <input
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                                placeholder="Juan Dela Cruz"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-white/70 mb-2">Email</label>
                            <input
                                type="email"
                                value={resEmail}
                                onChange={(e) => setResEmail(e.target.value)}
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                                placeholder="juan@gmail.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-white/70 mb-2">Area / Purok</label>
                            <input
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                                placeholder="Purok 1"
                                required
                            />
                        </div>

                        <div className="md:col-span-3">
                            <button
                                disabled={creating}
                                className="w-full md:w-auto rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 px-6 py-3 font-semibold"
                            >
                                {creating ? "Creating..." : "Create Resident"}
                            </button>
                        </div>
                    </form>

                    {createMsg && (
                        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
                            <p className="text-sm text-white/80">{createMsg}</p>

                            {tempPassword && (
                                <p className="mt-2 text-sm">
                                    Temp Password:{" "}
                                    <span className="font-mono text-blue-300">{tempPassword}</span>
                                </p>
                            )}
                        </div>
                    )}
                </div>
                
                {/*  REPORTS PER AREA / PUROK BAR GRAPH */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-semibold">Reports per Area / Purok</h2>
                    <span className="text-sm text-white/60">
                    {areaData.length} areas
                    </span>
                </div>

                {areaData.length === 0 ? (
                    <p className="text-sm text-white/60">No data yet.</p>
                ) : (
                    <div style={{ width: "100%", height: 280 }}>
                    <ResponsiveContainer>
                        <BarChart data={areaData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="area" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" />
                        </BarChart>
                    </ResponsiveContainer>
                    </div>
                )}
                </div>

                <div className="mt-6 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                    <div className="flex gap-3">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-blue-500/60">
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="in_progress">In Progess</option>
                                <option value="resolved">Resolved</option>
                        </select>

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search (title, location, area, resident...)"
                            className="w-full md:w-[360px] rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-blue-500/60" />
                    </div>

                    <div className="text-sm text-white/60">
                        Showing <span className="text-white/90 font-semibold">{filteredReports.length}</span>{" "}
                        of <span className="text-white/90 font-semibold">{reports.length}</span> reports
                    </div>
                </div>

                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
                    <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                        <h2 className="font-semibold">Reports</h2>
                        {loading && <span className="text-sm text-white/60">Loading...</span>}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-white/60">
                                <tr className="border-b border-white/10">
                                    <th className="text-left px-4 py-3">ID</th>
                                    <th className="text-left px-4 py-3">Title</th>
                                    <th className="text-left px-4 py-3">Area</th>
                                    <th className="text-left px-4 py-3">Location</th>
                                    <th className="text-left px-4 py-3">Status</th>
                                    <th className="text-left px-4 py-3">Resident</th>
                                    <th className="text-left px-4 py-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {!loading && filteredReports.length === 0 && (
                                    <tr>
                                        <td className="px-4 py-6 text-white/60" colSpan={7}>
                                            No reports found.
                                        </td>
                                    </tr>
                                )}

                                {filteredReports.map((r) => (
                                    <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                                        <td className="px-4 py-3 text-white/80">{r.id}</td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-white/90">{r.title || "-"}</div>
                                            <div className="text-white/60 line-clamp-1">{r.description}</div>
                                        </td>
                                        <td className="px-4 py-3 text-white/80">{r.area}</td>
                                        <td className="px-4 py-3 text-white/80">{r.location}</td>
                                        <td className="px-4 py-3">
                                            <span className={badge(r.status)}>{r.status}</span>
                                        </td>
                                        {/* Resident column */}
                                        <td className="px-4 py-3">
                                            <div className="text-white/90 font-semibold">{r.full_name || "-"}</div>
                                            <div className="text-white/60 text-xs">{r.email || ""}</div>
                                        </td>

                                        {/* Actions column */}
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-2">
                                                <button
                                                    onClick={() => updateStatus(r.id, "pending")}
                                                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10">
                                                    Pending
                                                </button>

                                                <button
                                                    onClick={() => updateStatus(r.id, "in_progress")}
                                                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10">
                                                    In Progress
                                                </button>

                                                <button
                                                    onClick={() => updateStatus(r.id, "resolved")}
                                                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10">
                                                    Resolved
                                                </button>
                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <p className="mt-4 text-xs text-white/50">
                    Tip: Use filters + search to quickly find reports. Click action buttons to update status.
                </p>
            </div>
        </div>
    );
}

function Card({ title, value }) {
    return (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm text-white/60">{title}</div>
            <div className="mt-1 text-2xl font-bold text-white/90">{value ?? 0}</div>
        </div>
    );
}