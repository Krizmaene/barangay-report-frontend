import { useState } from "react";
import api from "../api";

export default function ChangePassword() {
    const [newPassword, setNewPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (newPassword.length < 8) {
            setError("Password must be atleast 8 character.");
            return;
        }
        if (newPassword !== confirm) {
            setError("Password do not match.");
            return;
        }

        setLoading(true);
        try {
            await api.post("/auth/change-password", { newPassword });

            const role = localStorage.getItem("role");
            if (role === "admin") {
                window.location.href = "/admin";
            } else {
                window.location.href = "/resident";
            }
        } catch (err) {
            setError("Failed to change password. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    function logout() {
        localStorage.clear();
        window.location.href = "/";
    }

    return (
        <div className="min-h-screen bg-[#0b1220] text-white flex items-center justify-center px-6">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <h1 className="text-2xl font-bold">Change Password</h1>
                <p className="mt-1 text-sm text-white/60">
                    Required: Please change your temporary password to continue.
                </p>

                {error && (
                    <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label className="block text-sm text-white/70 mb-2">
                            New Password
                        </label>
                        <input 
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/35 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                            placeholder="Enter new password"
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-white/70 mb-2">Confirm Password</label>
                        <input  
                            type="password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/35 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                            placeholder="Confirm new password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed py-3 font-semibold transition">
                            {loading ? "Saving..." : "Save Password"}
                    </button>

                    <button
                        type="button"
                        onClick={logout}
                        className="w-full rounded-xl bg-white/5 border border-white/10 py-3 text-sm text-white/80 hover:bg-white/10">
                            Back to Login
                    </button>
                </form>
            </div>
        </div>
    );
}