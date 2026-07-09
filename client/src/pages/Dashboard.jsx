import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wrench,
  Plus,
  Calendar,
  DollarSign,
  Bike,
  Zap,
  LogOut,
} from "lucide-react";
import { getLogs, createLog } from "../services/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Card } from "../components/ui/card";
import { Separator } from "../components/ui/separator";

const MAINTENANCE_TYPES = [
  "Oil Change",
  "Chain & Sprocket",
  "Tires",
  "Brake Pads",
  "Air Filter",
  "Coolant",
  "Spark Plugs",
  "Valve Check",
  "General Service",
];

function currency(n) {
  return `$${n.toFixed(0)}`;
}

function daysAgo(iso) {
  const d = Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (d <= 0) return "today";
  if (d === 1) return "1 day ago";
  if (d < 30) return `${d} days ago`;
  const m = Math.round(d / 30);
  return m === 1 ? "1 month ago" : `${m} months ago`;
}

function Dashboard() {
  const navigate = useNavigate();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await getLogs();
        setLogs(res.data ?? []);
      } catch {
        setLogs([]);
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, []);

  const totalSpent = useMemo(() => logs.reduce((s, l) => s + l.cost, 0), [logs]);

  const [form, setForm] = useState({
    serviceType: "",
    date: new Date().toISOString().slice(0, 10),
    mileage: "",
    cost: "",
    notes: "",
  });

  const canSubmit = form.serviceType !== "" && form.date && form.mileage && form.cost;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      const payload = {
        serviceType: form.serviceType,
        date: form.date,
        mileage: Number(form.mileage),
        cost: Number(form.cost),
        notes: form.notes || "",
      };
      await createLog(payload);
      const res = await getLogs();
      setLogs(res.data ?? []);
      setForm({
        serviceType: "",
        date: new Date().toISOString().slice(0, 10),
        mileage: "",
        cost: "",
        notes: "",
      });
    } catch {
      // log creation failed — backend will surface validation errors
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/auth");
  }

  return (
    <div className="dark min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center bg-primary text-primary-foreground">
              <Zap className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <div className="text-display text-2xl leading-none">MOTOLOG</div>
              <div className="text-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                ride · wrench · repeat
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="strike-tag hidden sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-ink" />
              v1.0 / garage
            </span>
            <button onClick={handleLogout} className="text-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4 inline mr-1" /> logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="relative overflow-hidden border-2 border-border bg-card p-6 sm:p-8">
            <div className="relative">
              <div className="flex items-center gap-2 text-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <Bike className="h-3.5 w-3.5" /> garage
              </div>
              <h1 className="mt-3 text-display text-5xl leading-[0.9] sm:text-7xl">
                MOTO<span className="text-primary">LOG</span>
              </h1>

              <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
                <Stat label="Logs" value={String(logs.length)} unit="entries" icon={<Wrench className="h-4 w-4" />} />
                <Stat label="Total spent" value={currency(totalSpent)} unit="usd" icon={<DollarSign className="h-4 w-4" />} />
              </div>
            </div>
          </Card>

          <div className="hidden lg:block" />
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          <Card className="border-2 border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <span className="strike-tag">
                <Plus className="h-3 w-3" strokeWidth={3} /> new log
              </span>
            </div>
            <h2 className="mt-4 text-display text-3xl">Log a service</h2>
            <p className="text-mono text-xs uppercase tracking-widest text-muted-foreground">
              record what you wrenched
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Field label="Service type">
                <Select value={form.serviceType} onValueChange={(v) => setForm((f) => ({ ...f, serviceType: v }))}>
                  <SelectTrigger className="h-11 rounded-none border-2 border-border bg-input text-sm">
                    <SelectValue placeholder="Select service…" />
                  </SelectTrigger>
                  <SelectContent>
                    {MAINTENANCE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Date">
                  <Input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} className="h-11 rounded-none border-2 border-border bg-input text-mono text-sm" />
                </Field>
                <Field label="Mileage">
                  <Input type="number" inputMode="numeric" placeholder="18980" value={form.mileage} onChange={(e) => setForm((f) => ({ ...f, mileage: e.target.value }))} className="h-11 rounded-none border-2 border-border bg-input text-mono text-sm" />
                </Field>
              </div>

              <Field label="Cost (USD)">
                <Input type="number" inputMode="decimal" placeholder="0" value={form.cost} onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))} className="h-11 rounded-none border-2 border-border bg-input text-mono text-sm" />
              </Field>

              <Field label="Notes (optional)">
                <Input placeholder="Parts, brand, torque…" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} className="h-11 rounded-none border-2 border-border bg-input text-sm" />
              </Field>

              <Button type="submit" disabled={!canSubmit} className="mt-2 h-12 w-full rounded-none border-2 border-primary bg-primary text-mono text-sm font-bold uppercase tracking-[0.2em] text-primary-foreground shadow-[4px_4px_0_0_var(--acid)] transition-transform hover:-translate-y-[2px] hover:shadow-[6px_6px_0_0_var(--acid)] disabled:opacity-40 disabled:shadow-none">
                <Wrench className="mr-2 h-4 w-4" /> Save entry
              </Button>
            </form>
          </Card>

          <Card className="border-2 border-border bg-card p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="strike-tag">history</span>
                <h2 className="mt-3 text-display text-3xl">Service log</h2>
              </div>
              <div className="text-right text-mono text-xs uppercase tracking-widest text-muted-foreground">
                {logs.length} entries
              </div>
            </div>
            <Separator className="my-5 bg-border" />

            {logs.length === 0 ? (
              <div className="py-16 text-center">
                <div className="text-display text-2xl">Nothing logged yet</div>
                <p className="mt-1 text-mono text-xs uppercase tracking-widest text-muted-foreground">
                  add your first service on the left
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {logs.map((log) => (
                  <LogRow key={log._id ?? log.id} log={log} />
                ))}
              </ul>
            )}
          </Card>
        </section>

        <footer className="mt-16 border-t border-border pt-6 text-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>© motolog — keep it running</span>
            <span className="text-primary">// keep it running</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

function Stat({ label, value, unit, icon }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {icon} {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-display text-3xl leading-none sm:text-4xl">{value}</span>
        <span className="text-mono text-[10px] uppercase tracking-widest text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <Label className="mb-1.5 block text-mono text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

function LogRow({ log }) {
  const serviceType = log.serviceType ?? log.type;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 sm:grid-cols-[minmax(0,1fr)_120px_100px_90px]">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 bg-primary" />
          <span className="truncate text-display text-xl leading-none">{serviceType}</span>
        </div>
        {log.notes && (
          <p className="mt-1 truncate text-mono text-xs text-muted-foreground">{log.notes}</p>
        )}
      </div>

      <div className="hidden text-mono text-xs uppercase tracking-widest text-muted-foreground sm:block">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3 w-3" />
          {new Date(log.date).toLocaleDateString(undefined, { month: "short", day: "2-digit", year: "numeric" })}
        </div>
        <div className="mt-0.5 text-[10px] text-muted-foreground/70">{daysAgo(log.date)}</div>
      </div>

      <div className="hidden text-mono text-xs sm:block">
        <span className="text-muted-foreground">{log.mileage.toLocaleString()}</span>
        <span className="text-muted-foreground/60"> mi</span>
      </div>

      <div className="text-right text-display text-2xl text-accent">{currency(log.cost)}</div>
    </li>
  );
}

export default Dashboard;
