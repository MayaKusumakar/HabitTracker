"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function Callback() {
  useEffect(() => {
    const run = async () => {
      // exchanges ?code=... for a session (PKCE flow)
      const { error } = await supabase.auth.exchangeCodeForSession(window.location.href);

      // send user somewhere after login
      window.location.replace(error ? "/" : "/");
      // later you can change "/" to "/app" once you create src/app/app/page.tsx
    };

    run();
  }, []);

  return <div style={{ padding: 24 }}>Signing you in…</div>;
}
