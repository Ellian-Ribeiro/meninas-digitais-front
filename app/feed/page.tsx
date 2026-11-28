"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Database,
  Heart,
  Lightbulb,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Send,
  Sparkles,
  ThumbsUp,
  Trash2,
  User as UserIcon,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel } from "@/components/ui/field";
import ThemeToggle from "@/components/app/theme-toggle";
import type {
  EventDTO,
  IdeaDTO,
  IdeaStatus,
  PostDTO,
  PublicUser,
  UserRole,
} from "@/lib/types";

type ActiveTab = "feed" | "eventos" | "ideias" | "comunidade" | "perfil";

const POST_CATEGORIES = [
  "Comunidade",
  "Tecnologia & STEM",
  "Dúvidas",
  "Oportunidades",
  "Technovation Girls",
];

const ROLE_LABELS: Record<UserRole, string> = {
  coordenacao: "Coordenação",
  integrante: "Integrante UTFPR-CP",
  externo: "Usuária Externa",
};

const ROLE_STYLES: Record<UserRole, string> = {
  coordenacao: "bg-primary text-primary-foreground",
  integrante: "bg-secondary text-secondary-foreground",
  externo: "bg-muted text-foreground border border-border",
};

const IDEA_STATUS_STYLES: Record<IdeaStatus, string> = {
  "Em Análise": "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  Aprovada: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  "Em Andamento": "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function FeedPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [dbMode, setDbMode] = useState<string>("postgresql");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<ActiveTab>("feed");
  const [feedback, setFeedback] = useState<string>("");

  // Data states
  const [posts, setPosts] = useState<PostDTO[]>([]);
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [ideas, setIdeas] = useState<IdeaDTO[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);

  // Feed filters & composer
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [searchTerm, setSearchTerm] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("Comunidade");
  const [newPostContent, setNewPostContent] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});

  // New event form (integrante/coordenacao)
  const [eventTitle, setEventTitle] = useState("");
  const [eventCategory, setEventCategory] = useState("Oficina");
  const [eventDate, setEventDate] = useState("");
  const [eventLocal, setEventLocal] = useState("");
  const [eventVagas, setEventVagas] = useState("30");
  const [eventDesc, setEventDesc] = useState("");
  const [showEventForm, setShowEventForm] = useState(false);

  // New idea form
  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaCategory, setIdeaCategory] = useState("Oficina");
  const [ideaDesc, setIdeaDesc] = useState("");

  // Community filter
  const [roleFilter, setRoleFilter] = useState<"todos" | UserRole>("todos");

  // Profile form
  const [profileNome, setProfileNome] = useState("");
  const [profileInst, setProfileInst] = useState("");
  const [profileBio, setProfileBio] = useState("");

  function notify(msg: string) {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 3500);
  }

  const loadAll = useCallback(async () => {
    const meRes = await fetch("/api/auth/me");
    if (!meRes.ok) {
      router.replace("/");
      return;
    }
    const meData = (await meRes.json()) as {
      user: PublicUser;
      database: string;
    };
    setUser(meData.user);
    setDbMode(meData.database);
    setProfileNome(meData.user.nome);
    setProfileInst(meData.user.instituicao);
    setProfileBio(meData.user.biografia);

    const [pRes, eRes, iRes, uRes] = await Promise.all([
      fetch("/api/posts"),
      fetch("/api/events"),
      fetch("/api/ideas"),
      fetch("/api/users"),
    ]);

    if (pRes.ok) {
      const d = (await pRes.json()) as { posts: PostDTO[] };
      setPosts(d.posts);
    }
    if (eRes.ok) {
      const d = (await eRes.json()) as { events: EventDTO[] };
      setEvents(d.events);
    }
    if (iRes.ok) {
      const d = (await iRes.json()) as { ideas: IdeaDTO[] };
      setIdeas(d.ideas);
    }
    if (uRes.ok) {
      const d = (await uRes.json()) as { users: PublicUser[] };
      setUsers(d.users);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
  }

  // ---- POST ACTIONS ----
  async function handleCreatePost(e: FormEvent) {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoria: newPostCategory,
        conteudo: newPostContent,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { post: PostDTO | null };
      if (data.post) setPosts((prev) => [data.post!, ...prev]);
      setNewPostContent("");
      notify("Publicação enviada para o feed!");
    }
  }

  async function handleToggleLike(postId: number) {
    const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
    if (res.ok) {
      const data = (await res.json()) as {
        curtiu: boolean;
        total_curtidas: number;
      };
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, curtiu: data.curtiu, total_curtidas: data.total_curtidas }
            : p
        )
      );
    }
  }

  async function handleAddComment(e: FormEvent, postId: number) {
    e.preventDefault();
    const texto = (commentDrafts[postId] ?? "").trim();
    if (!texto) return;
    const res = await fetch(`/api/posts/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conteudo: texto }),
    });
    if (res.ok) {
      const data = (await res.json()) as { comment: PostDTO["comentarios"][number] };
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comentarios: [...p.comentarios, data.comment] }
            : p
        )
      );
      setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
      setOpenComments((prev) => ({ ...prev, [postId]: true }));
    }
  }

  async function handleDeletePost(postId: number) {
    const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      notify("Publicação removida.");
    }
  }

  // ---- EVENT ACTIONS ----
  async function handleCreateEvent(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo: eventTitle,
        categoria: eventCategory,
        descricao: eventDesc,
        data_evento: eventDate,
        local: eventLocal,
        vagas: Number(eventVagas) || 30,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { event: EventDTO | null };
      if (data.event) setEvents((prev) => [data.event!, ...prev]);
      setEventTitle("");
      setEventDate("");
      setEventLocal("");
      setEventDesc("");
      setShowEventForm(false);
      notify("Evento publicado com sucesso!");
    }
  }

  async function handleToggleEventRegister(eventId: number) {
    const res = await fetch(`/api/events/${eventId}/register`, {
      method: "POST",
    });
    if (res.ok) {
      const data = (await res.json()) as {
        inscrito: boolean;
        total_inscritos: number;
      };
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? {
                ...ev,
                inscrito: data.inscrito,
                total_inscritos: data.total_inscritos,
              }
            : ev
        )
      );
      notify(
        data.inscrito
          ? "Inscrição confirmada no evento!"
          : "Inscrição cancelada."
      );
    }
  }

  // ---- IDEA ACTIONS ----
  async function handleCreateIdea(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo: ideaTitle,
        categoria: ideaCategory,
        descricao: ideaDesc,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { idea: IdeaDTO | null };
      if (data.idea) setIdeas((prev) => [data.idea!, ...prev]);
      setIdeaTitle("");
      setIdeaDesc("");
      notify("Ideia enviada para o Banco de Ideias!");
    }
  }

  async function handleVoteIdea(ideaId: number) {
    const res = await fetch(`/api/ideas/${ideaId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "vote" }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        votou: boolean;
        total_votos: number;
      };
      setIdeas((prev) =>
        prev.map((id) =>
          id.id === ideaId
            ? { ...id, votou: data.votou, total_votos: data.total_votos }
            : id
        )
      );
    }
  }

  async function handleChangeIdeaStatus(ideaId: number, status: IdeaStatus) {
    const res = await fetch(`/api/ideas/${ideaId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status", status }),
    });
    if (res.ok) {
      setIdeas((prev) =>
        prev.map((id) => (id.id === ideaId ? { ...id, status } : id))
      );
      notify(`Status da ideia atualizado para "${status}".`);
    }
  }

  // ---- PROFILE ACTION ----
  async function handleUpdateProfile(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: profileNome,
        instituicao: profileInst,
        biografia: profileBio,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { user: PublicUser };
      setUser(data.user);
      setUsers((prev) =>
        prev.map((u) => (u.id === data.user.id ? data.user : u))
      );
      notify("Perfil atualizado com sucesso!");
    }
  }

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Carregando Meninas Digitais Network...
        </p>
      </main>
    );
  }

  const filteredPosts = posts.filter((p) => {
    const matchCat =
      selectedCategory === "Todas" || p.categoria === selectedCategory;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.conteudo.toLowerCase().includes(q) ||
      p.autor_nome.toLowerCase().includes(q) ||
      p.categoria.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const filteredUsers = users.filter(
    (u) => roleFilter === "todos" || u.papel === roleFilter
  );

  const canManage = user.papel === "coordenacao" || user.papel === "integrante";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/meninas digitais.jpg"
              alt="Meninas Digitais"
              className="size-10 rounded-xl border border-primary/20 object-cover"
            />
            <div>
              <h1 className="text-base font-extrabold leading-tight sm:text-lg">
                Meninas Digitais Network
              </h1>
              <p className="text-[11px] text-muted-foreground">
                Projeto de Extensão UTFPR-CP • ODS 4, 5 e 10
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              title="Modo de persistência ativo"
              className="hidden items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground md:inline-flex"
            >
              <Database className="size-3" />
              {dbMode === "postgresql" ? "PostgreSQL" : "Local JSON"}
            </span>
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>

        {/* Mobile/Desktop Tab Bar */}
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {(
            [
              { id: "feed", label: "Feed", icon: Sparkles },
              { id: "eventos", label: "Eventos & Oficinas", icon: Calendar },
              { id: "ideias", label: "Banco de Ideias", icon: Lightbulb },
              { id: "comunidade", label: "Comunidade", icon: Users },
              { id: "perfil", label: "Meu Perfil", icon: UserIcon },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {feedback && (
        <div className="mx-auto mt-4 w-full max-w-6xl px-4">
          <div className="flex items-center gap-2 rounded-2xl border border-primary/30 bg-secondary px-4 py-2.5 text-sm font-medium text-secondary-foreground shadow-sm">
            <CheckCircle2 className="size-4 shrink-0" />
            {feedback}
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[270px_1fr]">
        {/* Left Sidebar */}
        <aside className="flex flex-col gap-4">
          <Card className="border border-border">
            <CardContent className="flex flex-col items-center pt-2 text-center">
              <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground shadow">
                {getInitials(user.nome)}
              </div>
              <h2 className="font-bold text-foreground">{user.nome}</h2>
              <span
                className={`mt-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${ROLE_STYLES[user.papel]}`}
              >
                {ROLE_LABELS[user.papel]}
              </span>
              <p className="mt-2 text-xs text-muted-foreground">
                {user.instituicao}
              </p>
              {user.biografia && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {user.biografia}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold">
                Sobre o Meninas Digitais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs leading-relaxed text-muted-foreground">
              <p>
                Projeto chancelado pela SBC na <strong>UTFPR-CP</strong> para
                incentivar meninas de escolas públicas em Ciência, Tecnologia,
                Engenharia e Matemática (STEM).
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                <div className="rounded-xl bg-muted p-2">
                  <div className="text-base font-bold text-primary">
                    {posts.length}
                  </div>
                  <div className="text-[10px]">Posts</div>
                </div>
                <div className="rounded-xl bg-muted p-2">
                  <div className="text-base font-bold text-primary">
                    {events.length}
                  </div>
                  <div className="text-[10px]">Eventos</div>
                </div>
                <div className="rounded-xl bg-muted p-2">
                  <div className="text-base font-bold text-primary">
                    {users.length}
                  </div>
                  <div className="text-[10px]">Membros</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>

        {/* Right Active View */}
        <section className="flex flex-col gap-5">
          {/* ================= ABA FEED ================= */}
          {tab === "feed" && (
            <>
              <Card className="border border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-bold">
                    Compartilhe com a comunidade
                  </CardTitle>
                  <CardDescription>
                    Tire dúvidas, divulgue oficinas ou conte sua experiência em
                    tecnologia.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreatePost} className="flex flex-col gap-3">
                    <Textarea
                      rows={3}
                      required
                      placeholder={`No que você está pensando, ${user.nome.split(" ")[0]}?`}
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        aria-label="Categoria da publicação"
                        value={newPostCategory}
                        onChange={(e) => setNewPostCategory(e.target.value)}
                        className="h-9 rounded-full border border-border bg-muted px-3 text-xs font-medium text-foreground outline-none focus:border-primary"
                      >
                        {POST_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <Button type="submit" size="sm">
                        <Send className="size-3.5" /> Publicar
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Search & Category Filter */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {["Todas", ...POST_CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        selectedCategory === cat
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-card text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar no feed..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Posts List */}
              {filteredPosts.length === 0 ? (
                <Card className="border border-border">
                  <CardContent className="py-10 text-center text-sm text-muted-foreground">
                    Nenhuma publicação encontrada com os filtros atuais.
                  </CardContent>
                </Card>
              ) : (
                filteredPosts.map((post) => {
                  const canDelete =
                    post.usuario_id === user.id || user.papel === "coordenacao";
                  const commentsVisible =
                    openComments[post.id] ?? post.comentarios.length > 0;
                  return (
                    <Card key={post.id} className="border border-border">
                      <CardContent className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
                              {getInitials(post.autor_nome)}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-foreground">
                                  {post.autor_nome}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${ROLE_STYLES[post.autor_papel]}`}
                                >
                                  {ROLE_LABELS[post.autor_papel]}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {post.autor_instituicao} •{" "}
                                {formatDate(post.criado_em)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                              {post.categoria}
                            </span>
                            {canDelete && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                title="Excluir publicação"
                                onClick={() => handleDeletePost(post.id)}
                                className="text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            )}
                          </div>
                        </div>

                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                          {post.conteudo}
                        </p>

                        <div className="flex items-center gap-3 border-t border-border pt-3">
                          <Button
                            type="button"
                            size="sm"
                            variant={post.curtiu ? "secondary" : "ghost"}
                            onClick={() => handleToggleLike(post.id)}
                          >
                            <Heart
                              className={`size-4 ${
                                post.curtiu ? "fill-primary text-primary" : ""
                              }`}
                            />
                            {post.total_curtidas} Curtida
                            {post.total_curtidas === 1 ? "" : "s"}
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              setOpenComments((prev) => ({
                                ...prev,
                                [post.id]: !commentsVisible,
                              }))
                            }
                          >
                            <MessageCircle className="size-4" />
                            {post.comentarios.length} Comentário
                            {post.comentarios.length === 1 ? "" : "s"}
                          </Button>
                        </div>

                        {commentsVisible && (
                          <div className="space-y-3 rounded-2xl bg-muted/50 p-3">
                            {post.comentarios.map((cm) => (
                              <div
                                key={cm.id}
                                className="rounded-xl bg-card p-2.5 text-xs shadow-xs"
                              >
                                <div className="mb-1 flex items-center justify-between gap-2">
                                  <span className="font-bold text-foreground">
                                    {cm.autor_nome}{" "}
                                    <span className="font-normal text-muted-foreground">
                                      ({ROLE_LABELS[cm.autor_papel]})
                                    </span>
                                  </span>
                                  <span className="text-[10px] text-muted-foreground">
                                    {formatDate(cm.criado_em)}
                                  </span>
                                </div>
                                <p className="text-foreground/90">{cm.conteudo}</p>
                              </div>
                            ))}

                            <form
                              onSubmit={(e) => handleAddComment(e, post.id)}
                              className="flex gap-2"
                            >
                              <Input
                                placeholder="Escreva um comentário..."
                                value={commentDrafts[post.id] ?? ""}
                                onChange={(e) =>
                                  setCommentDrafts((prev) => ({
                                    ...prev,
                                    [post.id]: e.target.value,
                                  }))
                                }
                              />
                              <Button type="submit" size="sm">
                                Enviar
                              </Button>
                            </form>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </>
          )}

          {/* ================= ABA EVENTOS ================= */}
          {tab === "eventos" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">
                    Eventos, Oficinas e Rodas de Conversa
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Inscreva-se gratuitamente nas próximas ações do Meninas
                    Digitais UTFPR-CP.
                  </p>
                </div>
                {canManage && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowEventForm((v) => !v)}
                  >
                    <Plus className="size-4" />
                    {showEventForm ? "Fechar formulário" : "Novo Evento"}
                  </Button>
                )}
              </div>

              {showEventForm && canManage && (
                <Card className="border border-primary/30">
                  <CardHeader>
                    <CardTitle className="text-base font-bold">
                      Cadastrar novo evento ou oficina
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleCreateEvent} className="grid gap-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field>
                          <FieldLabel>Título</FieldLabel>
                          <Input
                            required
                            placeholder="Ex.: Meninas no Lab — Web"
                            value={eventTitle}
                            onChange={(e) => setEventTitle(e.target.value)}
                          />
                        </Field>
                        <Field>
                          <FieldLabel>Categoria</FieldLabel>
                          <select
                            value={eventCategory}
                            onChange={(e) => setEventCategory(e.target.value)}
                            className="h-9 rounded-3xl border border-border bg-input/50 px-3 text-sm"
                          >
                            <option value="Oficina">Oficina</option>
                            <option value="Roda de Conversa">
                              Roda de Conversa
                            </option>
                            <option value="Minicurso">Minicurso</option>
                            <option value="Palestra">Palestra</option>
                            <option value="Mentoria">Mentoria</option>
                          </select>
                        </Field>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <Field>
                          <FieldLabel>Data e Horário</FieldLabel>
                          <Input
                            required
                            placeholder="Ex.: 14/12/2026 às 14:00"
                            value={eventDate}
                            onChange={(e) => setEventDate(e.target.value)}
                          />
                        </Field>
                        <Field>
                          <FieldLabel>Local</FieldLabel>
                          <Input
                            required
                            placeholder="Ex.: Lab 03 — UTFPR-CP"
                            value={eventLocal}
                            onChange={(e) => setEventLocal(e.target.value)}
                          />
                        </Field>
                        <Field>
                          <FieldLabel>Vagas</FieldLabel>
                          <Input
                            type="number"
                            min={1}
                            value={eventVagas}
                            onChange={(e) => setEventVagas(e.target.value)}
                          />
                        </Field>
                      </div>
                      <Field>
                        <FieldLabel>Descrição</FieldLabel>
                        <Textarea
                          required
                          rows={2}
                          placeholder="Descreva o público-alvo e conteúdo do encontro..."
                          value={eventDesc}
                          onChange={(e) => setEventDesc(e.target.value)}
                        />
                      </Field>
                      <Button type="submit" className="w-fit">
                        Publicar evento
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 gap-4">
                {events.map((ev) => (
                  <Card key={ev.id} className="border border-border">
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-secondary px-3 py-0.5 text-xs font-semibold text-secondary-foreground">
                          {ev.categoria}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {ev.total_inscritos} / {ev.vagas} inscritas
                        </span>
                      </div>
                      <CardTitle className="mt-1 text-lg font-bold">
                        {ev.titulo}
                      </CardTitle>
                      <CardDescription>
                        Organização: {ev.criador_nome}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm leading-relaxed text-foreground/90">
                        {ev.descricao}
                      </p>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="size-4 text-primary" />
                          {ev.data_evento}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-4 text-primary" />
                          {ev.local}
                        </span>
                      </div>
                      <div>
                        <Button
                          type="button"
                          size="sm"
                          variant={ev.inscrito ? "outline" : "default"}
                          onClick={() => handleToggleEventRegister(ev.id)}
                        >
                          {ev.inscrito
                            ? "Inscrita (Cancelar inscrição)"
                            : "Inscrever-se gratuitamente"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {/* ================= ABA BANCO DE IDEIAS ================= */}
          {tab === "ideias" && (
            <>
              <Card className="border border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-bold">
                    Propor nova ideia ao projeto Meninas Digitais
                  </CardTitle>
                  <CardDescription>
                    Tanto integrantes quanto estudantes externas podem sugerir
                    temas de oficinas, palestras ou projetos.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateIdea} className="grid gap-3">
                    <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
                      <Input
                        required
                        placeholder="Título da sua ideia..."
                        value={ideaTitle}
                        onChange={(e) => setIdeaTitle(e.target.value)}
                      />
                      <select
                        value={ideaCategory}
                        onChange={(e) => setIdeaCategory(e.target.value)}
                        className="h-9 rounded-3xl border border-border bg-input/50 px-3 text-sm"
                      >
                        <option value="Oficina">Oficina</option>
                        <option value="Palestra">Palestra</option>
                        <option value="Mentoria">Mentoria</option>
                        <option value="Aplicativo / ODS">
                          Aplicativo / ODS
                        </option>
                      </select>
                    </div>
                    <Textarea
                      required
                      rows={2}
                      placeholder="Explique como essa ideia pode ajudar meninas na tecnologia..."
                      value={ideaDesc}
                      onChange={(e) => setIdeaDesc(e.target.value)}
                    />
                    <Button type="submit" size="sm" className="w-fit">
                      <Lightbulb className="size-4" /> Enviar ideia
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-4">
                {ideas.map((idea) => (
                  <Card key={idea.id} className="border border-border">
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                              {idea.categoria}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${IDEA_STATUS_STYLES[idea.status]}`}
                            >
                              {idea.status}
                            </span>
                          </div>
                          <h3 className="mt-2 text-base font-bold text-foreground">
                            {idea.titulo}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Proposta por {idea.autor_nome} (
                            {ROLE_LABELS[idea.autor_papel]})
                          </p>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant={idea.votou ? "default" : "outline"}
                          onClick={() => handleVoteIdea(idea.id)}
                        >
                          <ThumbsUp className="size-3.5" />
                          {idea.total_votos} Apoio
                          {idea.total_votos === 1 ? "" : "s"}
                        </Button>
                      </div>

                      <p className="text-sm leading-relaxed text-foreground/90">
                        {idea.descricao}
                      </p>

                      {canManage && (
                        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs">
                          <span className="font-semibold text-muted-foreground">
                            Avaliação da equipe:
                          </span>
                          {(
                            ["Em Análise", "Aprovada", "Em Andamento"] as const
                          ).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleChangeIdeaStatus(idea.id, st)}
                              className={`rounded-full px-2.5 py-1 transition ${
                                idea.status === st
                                  ? "bg-primary text-primary-foreground font-semibold"
                                  : "bg-muted text-muted-foreground hover:bg-secondary"
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {/* ================= ABA COMUNIDADE ================= */}
          {tab === "comunidade" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">Membros da Rede</h2>
                  <p className="text-sm text-muted-foreground">
                    Conecte-se com professoras, mentoras da UTFPR-CP e
                    estudantes da comunidade externa.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "todos", label: "Todos" },
                      { id: "coordenacao", label: "Coordenação" },
                      { id: "integrante", label: "Integrantes" },
                      { id: "externo", label: "Externas" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setRoleFilter(f.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        roleFilter === f.id
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-card text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {filteredUsers.map((member) => (
                  <Card key={member.id} className="border border-border">
                    <CardContent className="flex items-start gap-3">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">
                        {getInitials(member.nome)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-bold text-foreground">
                          {member.nome}
                        </h3>
                        <span
                          className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${ROLE_STYLES[member.papel]}`}
                        >
                          {ROLE_LABELS[member.papel]}
                        </span>
                        <p className="mt-1.5 text-xs font-medium text-muted-foreground">
                          {member.instituicao}
                        </p>
                        {member.biografia && (
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {member.biografia}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {/* ================= ABA MEU PERFIL ================= */}
          {tab === "perfil" && (
            <Card className="border border-border">
              <CardHeader>
                <CardTitle className="text-lg font-bold">
                  Editar meu perfil
                </CardTitle>
                <CardDescription>
                  Mantenha suas informações atualizadas para facilitar a
                  integração na comunidade.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleUpdateProfile}
                  className="flex max-w-lg flex-col gap-4"
                >
                  <Field>
                    <FieldLabel>E-mail (não editável)</FieldLabel>
                    <Input value={user.email} disabled />
                  </Field>
                  <Field>
                    <FieldLabel>Nome completo</FieldLabel>
                    <Input
                      required
                      value={profileNome}
                      onChange={(e) => setProfileNome(e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Escola, curso ou instituição</FieldLabel>
                    <Input
                      value={profileInst}
                      onChange={(e) => setProfileInst(e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Biografia</FieldLabel>
                    <Textarea
                      rows={3}
                      value={profileBio}
                      onChange={(e) => setProfileBio(e.target.value)}
                    />
                  </Field>
                  <Button type="submit" className="w-fit">
                    Salvar alterações
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}
