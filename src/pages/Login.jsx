import { useState } from "react";
import api from "../api";
import BGLogin from "../assets/BGLogin.png"

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        
        try {
            const res = await api.post("/auth/login", { email, password });

            localStorage.setItem("token", res.data.token);
            localStorage.setItem("role", res.data.role);

            if (res.data.mustChangePassword) {
                window.location.href ="/change-password";
                return;
            }

            if (res.data.role === "admin") {
                window.location.href = "/admin";
            } else {
                window.location.href = "/resident";
            }
        } catch (err) {
            alert("Invalid email or password.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#0b1220] text-white relative overflow-hidden">
            <div className="absolute inset-0">
                <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
                <div className="absolute top-20 right-[-120px] h-[520px] w-[520px] rounded-full bg-indigo-500/10 blur-3xl" />
                <div className="absolute bottom-[-160px] left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-sky-400/10 blur-3xl" />
            </div>

            <div className="relative z-10 flex items-center justify-between px-8 py-6">
                <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-blue-500" />
                    <span className="font-semibold text-white/90">Barangay Mataas na Lupa Reporting System</span>
                </div>
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-80px)]">
                <div className="flex items-center px-8 lg:px-16 py-10">
                    <div className="max-w-xl">
                        <p className="text-xs tracking-widest text-white/50 mb-4">
                            SIGN IN
                        </p>

                        <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                            Login to your account<span className="text-blue-500">.</span>
                        </h1>
                        {/* optional */}
                        <p className="mt-4 text-white/60">
                            Enter credentials to login.
                        </p>

                        <form   
                            onSubmit={handleLogin}
                            className="mt-10 bg-white/5 border border-white/10 rounded-2xl p-6 md:p-7 backdrop-blur">
                            
                                {error && (
                                    <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                                        {error}
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="relative">
                                        <label className="block text-sm text-white/70 mb-2">Email</label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="example@email.com"
                                            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/35 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20"
                                        />
                                    </div>

                                    <div className="relative">
                                        <label className="block text-sm text-white/70 mb-2">Password</label>
                                        <input
                                            type={showPass ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="********"
                                            className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-white/35 outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 pr-12"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed py-3 font-semibold transition">
                                            {loading ? "Logging in..." : "Login"}
                                    </button>
                                </div>
                        </form>
                    </div>
                </div>

                <div className="hidden lg:block relative">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.22),transparent_55%),radial-gradient(circle_at_70%_60%,rgba(99,102,241,0.16),transparent_55%)]" />
                    <div 
                        className="absolute inset-0 opacity-15 bg-cover bg-center"
                        style={{ backgroundImage: `url(${BGLogin})`}} 
                    />
                    <div className="absolute inset-0 bg-gradient-to-l from-[#0b1220] via-[#0b1220]/40 to-transparent" />
                </div>
            </div>
        </div>
    );
}

/* 
ADMIN Login
    email: mataasnalupa@brs.com
    password: brgymnalupa456789123

RESIDENT Login
    email: PUROK4_anna_cruz@brs.com
    temp password: oturP4wy
    new password: purok4annacruz  
*/