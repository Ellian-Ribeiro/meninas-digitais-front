

-- Dados iniciais de demonstração (senha padrão de todas as contas: 123456)


INSERT INTO usuarios (nome, email, senha_hash, papel, instituicao, biografia)
VALUES
  (
    'Profa. Rosangela Marquesone',
    'coordenacao@meninasdigitais.utfpr.edu.br',
    'md_utfpr_cp_2026_salt:cbc42123dd9e22713bd0f6441086d5ba69dadf83b59da4c19b73352969545fdeaaf3c5217f803652e1151a58c855939354ba82928e3ada2852c4a35afee70751',
    'coordenacao',
    'UTFPR - Campus Cornélio Procópio',
    'Coordenadora do projeto de extensão Meninas Digitais UTFPR-CP, promovendo educação e igualdade de gênero em STEM.'
  ),
  (
    'Sabrina Cavalcante',
    'integrante@meninasdigitais.utfpr.edu.br',
    'md_utfpr_cp_2026_salt:cbc42123dd9e22713bd0f6441086d5ba69dadf83b59da4c19b73352969545fdeaaf3c5217f803652e1151a58c855939354ba82928e3ada2852c4a35afee70751',
    'integrante',
    'UTFPR-CP — Engenharia de Software',
    'Integrante de Conteúdo do Meninas Digitais UTFPR-CP e mentora nas oficinas do Meninas no Lab.'
  ),
  (
    'Ana Clara Oliveira',
    'externa@escola.pr.gov.br',
    'md_utfpr_cp_2026_salt:cbc42123dd9e22713bd0f6441086d5ba69dadf83b59da4c19b73352969545fdeaaf3c5217f803652e1151a58c855939354ba82928e3ada2852c4a35afee70751',
    'externo',
    'Colégio Estadual Monteiro Lobato (Ensino Médio)',
    'Estudante do 2º ano do Ensino Médio apaixonada por programação, robótica e aplicativos sociais.'
  ),
  (
    'Milena Teixeira',
    'milena@meninasdigitais.utfpr.edu.br',
    'md_utfpr_cp_2026_salt:cbc42123dd9e22713bd0f6441086d5ba69dadf83b59da4c19b73352969545fdeaaf3c5217f803652e1151a58c855939354ba82928e3ada2852c4a35afee70751',
    'integrante',
    'UTFPR-CP — Engenharia de Computação',
    'Gestão de Pessoas no projeto Meninas Digitais e entusiasta de desenvolvimento web e hardware.'
  )
ON CONFLICT (email) DO NOTHING;

INSERT INTO publicacoes (usuario_id, categoria, conteudo)
SELECT u.id, 'Comunidade', 'Sejam muito bem-vindas à Meninas Digitais Network! Este é o nosso espaço oficial para integrar estudantes de escolas públicas de Cornélio Procópio e região com as mentoras e professoras da UTFPR-CP. Compartilhem dúvidas, ideias e conquistas!'
FROM usuarios u WHERE u.email = 'coordenacao@meninasdigitais.utfpr.edu.br'
AND NOT EXISTS (SELECT 1 FROM publicacoes);

INSERT INTO publicacoes (usuario_id, categoria, conteudo)
SELECT u.id, 'Technovation Girls', 'Estão abertas as conversas preparatórias para a nova edição do Technovation Girls! Quem tiver interesse em montar equipe para criar um aplicativo ligado aos ODS da ONU pode comentar aqui ou propor ideias na aba Banco de Ideias.'
FROM usuarios u WHERE u.email = 'integrante@meninasdigitais.utfpr.edu.br'
AND (SELECT COUNT(*) FROM publicacoes) = 1;

INSERT INTO publicacoes (usuario_id, categoria, conteudo)
SELECT u.id, 'Dúvidas', 'Oi pessoal! Participei do Meninas no Lab usando o Thunkable e adorei. Quais materiais gratuitos vocês recomendam para eu começar a aprender lógica de programação e HTML/CSS pelo celular ou notebook?'
FROM usuarios u WHERE u.email = 'externa@escola.pr.gov.br'
AND (SELECT COUNT(*) FROM publicacoes) = 2;

INSERT INTO comentarios (publicacao_id, usuario_id, conteudo)
SELECT p.id, u.id, 'Oi Ana Clara! Recomendamos o Curso em Vídeo (Guanabara) e os desafios do Code.org. Na próxima Roda de Conversa vamos compartilhar uma trilha completa para iniciantes!'
FROM publicacoes p
JOIN usuarios u ON u.email = 'milena@meninasdigitais.utfpr.edu.br'
WHERE p.categoria = 'Dúvidas'
AND NOT EXISTS (SELECT 1 FROM comentarios);

