import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import type {
  CommentDTO,
  EventDTO,
  IdeaDTO,
  IdeaStatus,
  PostDTO,
  PublicUser,
  UserRole,
} from "./types";

interface StoredUser extends PublicUser {
  senha_hash: string;
}

interface LocalStore {
  nextIds: {
    usuarios: number;
    publicacoes: number;
    comentarios: number;
    eventos: number;
    ideias: number;
  };
  usuarios: StoredUser[];
  publicacoes: Array<{
    id: number;
    usuario_id: number;
    categoria: string;
    conteudo: string;
    criado_em: string;
  }>;
  curtidas: Array<{ usuario_id: number; publicacao_id: number }>;
  comentarios: Array<{
    id: number;
    publicacao_id: number;
    usuario_id: number;
    conteudo: string;
    criado_em: string;
  }>;
  eventos: Array<{
    id: number;
    titulo: string;
    categoria: string;
    descricao: string;
    data_evento: string;
    local: string;
    vagas: number;
    criado_por: number | null;
    criado_em: string;
  }>;
  inscricoes_eventos: Array<{ usuario_id: number; evento_id: number }>;
  ideias: Array<{
    id: number;
    titulo: string;
    descricao: string;
    categoria: string;
    status: IdeaStatus;
    usuario_id: number;
    criado_em: string;
  }>;
  votos_ideias: Array<{ usuario_id: number; ideia_id: number }>;
}

const DEMO_PASSWORD_HASH = "md_utfpr_cp_2026_salt:cbc42123dd9e22713bd0f6441086d5ba69dadf83b59da4c19b73352969545fdeaaf3c5217f803652e1151a58c855939354ba82928e3ada2852c4a35afee70751";
const LOCAL_DB_PATH = path.join(process.cwd(), "database", "local-data.json");

const globalForPg = globalThis as unknown as { pgPool?: Pool };

export function isPostgresConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0
  );
}

function getPool(): Pool {
  if (!globalForPg.pgPool) {
    const url = process.env.DATABASE_URL!;
    globalForPg.pgPool = new Pool({
      connectionString: url,
      ssl:
        url.includes("localhost") || url.includes("127.0.0.1")
          ? false
          : { rejectUnauthorized: false },
    });
  }
  return globalForPg.pgPool;
}

