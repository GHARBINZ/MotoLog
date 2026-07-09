import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { Bike, Loader2, AlertTriangle, Zap } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { Separator } from "../components/ui/separator";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isLogin = mode === "login";

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    if (!isLogin && !name.trim()) {
      setError("Name is required to sign up.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin
        ? { email: email.trim(), password }
        : { name: name.trim(), email: email.trim(), password };

      const { data } = await api.post(endpoint, payload);

      const token = data?.token ?? data?.accessToken;
      if (!token) {
        throw new Error("No token returned from server.");
      }
      localStorage.setItem("token", token);
      if (data?.user) {
        localStorage.setItem("motolog_user", JSON.stringify(data.user));
      }
      navigate("/");
    } catch (err) {
      const msg =
        err?.response?.data?.message ??
        err?.response?.data?.error ??
        err?.message ??
        "Something went wrong.";
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center bg-primary text-primary-foreground">
              <Bike className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <span className="text-display text-2xl leading-none">
              MOTO<span className="text-primary">LOG</span>
            </span>
          </Link>
          <span className="strike-tag">
            <Zap className="h-3 w-3" strokeWidth={3} />
            {isLogin ? "Access" : "New rider"}
          </span>
        </div>
      </header>

      <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12 sm:px-6">
        <div>
          <h1 className="text-display text-5xl leading-none sm:text-6xl">
            {isLogin ? (
              <>RIDE <span className="text-primary">IN.</span></>
            ) : (
              <>GEAR <span className="text-primary">UP.</span></>
            )}
          </h1>
          <p className="mt-2 text-mono text-xs uppercase tracking-widest text-muted-foreground">
            {isLogin ? "Log in to your garage." : "Create an account to start logging."}
          </p>
        </div>

        <Card className="grain-overlay border-border bg-card p-6">
          <div className="mb-6 grid grid-cols-2 gap-1 border border-border p-1">
            <button
              type="button"
              onClick={() => { setMode("login"); setError(null); }}
              className={`text-mono px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                isLogin
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setError(null); }}
              className={`text-mono px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                !isLogin
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {!isLogin && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name" className="text-mono text-xs uppercase tracking-widest">Name</Label>
                <Input id="name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Evel Knievel" disabled={loading} required />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email" className="text-mono text-xs uppercase tracking-widest">Email</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rider@motolog.io" disabled={loading} required />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password" className="text-mono text-xs uppercase tracking-widest">Password</Label>
              <Input id="password" type="password" autoComplete={isLogin ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" minLength={6} disabled={loading} required />
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 border border-destructive bg-destructive/10 px-3 py-2 text-mono text-xs text-destructive-foreground">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} />
                <span className="uppercase tracking-wider">{error}</span>
              </div>
            )}

            <Separator className="my-1" />

            <Button type="submit" disabled={loading} className="text-mono h-11 text-xs font-bold uppercase tracking-widest">
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{isLogin ? "Signing in…" : "Creating account…"}</>
              ) : isLogin ? "Log In" : "Create Account"}
            </Button>

            <p className="text-mono text-center text-[0.65rem] uppercase tracking-widest text-muted-foreground">
              {isLogin ? "No account yet?" : "Already riding?"}{" "}
              <button type="button" onClick={() => { setMode(isLogin ? "register" : "login"); setError(null); }} className="text-accent underline-offset-4 hover:underline">
                {isLogin ? "Sign up" : "Log in"}
              </button>
            </p>
          </form>
        </Card>

        <p className="text-mono text-center text-[0.6rem] uppercase tracking-widest text-muted-foreground">
          Built for riders. No fluff.
        </p>
      </div>
    </main>
  );
}

export default AuthPage;
