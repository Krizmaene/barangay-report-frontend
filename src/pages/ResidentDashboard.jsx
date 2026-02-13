import { useEffect, useMemo, useState } from "react";
import api from "../api";

export default function ResidentDashboard() {
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const [reports, setReports] = useState([]);
    const [search, setSearch] = useState("");

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");
    const [area, setArea] = useState("");
    const [personInvolved, setPersonInvolved] = useState("");

    const [msg, setMsg] = useState("");

    async function fetchMyReports() {
        setLoading(true);
        try {
            const res = await api.get("/reports/me");
            setReports(res.data);
        } catch (err) {
            console.log(err);
            alert("Failed to load your reports.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchMyReports();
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

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return reports;

        return reports.filter((r) => {
            const blob = [r.title, r.description, r.location, r.area, r.person_involved]
                .filter(Boolean)
                .join("")
                .toLowerCase();
            return blob.includes(q);
        });
    }, [reports, search]);

    async function submitReport(e) {
        e.preventDefault();
        setMsg("");
        setCreating(true);

        try {
            await api.post("/reports", {
                title,
                description,
                location,
                area,
                person_involved: personInvolved,
            });

            setMsg("Report submitted successfully!");
            setTitle("");
            setDescription("");
            setLocation("");
            setArea("");
            setPersonInvolved("");

            await fetchMyReports();
        } catch (err) {
            console.log(err);
            setMsg(err?.response?.data?.message || "Failed to submit report.");
        } finally {
            setCreating(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#0b1220] text-white">
            <div className="sticky top-0 z-10 border-b border-white/10 bg-[#0b1220]/80 backdrop-blur">
                <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs tracking-widest text-white/50">RESIDENT</p>
                        <h1 className="text-xl font-bold">My Reports</h1>
                    </div>

                    <button
                        onClick={logout}
                        className="rounded-xl bg-red-500/15 border border-red-500/30 px-4 py-2 text-sm text-red-200 hover:bg-red-500/25">
                            Logout
                    </button>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-6 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                    <h2 className="text-lg font-semibold mb-4">Submit a Report</h2>

                    <form onSubmit={submitReport} className="space-y-4">
                        <div>
                            <label className="block text-sm text-white/70 mb-2">Title</label>
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                                placeholder="e.g., Broken Streetlight"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-white/70 mb-2">Description *</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                                rows={4}
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                                placeholder="Explain the issue..."
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-white/70 mb-2">Location *</label>
                            <input 
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                required
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                                placeholder="e.g., Near Baragay Hall"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-white/70 mb-2">Area / Purok *</label>
                            <input  
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                required
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                                placeholder="e.g., Purok 1"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-white/70 mb-2">Person Involved (optional)</label>
                            <input
                                value={personInvolved}
                                onChange={(e) => setPersonInvolved(e.target.value)}
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                                placeholder="Name of person involved (if applicable)"
                            />
                        </div>

                        <button 
                            disabled={creating}
                            className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 py-3 font-semibold">
                                {creating ? "Submitting..." : "Submit Report"}
                        </button>

                        {msg && (
                            <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/80">
                                {msg}
                            </div>
                        )}
                    </form>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
                        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                            <h2 className="font-semibold">My Submitted Reports</h2>
                            {loading && <span className="text-sm text-white/60">Loading...</span>}
                        </div>

                        <div className="p-4 border-b border-white/10">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search your reports..."
                                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-blue-500/60"
                            />
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="text-white/60">
                                    <tr className="border-b border-white/10">
                                        <th className="text-left px-4 py-3">ID</th>
                                        <th className="text-left px-4 py-3">Title</th>
                                        <th className="text-left px-4 py-3">Area</th>
                                        <th className="text-left px-4 py-3">Status</th>
                                    </tr> 
                                </thead>
                                <tbody>
                                    {!loading && filtered.length === 0 && (
                                        <tr>
                                            <td className="px-4 py-6 text-white/60" colSpan={4}>
                                                No reports yet.
                                            </td>
                                        </tr>
                                    )}

                                    {filtered.map((r) => (
                                        <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="px-4 py-3 text-white/80">{r.id}</td>
                                            <td className="px-4 py-3">
                                                <div className="font-semibold text-white/90">{r.title || "-"}</div>
                                                <div className="text-white/60 line-clamp-1">{r.location}</div>
                                            </td>
                                            <td className="px-4 py-3 text-white/80">{r.area}</td>
                                            <td className="px-4 py-3">
                                                <span className={badge(r.status)}>{r.status}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <p className="px-4 py-3 text-xs text-white/50">
                            Note: You can only view your own submitted reports.
                        </p>
                </div>
            </div>
        </div>
    );
}