function buildDefaultLocalStore(): LocalStore {
  const now = new Date().toISOString();
  return {
    nextIds: {
      usuarios: 5,
      publicacoes: 4,
      comentarios: 2,
      eventos: 4,
      ideias: 4,
    },
    usuarios: [
      {
        id: 1,
        nome: "Profa. Rosangela Marquesone",
        email: "coordenacao@meninasdigitais.utfpr.edu.br",
        senha_hash: DEMO_PASSWORD_HASH,
        papel: "coordenacao",
        instituicao: "UTFPR - Campus Cornélio Procópio",
        biografia:
          "Coordenadora do projeto de extensão Meninas Digitais UTFPR-CP, promovendo educação e igualdade de gênero em STEM.",
        criado_em: now,
      },
      {
        id: 2,
        nome: "Sabrina Cavalcante",
        email: "integrante@meninasdigitais.utfpr.edu.br",
        senha_hash: DEMO_PASSWORD_HASH,
        papel: "integrante",
        instituicao: "UTFPR-CP — Engenharia de Software",
        biografia:
          "Integrante de Conteúdo do Meninas Digitais UTFPR-CP e mentora nas oficinas do Meninas no Lab.",
        criado_em: now,
      },
      {
        id: 3,
        nome: "Ana Clara Oliveira",
        email: "externa@escola.pr.gov.br",
        senha_hash: DEMO_PASSWORD_HASH,
        papel: "externo",
        instituicao: "Colégio Estadual Monteiro Lobato (Ensino Médio)",
        biografia:
          "Estudante do 2º ano do Ensino Médio apaixonada por programação, robótica e aplicativos sociais.",
        criado_em: now,
      },
      {
        id: 4,
        nome: "Milena Teixeira",
        email: "milena@meninasdigitais.utfpr.edu.br",
        senha_hash: DEMO_PASSWORD_HASH,
        papel: "integrante",
        instituicao: "UTFPR-CP — Engenharia de Computação",
        biografia:
          "Gestão de Pessoas no projeto Meninas Digitais e entusiasta de desenvolvimento web e hardware.",
        criado_em: now,
      },
    ],
    publicacoes: [
      {
        id: 1,
        usuario_id: 1,
        categoria: "Comunidade",
        conteudo:
          "Sejam muito bem-vindas à Meninas Digitais Network! Este é o nosso espaço oficial para integrar estudantes de escolas públicas de Cornélio Procópio e região com as mentoras e professoras da UTFPR-CP. Compartilhem dúvidas, ideias e conquistas!",
        criado_em: "2026-11-25T13:00:00.000Z",
      },
      {
        id: 2,
        usuario_id: 2,
        categoria: "Technovation Girls",
        conteudo:
          "Estão abertas as conversas preparatórias para a nova edição do Technovation Girls! Quem tiver interesse em montar equipe para criar um aplicativo ligado aos ODS da ONU pode comentar aqui ou propor ideias na aba Banco de Ideias.",
        criado_em: "2026-11-26T15:30:00.000Z",
      },
      {
        id: 3,
        usuario_id: 3,
        categoria: "Dúvidas",
        conteudo:
          "Oi pessoal! Participei do Meninas no Lab usando o Thunkable e adorei. Quais materiais gratuitos vocês recomendam para eu começar a aprender lógica de programação e HTML/CSS pelo celular ou notebook?",
        criado_em: "2026-11-27T11:20:00.000Z",
      },
    ],
    curtidas: [
      { usuario_id: 2, publicacao_id: 1 },
      { usuario_id: 3, publicacao_id: 1 },
      { usuario_id: 1, publicacao_id: 2 },
    ],
    comentarios: [
      {
        id: 1,
        publicacao_id: 3,
        usuario_id: 4,
        conteudo:
          "Oi Ana Clara! Recomendamos o Curso em Vídeo (Guanabara) e os desafios do Code.org. Na próxima Roda de Conversa vamos compartilhar uma trilha completa para iniciantes!",
        criado_em: "2026-11-27T12:05:00.000Z",
      },
    ],
    eventos: [
      {
        id: 1,
        titulo: "Meninas no Lab: Criando seu Primeiro App com Thunkable",
        categoria: "Oficina",
        descricao:
          "Oficina prática e mentoria nos laboratórios da UTFPR-CP para estudantes do ensino fundamental e médio aprenderem prototipação e desenvolvimento de aplicativos sem precisar de experiência prévia.",
        data_evento: "05/12/2026 às 09:00",
        local: "Laboratório de Informática — UTFPR-CP",
        vagas: 30,
        criado_por: 1,
        criado_em: "2026-11-24T10:00:00.000Z",
      },
      {
        id: 2,
        titulo: "Roda de Conversa: Vivência Universitária em Computação e STEM",
        categoria: "Roda de Conversa",
        descricao:
          "Bate-papo aberto entre graduandas da UTFPR-CP e estudantes de escolas públicas sobre cursos de tecnologia, bolsas de estudo, rotina acadêmica e mercado de trabalho.",
        data_evento: "12/12/2026 às 14:30",
        local: "Auditório Bloco P — UTFPR-CP / Transmissão Online",
        vagas: 50,
        criado_por: 2,
        criado_em: "2026-11-25T10:00:00.000Z",
      },
      {
        id: 3,
        titulo: "Minicurso: Sustentabilidade, ODS da ONU e Tecnologia",
        categoria: "Minicurso",
        descricao:
          "Como meninas e mulheres podem aplicar computação e engenharia para resolver desafios reais de sustentabilidade (ODS 4, 5 e 10) na comunidade.",
        data_evento: "19/12/2026 às 09:30",
        local: "Sala K-002 — UTFPR-CP",
        vagas: 25,
        criado_por: 1,
        criado_em: "2026-11-26T10:00:00.000Z",
      },
    ],
    inscricoes_eventos: [{ usuario_id: 3, evento_id: 1 }],
    ideias: [
      {
        id: 1,
        titulo: "Oficina de Introdução à Robótica com Arduino",
        descricao:
          "Montar pequenos circuitos com sensores e LEDs para mostrar na prática como funciona a Engenharia de Computação para alunas do Ensino Médio.",
        categoria: "Oficina",
        status: "Aprovada",
        usuario_id: 3,
        criado_em: "2026-11-25T14:00:00.000Z",
      },
      {
        id: 2,
        titulo: "Clube de Estudos Preparatório para o Technovation Girls",
        descricao:
          "Encontros quinzenais híbridos de mentoria em lógica, pitch e plano de negócios para preparar as equipes de Cornélio Procópio.",
        categoria: "Mentoria",
        status: "Em Andamento",
        usuario_id: 2,
        criado_em: "2026-11-26T09:00:00.000Z",
      },
      {
        id: 3,
        titulo: "Guia de Carreiras em Dados e Inteligência Artificial",
        descricao:
          "Série de palestras curtas com ex-alunas da UTFPR-CP que hoje atuam em Ciência de Dados, Segurança da Informação e Engenharia de Software.",
        categoria: "Palestra",
        status: "Em Análise",
        usuario_id: 4,
        criado_em: "2026-11-27T08:30:00.000Z",
      },
    ],
    votos_ideias: [
      { usuario_id: 1, ideia_id: 1 },
      { usuario_id: 2, ideia_id: 1 },
    ],
  };
}

