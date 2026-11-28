

-- criação do Banco de Dados Relacional (PostgreSQL 16+)



CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  papel VARCHAR(20) NOT NULL DEFAULT 'externo'
    CHECK (papel IN ('coordenacao', 'integrante', 'externo')),
  instituicao VARCHAR(160) NOT NULL DEFAULT 'Comunidade Externa',
  biografia TEXT NOT NULL DEFAULT '',
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS publicacoes (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria VARCHAR(60) NOT NULL DEFAULT 'Comunidade',
  conteudo TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS curtidas (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  publicacao_id INTEGER NOT NULL REFERENCES publicacoes(id) ON DELETE CASCADE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (usuario_id, publicacao_id)
);

CREATE TABLE IF NOT EXISTS comentarios (
  id SERIAL PRIMARY KEY,
  publicacao_id INTEGER NOT NULL REFERENCES publicacoes(id) ON DELETE CASCADE,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  conteudo TEXT NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS eventos (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(160) NOT NULL,
  categoria VARCHAR(60) NOT NULL DEFAULT 'Oficina',
  descricao TEXT NOT NULL,
  data_evento VARCHAR(80) NOT NULL,
  local VARCHAR(160) NOT NULL,
  vagas INTEGER NOT NULL DEFAULT 30 CHECK (vagas > 0),
  criado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inscricoes_eventos (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (usuario_id, evento_id)
);

CREATE TABLE IF NOT EXISTS ideias (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(160) NOT NULL,
  descricao TEXT NOT NULL,
  categoria VARCHAR(60) NOT NULL DEFAULT 'Oficina',
  status VARCHAR(30) NOT NULL DEFAULT 'Em Análise'
    CHECK (status IN ('Em Análise', 'Aprovada', 'Em Andamento')),
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS votos_ideias (
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  ideia_id INTEGER NOT NULL REFERENCES ideias(id) ON DELETE CASCADE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (usuario_id, ideia_id)
);

CREATE INDEX IF NOT EXISTS idx_publicacoes_criado_em ON publicacoes (criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_comentarios_publicacao ON comentarios (publicacao_id);
CREATE INDEX IF NOT EXISTS idx_eventos_criado_em ON eventos (criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_ideias_criado_em ON ideias (criado_em DESC);
