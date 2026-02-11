"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Card } from "@/components/Card";

type Habit = {
  id: string;
  name: string;
  type: "boolean" | "number" | "scale";
  unit: string | null;
  min_value: number | null;
  max_value: number | null;
};

export default function AppPage() {
  const [email, setEmail] = useState("");
  const [habits, setHabits] = useState<Habit[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        window.location.href = "/";
        return;
      }
      setEmail(data.user.email ?? "");
      await loadHabits();
    };
    init();
  }, []);

  const loadHabits = async () => {
    const { data, error } = await supabase
      .from("habits")
      .select("id,name,type,unit,min_value,max_value")
      .order("created_at", { ascending: true });

    if (error) {
      alert(error.message);
      return;
    }
    setHabits((data ?? []) as Habit[]);
  };

  const createDefaults = async () => {
    const { data } = await supabase.auth.getUser();
    const uid = data.user?.id;
    if (!uid) return;

    const defaults = [
      { user_id: uid, name: "Water", type: "number", unit: "oz", min_value: 0, max_value: 300 },
      { user_id: uid, name: "Sleep", type: "number", unit: "hours", min_value: 0, max_value: 16 },
      { user_id: uid, name: "Mood", type: "scale", unit: "1-5", min_value: 1, max_value: 5 },
      { user_id: uid, name: "Movement", type: "boolean", unit: null, min_value: null, max_value: null },
    ];

    const { error } = await supabase.from("habits").insert(defaults);
    if (error) alert(error.message);
    else await loadHabits();
  };

  const saveToday = async () => {
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) return;

    const rows = habits.map((h) => {
      const raw = values[h.id];
      const val =
        h.type === "boolean" ? (raw === "true" ? 1 : 0) : raw === "" || raw == null ? null : Number(raw);

      return { user_id: uid, habit_id: h.id, entry_date: today, value: val };
    });

    const { error } = await supabase.from("entries").upsert(rows, {
      onConflict: "user_id,habit_id,entry_date",
    });

    if (error) alert(error.message);
    else alert("Saved ✅");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <main className="min-h-screen bg-pink-200 flex items-center justify-center">
        
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2>MicroHabit</h2>
          <div className = "flex items-center justify-START -ml-10" style={{ fontSize: 12, opacity: 0.7 }}>Logged in as {email}</div>
        </div>
        <button className = "flex justify-START -ml-10 w-full rounded-xl bg-black px-2 py-1 text-white font-medium hover:bg-zinc-800 transition" onClick={signOut}>Sign out</button>
      </div>

      <section style={{ marginTop: 16, border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
        <Card>
            <h3 className="text-lg font-semibold"> Today: {today} </h3>
            <p className="text-sm text-zinc-500">Log your daily habits :) </p>
        </Card>

        {habits.length === 0 ? (
          <>
            <p style={{ marginTop: 8 }}>No habits yet. Start with the default set:</p>
            <button onClick={createDefaults} style={{ padding: 12, width: "100%", marginTop: 10 }}>
              Create default habits
            </button>
          </>
        ) : (
          <>
            <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
              {habits.map((h) => (
                <div key={h.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div className = "front.medium"> {h.name} </div>
                    
                    {h.unit && <div className="text-xs text-zinc-500">{h.unit}</div> }
                  

                  {h.type === "boolean" ? (
                    <select
                      value={values[h.id] ?? "false"}
                      onChange={(e) => setValues((v) => ({ ...v, [h.id]: e.target.value }))}
                      style={{ padding: 10, flex: 1 }}
                    >
                      <option value="false">No</option>
                      <option value="true">Yes</option>
                    </select>
                  ) : (
                    <input
                      type="number"
                      min={h.min_value ?? undefined}
                      max={h.max_value ?? undefined}
                      value={values[h.id] ?? ""}
                      onChange={(e) => setValues((v) => ({ ...v, [h.id]: e.target.value }))}
                      style={{ padding: 10, flex: 1, fontSize: 10, alignItems:"right" }}
                      placeholder={h.type === "scale" ? "1-5" : "e.g. 80"}
                    />
                  )}
                </div>
              ))}
            </div>

            <button className = "mt-4 w-full rounded-xl bg-black px-4 py-3 text-white font-medium hover:bg-zinc-800 transition" onClick={saveToday} style={{ marginTop: 16, padding: 12, width: "100%" }}>
              Save today
            </button>
          </>
        )}
      </section>
    </main>
  );
}