function readLocalStore(): LocalStore {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initial = buildDefaultLocalStore();
    fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  const raw = fs.readFileSync(LOCAL_DB_PATH, "utf-8");
  return JSON.parse(raw) as LocalStore;
}

function writeLocalStore(store: LocalStore): void {
  fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(store, null, 2), "utf-8");
}

function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    papel: user.papel,
    instituicao: user.instituicao,
    biografia: user.biografia,
    criado_em: user.criado_em,
  };
}

// ========================= USUÁRIOS =========================

export async function findUserByEmailWithHash(
  email: string
): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  if (isPostgresConfigured()) {
    const res = await getPool().query<StoredUser>(
      `SELECT id, nome, email, senha_hash, papel, instituicao, biografia, criado_em::text
       FROM usuarios WHERE LOWER(email) = $1 LIMIT 1`,
      [normalized]
    );
    return res.rows[0] ?? null;
  }
  const store = readLocalStore();
  return store.usuarios.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findUserById(id: number): Promise<PublicUser | null> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<PublicUser>(
      `SELECT id, nome, email, papel, instituicao, biografia, criado_em::text
       FROM usuarios WHERE id = $1 LIMIT 1`,
      [id]
    );
    return res.rows[0] ?? null;
  }
  const store = readLocalStore();
  const found = store.usuarios.find((u) => u.id === id);
  return found ? toPublicUser(found) : null;
}

export async function createUser(input: {
  nome: string;
  email: string;
  senha_hash: string;
  papel: UserRole;
  instituicao: string;
  biografia: string;
}): Promise<PublicUser> {
  const email = input.email.trim().toLowerCase();
  if (isPostgresConfigured()) {
    const res = await getPool().query<PublicUser>(
      `INSERT INTO usuarios (nome, email, senha_hash, papel, instituicao, biografia)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, nome, email, papel, instituicao, biografia, criado_em::text`,
      [
        input.nome.trim(),
        email,
        input.senha_hash,
        input.papel,
        input.instituicao.trim() || "Comunidade Externa",
        input.biografia.trim(),
      ]
    );
    return res.rows[0];
  }
  const store = readLocalStore();
  const newUser: StoredUser = {
    id: store.nextIds.usuarios++,
    nome: input.nome.trim(),
    email,
    senha_hash: input.senha_hash,
    papel: input.papel,
    instituicao: input.instituicao.trim() || "Comunidade Externa",
    biografia: input.biografia.trim(),
    criado_em: new Date().toISOString(),
  };
  store.usuarios.push(newUser);
  writeLocalStore(store);
  return toPublicUser(newUser);
}

