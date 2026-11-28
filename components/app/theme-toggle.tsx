"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ThemeToggleProps {
  floating?: boolean;
}

function ThemeToggle({ floating = false }: ThemeToggleProps) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("md_theme");
    if (saved === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("md_theme", next ? "dark" : "light");
  }

  return (
    <Button
      type="button"
      size="icon"
      variant="secondary"
      onClick={toggleTheme}
      title={dark ? "Ativar modo claro" : "Ativar modo escuro"}
      aria-label="Alternar tema"
      className={
        floating
          ? "fixed right-5 top-5 z-50 rounded-full shadow-md"
          : "rounded-full"
      }
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}

export default ThemeToggle;