INSERT INTO curtidas (usuario_id, publicacao_id)
SELECT u.id, p.id
FROM usuarios u, publicacoes p
WHERE u.email IN ('integrante@meninasdigitais.utfpr.edu.br', 'externa@escola.pr.gov.br')
AND p.categoria = 'Comunidade'
ON CONFLICT DO NOTHING;

INSERT INTO eventos (titulo, categoria, descricao, data_evento, local, vagas, criado_por)
SELECT
  'Meninas no Lab: Criando seu Primeiro App com Thunkable',
  'Oficina',
  'Oficina prática e mentoria nos laboratórios da UTFPR-CP para estudantes do ensino fundamental e médio aprenderem prototipação e desenvolvimento de aplicativos sem precisar de experiência prévia.',
  '05/12/2026 às 09:00',
  'Laboratório de Informática — UTFPR-CP',
  30,
  u.id
FROM usuarios u WHERE u.email = 'coordenacao@meninasdigitais.utfpr.edu.br'
AND NOT EXISTS (SELECT 1 FROM eventos);

INSERT INTO eventos (titulo, categoria, descricao, data_evento, local, vagas, criado_por)
SELECT
  'Roda de Conversa: Vivência Universitária em Computação e STEM',
  'Roda de Conversa',
  'Bate-papo aberto entre graduandas da UTFPR-CP e estudantes de escolas públicas sobre cursos de tecnologia, bolsas de estudo, rotina acadêmica e mercado de trabalho.',
  '12/12/2026 às 14:30',
  'Auditório Bloco P — UTFPR-CP / Transmissão Online',
  50,
  u.id
FROM usuarios u WHERE u.email = 'integrante@meninasdigitais.utfpr.edu.br'
AND (SELECT COUNT(*) FROM eventos) = 1;

INSERT INTO eventos (titulo, categoria, descricao, data_evento, local, vagas, criado_por)
SELECT
  'Minicurso: Sustentabilidade, ODS da ONU e Tecnologia',
  'Minicurso',
  'Como meninas e mulheres podem aplicar computação e engenharia para resolver desafios reais de sustentabilidade (ODS 4, 5 e 10) na comunidade.',
  '19/12/2026 às 09:30',
  'Sala K-002 — UTFPR-CP',
  25,
  u.id
FROM usuarios u WHERE u.email = 'coordenacao@meninasdigitais.utfpr.edu.br'
AND (SELECT COUNT(*) FROM eventos) = 2;

INSERT INTO inscricoes_eventos (usuario_id, evento_id)
SELECT u.id, e.id
FROM usuarios u, eventos e
WHERE u.email = 'externa@escola.pr.gov.br'
AND e.titulo LIKE 'Meninas no Lab%'
ON CONFLICT DO NOTHING;

INSERT INTO ideias (titulo, descricao, categoria, status, usuario_id)
SELECT
  'Oficina de Introdução à Robótica com Arduino',
  'Montar pequenos circuitos com sensores e LEDs para mostrar na prática como funciona a Engenharia de Computação para alunas do Ensino Médio.',
  'Oficina',
  'Aprovada',
  u.id
FROM usuarios u WHERE u.email = 'externa@escola.pr.gov.br'
AND NOT EXISTS (SELECT 1 FROM ideias);

INSERT INTO ideias (titulo, descricao, categoria, status, usuario_id)
SELECT
  'Clube de Estudos Preparatório para o Technovation Girls',
  'Encontros quinzenais híbridos de mentoria em lógica, pitch e plano de negócios para preparar as equipes de Cornélio Procópio.',
  'Mentoria',
  'Em Andamento',
  u.id
FROM usuarios u WHERE u.email = 'integrante@meninasdigitais.utfpr.edu.br'
AND (SELECT COUNT(*) FROM ideias) = 1;

INSERT INTO ideias (titulo, descricao, categoria, status, usuario_id)
SELECT
  'Guia de Carreiras em Dados e Inteligência Artificial',
  'Série de palestras curtas com ex-alunas da UTFPR-CP que hoje atuam em Ciência de Dados, Segurança da Informação e Engenharia de Software.',
  'Palestra',
  'Em Análise',
  u.id
FROM usuarios u WHERE u.email = 'milena@meninasdigitais.utfpr.edu.br'
AND (SELECT COUNT(*) FROM ideias) = 2;

INSERT INTO votos_ideias (usuario_id, ideia_id)
SELECT u.id, i.id
FROM usuarios u, ideias i
WHERE u.email IN ('coordenacao@meninasdigitais.utfpr.edu.br', 'integrante@meninasdigitais.utfpr.edu.br')
AND i.titulo LIKE 'Oficina de Introdução à Robótica%'
ON CONFLICT DO NOTHING;