export async function updateUserProfile(
  id: number,
  input: { nome: string; instituicao: string; biografia: string }
): Promise<PublicUser | null> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<PublicUser>(
      `UPDATE usuarios
       SET nome = $2, instituicao = $3, biografia = $4
       WHERE id = $1
       RETURNING id, nome, email, papel, instituicao, biografia, criado_em::text`,
      [id, input.nome.trim(), input.instituicao.trim(), input.biografia.trim()]
    );
    return res.rows[0] ?? null;
  }
  const store = readLocalStore();
  const target = store.usuarios.find((u) => u.id === id);
  if (!target) return null;
  target.nome = input.nome.trim();
  target.instituicao = input.instituicao.trim();
  target.biografia = input.biografia.trim();
  writeLocalStore(store);
  return toPublicUser(target);
}

export async function listUsers(): Promise<PublicUser[]> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<PublicUser>(
      `SELECT id, nome, email, papel, instituicao, biografia, criado_em::text
       FROM usuarios ORDER BY criado_em ASC`
    );
    return res.rows;
  }
  const store = readLocalStore();
  return store.usuarios.map(toPublicUser);
}

// ========================= PUBLICAÇÕES =========================

export async function listPosts(currentUserId: number): Promise<PostDTO[]> {
  if (isPostgresConfigured()) {
    const pool = getPool();
    const postsRes = await pool.query<{
      id: number;
      usuario_id: number;
      autor_nome: string;
      autor_papel: UserRole;
      autor_instituicao: string;
      categoria: string;
      conteudo: string;
      criado_em: string;
      total_curtidas: string;
      curtiu: boolean;
    }>(
      `SELECT
        p.id,
        p.usuario_id,
        u.nome AS autor_nome,
        u.papel AS autor_papel,
        u.instituicao AS autor_instituicao,
        p.categoria,
        p.conteudo,
        p.criado_em::text,
        COUNT(DISTINCT c.usuario_id)::text AS total_curtidas,
        EXISTS (
          SELECT 1 FROM curtidas cu
          WHERE cu.publicacao_id = p.id AND cu.usuario_id = $1
        ) AS curtiu
       FROM publicacoes p
       JOIN usuarios u ON u.id = p.usuario_id
       LEFT JOIN curtidas c ON c.publicacao_id = p.id
       GROUP BY p.id, u.nome, u.papel, u.instituicao
       ORDER BY p.criado_em DESC`,
      [currentUserId]
    );

    const commentsRes = await pool.query<CommentDTO>(
      `SELECT
        cm.id,
        cm.publicacao_id,
        cm.usuario_id,
        u.nome AS autor_nome,
        u.papel AS autor_papel,
        cm.conteudo,
        cm.criado_em::text
       FROM comentarios cm
       JOIN usuarios u ON u.id = cm.usuario_id
       ORDER BY cm.criado_em ASC`
    );

    const commentsByPost = new Map<number, CommentDTO[]>();
    for (const cm of commentsRes.rows) {
      const list = commentsByPost.get(cm.publicacao_id) ?? [];
      list.push(cm);
      commentsByPost.set(cm.publicacao_id, list);
    }

    return postsRes.rows.map((row) => ({
      id: row.id,
      usuario_id: row.usuario_id,
      autor_nome: row.autor_nome,
      autor_papel: row.autor_papel,
      autor_instituicao: row.autor_instituicao,
      categoria: row.categoria,
      conteudo: row.conteudo,
      criado_em: row.criado_em,
      total_curtidas: Number(row.total_curtidas),
      curtiu: row.curtiu,
      comentarios: commentsByPost.get(row.id) ?? [],
    }));
  }

  const store = readLocalStore();
  const userMap = new Map(store.usuarios.map((u) => [u.id, u]));

  return [...store.publicacoes]
    .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
    .map((p) => {
      const autor = userMap.get(p.usuario_id);
      const likes = store.curtidas.filter((c) => c.publicacao_id === p.id);
      const comments = store.comentarios
        .filter((cm) => cm.publicacao_id === p.id)
        .sort((a, b) => a.criado_em.localeCompare(b.criado_em))
        .map((cm) => {
          const cmAutor = userMap.get(cm.usuario_id);
          return {
            id: cm.id,
            publicacao_id: cm.publicacao_id,
            usuario_id: cm.usuario_id,
            autor_nome: cmAutor?.nome ?? "Usuário",
            autor_papel: cmAutor?.papel ?? "externo",
            conteudo: cm.conteudo,
            criado_em: cm.criado_em,
          };
        });

      return {
        id: p.id,
        usuario_id: p.usuario_id,
        autor_nome: autor?.nome ?? "Usuário",
        autor_papel: autor?.papel ?? "externo",
        autor_instituicao: autor?.instituicao ?? "",
        categoria: p.categoria,
        conteudo: p.conteudo,
        criado_em: p.criado_em,
        total_curtidas: likes.length,
        curtiu: likes.some((l) => l.usuario_id === currentUserId),
        comentarios: comments,
      };
    });
}

