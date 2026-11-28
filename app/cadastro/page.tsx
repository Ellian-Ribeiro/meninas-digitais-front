"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import ThemeToggle from "@/components/app/theme-toggle";

export default function CadastroPage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [papel, setPapel] = useState<"externo" | "integrante">("externo");
  const [instituicao, setInstituicao] = useState("");
  const [biografia, setBiografia] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome,
          email,
          senha,
          papel,
          instituicao,
          biografia,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível concluir o cadastro.");
        return;
      }
      router.push("/feed");
    } catch {
      setError("Erro de conexão ao realizar cadastro.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <ThemeToggle floating />

      <div className="mb-6 flex items-center gap-3">
        <img
          src="/meninas digitais.jpg"
          alt="Logo Meninas Digitais"
          className="size-12 rounded-2xl border border-primary/30 object-cover"
        />
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">
            Meninas Digitais Network
          </h1>
          <p className="text-xs text-muted-foreground">
            Cadastro aberto para comunidade externa e integrantes UTFPR-CP
          </p>
        </div>
      </div>

      <Card className="w-full max-w-lg border border-border">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Criar nova conta</CardTitle>
          <CardDescription>
            Escolha seu perfil para interagir no feed, participar de oficinas e
            sugerir ideias.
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
              <FieldLabel>Tipo de acesso</FieldLabel>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPapel("externo")}
                  className={`rounded-2xl border p-3 text-left text-sm transition ${
                    papel === "externo"
                      ? "border-primary bg-secondary font-semibold text-secondary-foreground"
                      : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  Usuária Externa
                  <span className="mt-0.5 block text-xs font-normal opacity-80">
                    Escola pública / Comunidade
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setPapel("integrante")}
                  className={`rounded-2xl border p-3 text-left text-sm transition ${
                    papel === "integrante"
                      ? "border-primary bg-secondary font-semibold text-secondary-foreground"
                      : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  Integrante UTFPR-CP
                  <span className="mt-0.5 block text-xs font-normal opacity-80">
                    Mentora / Aluna do Projeto
                  </span>
                </button>
              </div>
            </Field>

            <Field>
              <FieldLabel htmlFor="cad-nome">Nome completo</FieldLabel>
              <Input
                id="cad-nome"
                required
                placeholder="Ex.: Maria Eduarda Silva"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="cad-inst">Escola, curso ou instituição</FieldLabel>
              <Input
                id="cad-inst"
                placeholder={
                  papel === "externo"
                    ? "Ex.: Colégio Estadual Castro Alves"
                    : "Ex.: UTFPR-CP — Engenharia de Computação"
                }
                value={instituicao}
                onChange={(e) => setInstituicao(e.target.value)}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="cad-email">E-mail</FieldLabel>
                <Input
                  id="cad-email"
                  type="email"
                  required
                  placeholder="nome@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="cad-senha">Senha (mín. 6)</FieldLabel>
                <Input
                  id="cad-senha"
                  type="password"
                  required
                  minLength={6}
                  placeholder="******"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="cad-bio">Biografia / Interesses (opcional)</FieldLabel>
              <Textarea
                id="cad-bio"
                rows={2}
                placeholder="Conte um pouco sobre seus interesses em tecnologia e STEM..."
                value={biografia}
                onChange={(e) => setBiografia(e.target.value)}
              />
            </Field>

            <Button type="submit" size="lg" disabled={loading} className="mt-1 w-full">
              <UserPlus className="size-4" />
              {loading ? "Criando conta..." : "Criar conta e entrar"}
            </Button>
          </CardContent>
        </form>

        <CardFooter className="justify-center border-t border-border pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="size-4" /> Já tenho conta — voltar ao login
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
