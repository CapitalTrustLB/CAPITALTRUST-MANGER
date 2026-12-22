"use client";

import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Building2,
  Users,
  CheckSquare,
  DollarSign,
  TrendingUp,
  MapPin,
  Languages,
  LogOut,
  Plus,
  Calendar,
} from "lucide-react";

type Lang = "ar" | "en";
type Tab = "overview" | "properties" | "deals" | "team" | "tasks";

interface Property {
  id: string;
  title: string;
  category: "land" | "apartment" | "shop";
  listing_type: "sale" | "rent";
  location: string;
  price: number;
  reference_code: string | null;
  maps_url: string | null;
  created_at: string;
}

interface Agent {
  id: string;
  name: string;
  zone: string;
  phone: string | null;
}

interface Task {
  id: string;
  title: string;
  agent_id: string | null;
  due_date: string | null;
  completed: boolean;
  created_at: string;
}

interface Deal {
  id: string;
  agent_id: string | null;
  owner_name: string;
  location: string | null;
  deal_amount: number;
  commission_rate: number;
  manager_profit: number;
  closed_date: string;
  notes: string | null;
}

const COPY = {
  ar: {
    brand: "كابيتال ترست العقارية",
    subtitle: "لوحة إدارة القسم — Division Manager",
    loginTitle: "دخول المدير الحصري",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    signIn: "دخول",
    signOut: "خروج",
    tabs: {
      overview: "التقييم الشهري",
      properties: "العقارات ومرجعي",
      deals: "أرباحي والصفقات (0.75%)",
      team: "الفريق والمناطق",
      tasks: "المهام",
    },
    monthLabel: "الشهر",
    newListings: "عقارات الشهر",
    closedDeals: "صفقات الشهر",
    totalVolume: "حجم الصفقات",
    myProfit: "عمولتي (0.75%)",
    tasksDone: "إنجاز المهام",
    rating: "التقييم التلقائي",
    excellent: "ممتاز",
    good: "جيد",
    needsFocus: "يحتاج متابعة",
    ownerName: "اسم المالك",
    location: "المنطقة (حمدان، زان، برمانا...)",
    amount: "قيمة الصفقة ($)",
    closedDate: "تاريخ التسكير",
    saveDeal: "حفظ الصفقة",
    addProperty: "إضافة عقار",
    title: "العنوان",
    reference: "My Reference",
    maps: "رابط Google Maps",
    openMap: "فتح الخريطة",
    land: "أرض",
    apartment: "شقة",
    shop: "محل",
    sale: "بيع",
    rent: "إيجار",
    agent: "الوكيل",
    addAgent: "إضافة وكيل",
    zone: "المنطقة",
    addTask: "إضافة مهمة",
    dueDate: "الموعد",
    byZone: "توزيع الأرباح حسب المناطق",
    yearlyProfit: "إنتاج السنة (عمولة 0.75%)",
  },
  en: {
    brand: "Capital Trust Real Estate",
    subtitle: "Division Manager Command Center",
    loginTitle: "Admin-Only Sign In",
    email: "Email",
    password: "Password",
    signIn: "Sign In",
    signOut: "Sign Out",
    tabs: {
      overview: "Monthly Evaluation",
      properties: "Properties & My Ref",
      deals: "My Profits & Deals (0.75%)",
      team: "Team & Zones",
      tasks: "Tasks",
    },
    monthLabel: "Month",
    newListings: "Month Listings",
    closedDeals: "Closed Deals",
    totalVolume: "Deal Volume",
    myProfit: "My Profit (0.75%)",
    tasksDone: "Task Completion",
    rating: "Auto Rating",
    excellent: "Excellent",
    good: "Good",
    needsFocus: "Needs Focus",
    ownerName: "Owner Name",
    location: "Area / Zone",
    amount: "Deal Amount ($)",
    closedDate: "Closed Date",
    saveDeal: "Save Deal",
    addProperty: "Add Property",
    title: "Title",
    reference: "My Reference",
    maps: "Google Maps URL",
    openMap: "Open Map",
    land: "Land",
    apartment: "Apartment",
    shop: "Shop",
    sale: "Sale",
    rent: "Rent",
    agent: "Agent",
    addAgent: "Add Agent",
    zone: "Zone",
    addTask: "Add Task",
    dueDate: "Due Date",
    byZone: "Profits by Zone",
    yearlyProfit: "Yearly Output (0.75%)",
  },
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("ar");
  const [tab, setTab] = useState<Tab>("overview");
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [selectedMonth, setSelectedMonth] = useState(() =>
    new Date().toISOString().slice(0, 7)
  );

  const [properties, setProperties] = useState<Property[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);

  // Deal form
  const [ownerName, setOwnerName] = useState("");
  const [dealLocation, setDealLocation] = useState("");
  const [dealAmount, setDealAmount] = useState("");
  const [closedDate, setClosedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [dealAgentId, setDealAgentId] = useState("");

  // Property form
  const [propTitle, setPropTitle] = useState("");
  const [propCategory, setPropCategory] = useState<"land" | "apartment" | "shop">("apartment");
  const [propType, setPropType] = useState<"sale" | "rent">("sale");
  const [propLocation, setPropLocation] = useState("");
  const [propPrice, setPropPrice] = useState("");
  const [propRef, setPropRef] = useState("");
  const [propMaps, setPropMaps] = useState("");

  // Agent form
  const [agentName, setAgentName] = useState("");
  const [agentZone, setAgentZone] = useState("");

  // Task form
  const [taskTitle, setTaskTitle] = useState("");
  const [taskAgentId, setTaskAgentId] = useState("");
  const [taskDue, setTaskDue] = useState("");

  const t = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const loadAllData = async () => {
    const [pRes, aRes, tRes, dRes] = await Promise.all([
      supabase.from("properties").select("*").order("created_at", { ascending: false }),
      supabase.from("agents").select("*").order("name", { ascending: true }),
      supabase.from("tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("deals").select("*").order("closed_date", { ascending: false }),
    ]);
    if (pRes.data) setProperties(pRes.data as Property[]);
    if (aRes.data) setAgents(aRes.data as Agent[]);
    if (tRes.data) setTasks(tRes.data as Task[]);
    if (dRes.data) setDeals(dRes.data as Deal[]);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const userEmail = data.session?.user?.email ?? null;
      setSessionEmail(userEmail);
      setLoading(false);
      if (userEmail) loadAllData();
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const userEmail = session?.user?.email ?? null;
      setSessionEmail(userEmail);
      if (userEmail) loadAllData();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const monthDeals = useMemo(
    () => deals.filter((d) => d.closed_date?.startsWith(selectedMonth)),
    [deals, selectedMonth]
  );

  const monthProps = useMemo(
    () => properties.filter((p) => p.created_at?.startsWith(selectedMonth)),
    [properties, selectedMonth]
  );

  const yearPrefix = selectedMonth.slice(0, 4);
  const yearDeals = useMemo(
    () => deals.filter((d) => d.closed_date?.startsWith(yearPrefix)),
    [deals, yearPrefix]
  );

  const monthVolume = monthDeals.reduce((sum, d) => sum + Number(d.deal_amount || 0), 0);
  const monthProfit = monthDeals.reduce(
    (sum, d) => sum + Number(d.manager_profit ?? d.deal_amount * 0.0075),
    0
  );
  const yearProfit = yearDeals.reduce(
    (sum, d) => sum + Number(d.manager_profit ?? d.deal_amount * 0.0075),
    0
  );

  const completedTasks = tasks.filter((x) => x.completed).length;
  const taskRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const score = Math.min(
    100,
    monthDeals.length * 25 + monthProps.length * 5 + Math.round(taskRate * 0.25)
  );
  const ratingLabel = score >= 70 ? t.excellent : score >= 40 ? t.good : t.needsFocus;

  const zoneTotals = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of deals) {
      const key = d.location?.trim() || "General";
      map[key] = (map[key] || 0) + Number(d.manager_profit ?? d.deal_amount * 0.0075);
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [deals]);

  const maxZoneProfit = Math.max(1, ...zoneTotals.map(([, v]) => v));

  const createDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(dealAmount);
    if (!ownerName.trim() || !amount) return;
    await supabase.from("deals").insert({
      owner_name: ownerName.trim(),
      location: dealLocation.trim() || null,
      deal_amount: amount,
      commission_rate: 0.0075,
      closed_date: closedDate,
      agent_id: dealAgentId || null,
    });
    setOwnerName("");
    setDealLocation("");
    setDealAmount("");
    await loadAllData();
  };

  const createProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propTitle.trim()) return;
    await supabase.from("properties").insert({
      title: propTitle.trim(),
      category: propCategory,
      listing_type: propType,
      location: propLocation.trim(),
      price: Number(propPrice || 0),
      reference_code: propRef.trim() || null,
      maps_url: propMaps.trim() || null,
    });
    setPropTitle("");
    setPropLocation("");
    setPropPrice("");
    setPropRef("");
    setPropMaps("");
    await loadAllData();
  };

  const createAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentName.trim()) return;
    await supabase.from("agents").insert({
      name: agentName.trim(),
      zone: agentZone.trim() || "Mount Lebanon",
    });
    setAgentName("");
    setAgentZone("");
    await loadAllData();
  };

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    await supabase.from("tasks").insert({
      title: taskTitle.trim(),
      agent_id: taskAgentId || null,
      due_date: taskDue || null,
      completed: false,
    });
    setTaskTitle("");
    setTaskDue("");
    await loadAllData();
  };

  const toggleTask = async (task: Task) => {
    await supabase.from("tasks").update({ completed: !task.completed }).eq("id", task.id);
    await loadAllData();
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading...</div>;
  }

  if (!sessionEmail) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-amber-400">{t.brand}</h1>
              <p className="text-xs text-slate-400">{t.loginTitle}</p>
            </div>
            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs"
            >
              <Languages className="h-4 w-4" />
              {lang === "ar" ? "EN" : "AR"}
            </button>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              required
              placeholder={t.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              placeholder={t.password}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm"
            />
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400"
            >
              {t.signIn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-4 pb-24">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div>
          <h1 className="text-lg font-bold text-amber-400">{t.brand}</h1>
          <p className="text-xs text-slate-400">
            {t.subtitle} • {sessionEmail}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2 py-1 text-xs">
            <Calendar className="h-3.5 w-3.5 text-amber-400" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent outline-none"
            />
          </div>
          <button
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-1.5 text-xs"
          >
            <Languages className="h-4 w-4" />
            {lang === "ar" ? "EN" : "AR"}
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            {t.signOut}
          </button>
        </div>
      </header>

      <nav className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["overview", TrendingUp],
            ["deals", DollarSign],
            ["properties", Building2],
            ["team", Users],
            ["tasks", CheckSquare],
          ] as const
        ).map(([key, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium ${
              tab === key
                ? "bg-amber-500 text-slate-950"
                : "border border-slate-800 bg-slate-900 text-slate-300"
            }`}
          >
            <Icon className="h-4 w-4" />
            {t.tabs[key]}
          </button>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <StatCard label={t.newListings} value={String(monthProps.length)} />
            <StatCard label={t.closedDeals} value={String(monthDeals.length)} />
            <StatCard label={t.totalVolume} value={`$${monthVolume.toLocaleString()}`} />
            <StatCard label={t.myProfit} value={`$${monthProfit.toFixed(2)}`} accent />
            <StatCard label={t.rating} value={`${ratingLabel} (${score})`} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-3 text-sm font-semibold text-amber-400">{t.byZone}</h2>
              <div className="space-y-3">
                {zoneTotals.length === 0 && (
                  <p className="text-xs text-slate-500">—</p>
                )}
                {zoneTotals.map(([zone, profit]) => (
                  <div key={zone}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span>{zone}</span>
                      <span className="text-emerald-400">${profit.toFixed(2)}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-800">
                      <div
                        className="h-2.5 rounded-full bg-amber-500"
                        style={{ width: `${Math.round((profit / maxZoneProfit) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-2 text-sm font-semibold text-amber-400">{t.yearlyProfit}</h2>
              <p className="text-3xl font-bold text-emerald-400">${yearProfit.toFixed(2)}</p>
              <p className="mt-2 text-xs text-slate-400">
                {t.tasksDone}: {taskRate}% ({completedTasks}/{tasks.length})
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === "deals" && (
        <div className="space-y-6">
          <form
            onSubmit={createDeal}
            className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 md:grid-cols-5"
          >
            <input
              required
              placeholder={t.ownerName}
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              placeholder={t.location}
              value={dealLocation}
              onChange={(e) => setDealLocation(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              step="any"
              placeholder={t.amount}
              value={dealAmount}
              onChange={(e) => setDealAmount(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="date"
              required
              value={closedDate}
              onChange={(e) => setClosedDate(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-1 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950"
            >
              <Plus className="h-4 w-4" />
              {t.saveDeal}
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-slate-800 text-xs text-slate-400">
                <tr>
                  <th className="p-3">{t.ownerName}</th>
                  <th className="p-3">{t.zone}</th>
                  <th className="p-3">{t.closedDate}</th>
                  <th className="p-3">{t.amount}</th>
                  <th className="p-3">{t.myProfit}</th>
                </tr>
              </thead>
              <tbody>
                {deals.map((d) => {
                  const profit = Number(d.manager_profit ?? d.deal_amount * 0.0075);
                  return (
                    <tr key={d.id} className="border-b border-slate-800/60">
                      <td className="p-3 font-medium">{d.owner_name}</td>
                      <td className="p-3 text-slate-400">{d.location || "—"}</td>
                      <td className="p-3 text-slate-400">{d.closed_date}</td>
                      <td className="p-3">${Number(d.deal_amount).toLocaleString()}</td>
                      <td className="p-3 font-semibold text-emerald-400">
                        ${profit.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "properties" && (
        <div className="space-y-6">
          <form
            onSubmit={createProperty}
            className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 md:grid-cols-4"
          >
            <input
              required
              placeholder={t.title}
              value={propTitle}
              onChange={(e) => setPropTitle(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <select
              value={propCategory}
              onChange={(e) => setPropCategory(e.target.value as Property["category"])}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="apartment">{t.apartment}</option>
              <option value="land">{t.land}</option>
              <option value="shop">{t.shop}</option>
            </select>
            <select
              value={propType}
              onChange={(e) => setPropType(e.target.value as Property["listing_type"])}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="sale">{t.sale}</option>
              <option value="rent">{t.rent}</option>
            </select>
            <input
              placeholder={t.location}
              value={propLocation}
              onChange={(e) => setPropLocation(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Price ($)"
              value={propPrice}
              onChange={(e) => setPropPrice(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              placeholder={t.reference}
              value={propRef}
              onChange={(e) => setPropRef(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              placeholder={t.maps}
              value={propMaps}
              onChange={(e) => setPropMaps(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950"
            >
              {t.addProperty}
            </button>
          </form>

          <div className="grid gap-3 md:grid-cols-3">
            {properties.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{p.title}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-amber-400">
                    {t[p.category]} • {t[p.listing_type]}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{p.location}</p>
                <p className="text-sm font-bold text-emerald-400">
                  ${Number(p.price || 0).toLocaleString()}
                </p>
                {p.reference_code && (
                  <p className="text-xs text-slate-300">Ref: {p.reference_code}</p>
                )}
                {p.maps_url && (
                  <a
                    href={p.maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-sky-400 underline"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {t.openMap}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "team" && (
        <div className="space-y-4">
          <form onSubmit={createAgent} className="flex flex-wrap gap-3">
            <input
              required
              placeholder={t.agent}
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm"
            />
            <input
              placeholder={t.zone}
              value={agentZone}
              onChange={(e) => setAgentZone(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm"
            />
            <button className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950">
              {t.addAgent}
            </button>
          </form>
          <div className="grid gap-3 md:grid-cols-3">
            {agents.map((a) => (
              <div key={a.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="font-semibold">{a.name}</p>
                <p className="text-xs text-slate-400">{a.zone}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "tasks" && (
        <div className="space-y-4">
          <form onSubmit={createTask} className="flex flex-wrap gap-3">
            <input
              required
              placeholder={t.addTask}
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm"
            />
            <input
              type="date"
              value={taskDue}
              onChange={(e) => setTaskDue(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm"
            />
            <button className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950">
              {t.addTask}
            </button>
          </form>
          <div className="space-y-2">
            {tasks.map((x) => (
              <label
                key={x.id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3"
              >
                <input
                  type="checkbox"
                  checked={x.completed}
                  onChange={() => toggleTask(x)}
                  className="h-4 w-4 accent-amber-500"
                />
                <span className={x.completed ? "line-through text-slate-500" : ""}>
                  {x.title}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`mt-1 text-lg font-bold ${accent ? "text-emerald-400" : "text-white"}`}>
        {value}
      </p>
    </div>
  );
}