export async function createPost(
  usuarioId: number,
  categoria: string,
  conteudo: string
): Promise<number> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<{ id: number }>(
      `INSERT INTO publicacoes (usuario_id, categoria, conteudo)
       VALUES ($1, $2, $3) RETURNING id`,
      [usuarioId, categoria.trim() || "Comunidade", conteudo.trim()]
    );
    return res.rows[0].id;
  }
  const store = readLocalStore();
  const id = store.nextIds.publicacoes++;
  store.publicacoes.push({
    id,
    usuario_id: usuarioId,
    categoria: categoria.trim() || "Comunidade",
    conteudo: conteudo.trim(),
    criado_em: new Date().toISOString(),
  });
  writeLocalStore(store);
  return id;
}

export async function deletePost(
  postId: number,
  requester: PublicUser
): Promise<boolean> {
  if (isPostgresConfigured()) {
    const pool = getPool();
    const res =
      requester.papel === "coordenacao"
        ? await pool.query(`DELETE FROM publicacoes WHERE id = $1`, [postId])
        : await pool.query(
            `DELETE FROM publicacoes WHERE id = $1 AND usuario_id = $2`,
            [postId, requester.id]
          );
    return (res.rowCount ?? 0) > 0;
  }
  const store = readLocalStore();
  const index = store.publicacoes.findIndex(
    (p) =>
      p.id === postId &&
      (requester.papel === "coordenacao" || p.usuario_id === requester.id)
  );
  if (index === -1) return false;
  store.publicacoes.splice(index, 1);
  store.curtidas = store.curtidas.filter((c) => c.publicacao_id !== postId);
  store.comentarios = store.comentarios.filter((c) => c.publicacao_id !== postId);
  writeLocalStore(store);
  return true;
}

