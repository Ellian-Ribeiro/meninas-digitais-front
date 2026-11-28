"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, Sparkles, ShieldCheck, Users, GraduationCap } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import ThemeToggle from "@/components/app/theme-toggle";

const DEMO_ACCOUNTS = [
  {
    label: "Coordenação",
    desc: "Profa. Rosangela",
    email: "coordenacao@meninasdigitais.utfpr.edu.br",
    senha: "123456",
    icon: ShieldCheck,
  },
  {
    label: "Integrante",
    desc: "Sabrina (UTFPR-CP)",
    email: "integrante@meninasdigitais.utfpr.edu.br",
    senha: "123456",
    icon: Users,
  },
  {
    label: "Usuária Externa",
    desc: "Ana Clara (Escola Pública)",
    email: "externa@escola.pr.gov.br",
    senha: "123456",
    icon: GraduationCap,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) router.replace("/feed");
      })
      .catch(() => {});
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível entrar.");
        return;
      }
      router.push("/feed");
    } catch {
      setError("Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoSenha: string) {
    setEmail(demoEmail);
    setSenha(demoSenha);
    setError("");
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <ThemeToggle floating />

      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex items-center gap-3">
          <img
            src="/meninas digitais.jpg"
            alt="Logo Meninas Digitais UTFPR-CP"
            className="size-16 rounded-2xl border-2 border-primary/30 object-cover shadow-md"
          />
          <div className="text-left">
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-0.5 text-xs font-semibold text-secondary-foreground">
              <Sparkles className="size-3" /> Projeto de Extensão UTFPR-CP
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Meninas Digitais Network
            </h1>
          </div>
        </div>
        <p className="max-w-lg text-sm text-muted-foreground">
          Comunidade aberta para integrantes do projeto e estudantes externas
          compartilharem experiências, participarem de oficinas e proporem
          ideias em Computação e STEM.
        </p>
      </div>

      <Card className="w-full max-w-md border border-border">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Entrar na rede</CardTitle>
          <CardDescription>
            Acesse com sua conta ou{" "}
            <Link
              href="/cadastro"
              className="font-semibold text-primary underline underline-offset-4 hover:opacity-80"
            >
              crie uma conta gratuita aqui
            </Link>
            .
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="flex flex-col gap-4">
            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}

            <Field>
              <FieldLabel htmlFor="login-email">E-mail</FieldLabel>
              <Input
                id="login-email"
                type="email"
                required
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="login-senha">Senha</FieldLabel>
              <Input
                id="login-senha"
                type="password"
                required
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </Field>

            <Button type="submit" size="lg" disabled={loading} className="mt-2 w-full">
              <LogIn className="size-4" />
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </CardContent>
        </form>

        <CardFooter className="flex-col items-stretch gap-2 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Contas de acesso padrão para teste (senha: 123456)
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email, acc.senha)}
                  className="flex flex-col items-start rounded-xl border border-border bg-muted/50 p-2.5 text-left transition hover:border-primary hover:bg-secondary/60"
                >
                  <span className="flex items-center gap-1 text-xs font-bold text-primary">
                    <Icon className="size-3.5" /> {acc.label}
                  </span>
                  <span className="mt-0.5 text-[11px] text-muted-foreground">
                    {acc.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </CardFooter>
      </Card>
    </main>
  );
}