export async function togglePostLike(
  postId: number,
  userId: number
): Promise<{ curtiu: boolean; total_curtidas: number }> {
  if (isPostgresConfigured()) {
    const pool = getPool();
    const existing = await pool.query(
      `SELECT 1 FROM curtidas WHERE usuario_id = $1 AND publicacao_id = $2`,
      [userId, postId]
    );
    let curtiu = false;
    if ((existing.rowCount ?? 0) > 0) {
      await pool.query(
        `DELETE FROM curtidas WHERE usuario_id = $1 AND publicacao_id = $2`,
        [userId, postId]
      );
    } else {
      await pool.query(
        `INSERT INTO curtidas (usuario_id, publicacao_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [userId, postId]
      );
      curtiu = true;
    }
    const countRes = await pool.query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM curtidas WHERE publicacao_id = $1`,
      [postId]
    );
    return { curtiu, total_curtidas: Number(countRes.rows[0].total) };
  }
  const store = readLocalStore();
  const idx = store.curtidas.findIndex(
    (c) => c.publicacao_id === postId && c.usuario_id === userId
  );
  let curtiu = false;
  if (idx >= 0) {
    store.curtidas.splice(idx, 1);
  } else {
    store.curtidas.push({ usuario_id: userId, publicacao_id: postId });
    curtiu = true;
  }
  writeLocalStore(store);
  const total = store.curtidas.filter((c) => c.publicacao_id === postId).length;
  return { curtiu, total_curtidas: total };
}

export async function addComment(
  postId: number,
  userId: number,
  conteudo: string
): Promise<CommentDTO> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<CommentDTO>(
      `WITH inserted AS (
         INSERT INTO comentarios (publicacao_id, usuario_id, conteudo)
         VALUES ($1, $2, $3)
         RETURNING id, publicacao_id, usuario_id, conteudo, criado_em::text
       )
       SELECT i.*, u.nome AS autor_nome, u.papel AS autor_papel
       FROM inserted i JOIN usuarios u ON u.id = i.usuario_id`,
      [postId, userId, conteudo.trim()]
    );
    return res.rows[0];
  }
  const store = readLocalStore();
  const user = store.usuarios.find((u) => u.id === userId);
  const item = {
    id: store.nextIds.comentarios++,
    publicacao_id: postId,
    usuario_id: userId,
    conteudo: conteudo.trim(),
    criado_em: new Date().toISOString(),
  };
  store.comentarios.push(item);
  writeLocalStore(store);
  return {
    ...item,
    autor_nome: user?.nome ?? "Usuário",
    autor_papel: user?.papel ?? "externo",
  };
}

// ========================= EVENTOS & OFICINAS =========================

export async function listEvents(currentUserId: number): Promise<EventDTO[]> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<{
      id: number;
      titulo: string;
      categoria: string;
      descricao: string;
      data_evento: string;
      local: string;
      vagas: number;
      criado_por: number | null;
      criador_nome: string | null;
      criado_em: string;
      total_inscritos: string;
      inscrito: boolean;
    }>(
      `SELECT
        e.id, e.titulo, e.categoria, e.descricao, e.data_evento, e.local, e.vagas,
        e.criado_por,
        u.nome AS criador_nome,
        e.criado_em::text,
        COUNT(DISTINCT i.usuario_id)::text AS total_inscritos,
        EXISTS (
          SELECT 1 FROM inscricoes_eventos ie
          WHERE ie.evento_id = e.id AND ie.usuario_id = $1
        ) AS inscrito
       FROM eventos e
       LEFT JOIN usuarios u ON u.id = e.criado_por
       LEFT JOIN inscricoes_eventos i ON i.evento_id = e.id
       GROUP BY e.id, u.nome
       ORDER BY e.criado_em DESC`,
      [currentUserId]
    );
    return res.rows.map((r) => ({
      id: r.id,
      titulo: r.titulo,
      categoria: r.categoria,
      descricao: r.descricao,
      data_evento: r.data_evento,
      local: r.local,
      vagas: r.vagas,
      criado_por: r.criado_por,
      criador_nome: r.criador_nome ?? "Equipe Meninas Digitais",
      criado_em: r.criado_em,
      total_inscritos: Number(r.total_inscritos),
      inscrito: r.inscrito,
    }));
  }

  const store = readLocalStore();
  const userMap = new Map(store.usuarios.map((u) => [u.id, u]));
  return [...store.eventos]
    .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
    .map((e) => {
      const inscricoes = store.inscricoes_eventos.filter(
        (i) => i.evento_id === e.id
      );
      return {
        ...e,
        criador_nome:
          (e.criado_por ? userMap.get(e.criado_por)?.nome : null) ??
          "Equipe Meninas Digitais",
        total_inscritos: inscricoes.length,
        inscrito: inscricoes.some((i) => i.usuario_id === currentUserId),
      };
    });
}

export async function createEvent(input: {
  titulo: string;
  categoria: string;
  descricao: string;
  data_evento: string;
  local: string;
  vagas: number;
  criado_por: number;
}): Promise<number> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<{ id: number }>(
      `INSERT INTO eventos (titulo, categoria, descricao, data_evento, local, vagas, criado_por)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [
        input.titulo.trim(),
        input.categoria.trim() || "Oficina",
        input.descricao.trim(),
        input.data_evento.trim(),
        input.local.trim(),
        Math.max(1, Number(input.vagas) || 30),
        input.criado_por,
      ]
    );
    return res.rows[0].id;
  }
  const store = readLocalStore();
  const id = store.nextIds.eventos++;
  store.eventos.push({
    id,
    titulo: input.titulo.trim(),
    categoria: input.categoria.trim() || "Oficina",
    descricao: input.descricao.trim(),
    data_evento: input.data_evento.trim(),
    local: input.local.trim(),
    vagas: Math.max(1, Number(input.vagas) || 30),
    criado_por: input.criado_por,
    criado_em: new Date().toISOString(),
  });
  writeLocalStore(store);
  return id;
}

export async function toggleEventRegistration(
  eventId: number,
  userId: number
): Promise<{ inscrito: boolean; total_inscritos: number }> {
  if (isPostgresConfigured()) {
    const pool = getPool();
    const existing = await pool.query(
      `SELECT 1 FROM inscricoes_eventos WHERE evento_id = $1 AND usuario_id = $2`,
      [eventId, userId]
    );
    let inscrito = false;
    if ((existing.rowCount ?? 0) > 0) {
      await pool.query(
        `DELETE FROM inscricoes_eventos WHERE evento_id = $1 AND usuario_id = $2`,
        [eventId, userId]
      );
    } else {
      await pool.query(
        `INSERT INTO inscricoes_eventos (evento_id, usuario_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [eventId, userId]
      );
      inscrito = true;
    }
    const countRes = await pool.query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM inscricoes_eventos WHERE evento_id = $1`,
      [eventId]
    );
    return { inscrito, total_inscritos: Number(countRes.rows[0].total) };
  }
  const store = readLocalStore();
  const idx = store.inscricoes_eventos.findIndex(
    (i) => i.evento_id === eventId && i.usuario_id === userId
  );
  let inscrito = false;
  if (idx >= 0) {
    store.inscricoes_eventos.splice(idx, 1);
  } else {
    store.inscricoes_eventos.push({ usuario_id: userId, evento_id: eventId });
    inscrito = true;
  }
  writeLocalStore(store);
  const total = store.inscricoes_eventos.filter(
    (i) => i.evento_id === eventId
  ).length;
  return { inscrito, total_inscritos: total };
}

// ========================= BANCO DE IDEIAS =========================

export async function listIdeas(currentUserId: number): Promise<IdeaDTO[]> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<{
      id: number;
      titulo: string;
      descricao: string;
      categoria: string;
      status: IdeaStatus;
      usuario_id: number;
      autor_nome: string;
      autor_papel: UserRole;
      criado_em: string;
      total_votos: string;
      votou: boolean;
    }>(
      `SELECT
        i.id, i.titulo, i.descricao, i.categoria, i.status, i.usuario_id,
        u.nome AS autor_nome,
        u.papel AS autor_papel,
        i.criado_em::text,
        COUNT(DISTINCT v.usuario_id)::text AS total_votos,
        EXISTS (
          SELECT 1 FROM votos_ideias vi
          WHERE vi.ideia_id = i.id AND vi.usuario_id = $1
        ) AS votou
       FROM ideias i
       JOIN usuarios u ON u.id = i.usuario_id
       LEFT JOIN votos_ideias v ON v.ideia_id = i.id
       GROUP BY i.id, u.nome, u.papel
       ORDER BY i.criado_em DESC`,
      [currentUserId]
    );
    return res.rows.map((r) => ({
      ...r,
      total_votos: Number(r.total_votos),
    }));
  }

  const store = readLocalStore();
  const userMap = new Map(store.usuarios.map((u) => [u.id, u]));
  return [...store.ideias]
    .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
    .map((idea) => {
      const autor = userMap.get(idea.usuario_id);
      const votes = store.votos_ideias.filter((v) => v.ideia_id === idea.id);
      return {
        ...idea,
        autor_nome: autor?.nome ?? "Usuário",
        autor_papel: autor?.papel ?? "externo",
        total_votos: votes.length,
        votou: votes.some((v) => v.usuario_id === currentUserId),
      };
    });
}

export async function createIdea(input: {
  titulo: string;
  descricao: string;
  categoria: string;
  usuario_id: number;
}): Promise<number> {
  if (isPostgresConfigured()) {
    const res = await getPool().query<{ id: number }>(
      `INSERT INTO ideias (titulo, descricao, categoria, status, usuario_id)
       VALUES ($1, $2, $3, 'Em Análise', $4) RETURNING id`,
      [
        input.titulo.trim(),
        input.descricao.trim(),
        input.categoria.trim() || "Oficina",
        input.usuario_id,
      ]
    );
    return res.rows[0].id;
  }
  const store = readLocalStore();
  const id = store.nextIds.ideias++;
  store.ideias.push({
    id,
    titulo: input.titulo.trim(),
    descricao: input.descricao.trim(),
    categoria: input.categoria.trim() || "Oficina",
    status: "Em Análise",
    usuario_id: input.usuario_id,
    criado_em: new Date().toISOString(),
  });
  writeLocalStore(store);
  return id;
}

export async function toggleIdeaVote(
  ideaId: number,
  userId: number
): Promise<{ votou: boolean; total_votos: number }> {
  if (isPostgresConfigured()) {
    const pool = getPool();
    const existing = await pool.query(
      `SELECT 1 FROM votos_ideias WHERE ideia_id = $1 AND usuario_id = $2`,
      [ideaId, userId]
    );
    let votou = false;
    if ((existing.rowCount ?? 0) > 0) {
      await pool.query(
        `DELETE FROM votos_ideias WHERE ideia_id = $1 AND usuario_id = $2`,
        [ideaId, userId]
      );
    } else {
      await pool.query(
        `INSERT INTO votos_ideias (ideia_id, usuario_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [ideaId, userId]
      );
      votou = true;
    }
    const countRes = await pool.query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM votos_ideias WHERE ideia_id = $1`,
      [ideaId]
    );
    return { votou, total_votos: Number(countRes.rows[0].total) };
  }
  const store = readLocalStore();
  const idx = store.votos_ideias.findIndex(
    (v) => v.ideia_id === ideaId && v.usuario_id === userId
  );
  let votou = false;
  if (idx >= 0) {
    store.votos_ideias.splice(idx, 1);
  } else {
    store.votos_ideias.push({ usuario_id: userId, ideia_id: ideaId });
    votou = true;
  }
  writeLocalStore(store);
  const total = store.votos_ideias.filter((v) => v.ideia_id === ideaId).length;
  return { votou, total_votos: total };
}

export async function updateIdeaStatus(
  ideaId: number,
  status: IdeaStatus
): Promise<boolean> {
  if (isPostgresConfigured()) {
    const res = await getPool().query(
      `UPDATE ideias SET status = $2 WHERE id = $1`,
      [ideaId, status]
    );
    return (res.rowCount ?? 0) > 0;
  }
  const store = readLocalStore();
  const idea = store.ideias.find((i) => i.id === ideaId);
  if (!idea) return false;
  idea.status = status;
  writeLocalStore(store);
  return true;
}
