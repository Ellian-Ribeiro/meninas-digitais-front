# Meninas Digitais Network — UTFPR-CP

Mini rede social desenvolvida para o projeto de extensão **Meninas Digitais – UTFPR Campus Cornélio Procópio** na disciplina **EC47G – Certificadora da Competência 3** (Engenharia de Computação).

> **Vídeo Final de Instalação das Ferramentas e Execução do Sistema:**  
> 🔗 https://youtu.be/IDhI-vYGHoA

---

## 1. Sobre o Projeto e Equipe

- **Disciplina:** EC47G – Certificadora da Competência 3 (Turma C71 / C81) — UTFPR-CP
- **Professor:** Alessandro Silveira Duarte
- **Projeto de Extensão Parceiro:** Meninas Digitais – UTFPR-CP (Chancelado pela SBC)
- **Equipe Responsável:**
  - Ellian Maciel Moreira Ribeiro (RA: 2417693)
  - Vithoria Cabreira Monteiro de Souza (RA: 2410400)
  - Eduardo Mestre da Gloria (RA: 2453460)

### Objetivo do Sistema
Criar uma **mini rede social web** para aproximar e integrar **integrantes e coordenação do projeto Meninas Digitais UTFPR-CP** com **usuárias externas** (estudantes do ensino fundamental e médio de escolas públicas de Cornélio Procópio e região), centralizando trocas de experiências, dúvidas sobre computação/STEM, divulgação com inscrição em oficinas/eventos (*Meninas no Lab*, *Rodas de Conversa*, *Minicursos*, *Technovation Girls*) e um **Banco de Ideias** colaborativo.

---

## 2. Funcionalidades Desenvolvidas

1. **Autenticação e Cadastro com Controle de Perfis (Interno e Externo):**
   - Login com senha criptografada (`scrypt`) e sessão via cookie `HttpOnly` assinado (`HMAC-SHA256`).
   - Tela de cadastro aberta (`/cadastro`) permitindo ingresso como **Usuária Externa** (escola pública/comunidade) ou **Integrante UTFPR-CP**.
   - Perfis diferenciados: `coordenacao`, `integrante` e `externo`.
2. **Feed Social da Comunidade (`/feed`):**
   - Publicação de mensagens com categorização (*Comunidade*, *Tecnologia & STEM*, *Dúvidas*, *Oportunidades*, *Technovation Girls*).
   - Filtro por categoria e busca por palavra-chave em tempo real.
   - Interação por curtidas e comentários em cada publicação.
   - Exclusão de publicações pelo próprio autor ou pela coordenação.
3. **Eventos & Oficinas:**
   - Listagem de oficinas, rodas de conversa e minicursos com data, local e contagem de vagas/inscritas.
   - Inscrição e cancelamento em um clique para qualquer usuária autenticada (inclusive usuárias externas).
   - Cadastro de novos eventos liberado para integrantes e coordenação.
4. **Banco de Ideias Colaborativo:**
   - Qualquer integrante ou usuária externa pode submeter sugestões de oficinas, palestras, mentorias ou aplicativos ligados aos ODS da ONU.
   - Sistema de apoio (votos) às ideias.
   - Avaliação de status pela equipe do projeto (`Em Análise`, `Aprovada`, `Em Andamento`).
5. **Diretório da Comunidade e Edição de Perfil:**
   - Visualização das participantes filtrável por papel (Coordenação, Integrantes, Externas).
   - Edição de nome, escola/instituição e biografia.
   - Alternância entre **Modo Claro** e **Modo Escuro** preservando a identidade visual do projeto.

---

## 3. Ferramentas e Bibliotecas Utilizadas

### Ferramentas para Codificar, Compilar e Executar o Projeto
| Ferramenta | Versão | Link Oficial |
| :--- | :--- | :--- |
| **Node.js** (inclui **npm**) | `v22.x LTS` ou `v24.x` | https://nodejs.org/en/download |
| **Git** | `2.45+` | https://git-scm.com/downloads |
| **Visual Studio Code** | `1.95+` | https://code.visualstudio.com/ |

### Ferramentas para Criar e Hospedar a Base de Dados
| Ferramenta | Versão | Link Oficial |
| :--- | :--- | :--- |
| **PostgreSQL** | `16.x` (ou `17.x`) | https://www.postgresql.org/download/ |
| **pgAdmin 4** *(opcional, interface gráfica)* | `8.x` | https://www.pgadmin.org/download/ |
| **Docker Desktop** *(opcional, alternativa via container)* | `4.x` | https://www.docker.com/products/docker-desktop/ |

### Bibliotecas e Frameworks Principais (`package.json`)
| Biblioteca | Versão | Link Oficial |
| :--- | :--- | :--- |
| **Next.js** (Front-end + API REST Node.js) | `16.4.6` | https://nextjs.org/ |
| **React / React DOM** | `19.3.0` | https://react.dev/ |
| **TypeScript** | `5.x` | https://www.typescriptlang.org/ |
| **Tailwind CSS** | `4.x` | https://tailwindcss.com/ |
| **pg** (Driver PostgreSQL para Node.js) | `8.13.1` | https://node-postgres.com/ |
| **Lucide React** (Ícones) | `1.59.0` | https://lucide.dev/ |
| **@base-ui/react & shadcn** (Componentes UI) | `1.9.0` / `4.22.0` | https://ui.shadcn.com/ |

---

## 4. Roteiro para Criar e Executar a Base de Dados (PostgreSQL)

Você pode subir o banco PostgreSQL usando **PostgreSQL instalado localmente (Opção A)** ou **Docker (Opção B)**.

### Opção A — PostgreSQL instalado localmente (Windows / Linux / macOS)
1. Instale o **PostgreSQL 16+** pelo link oficial (defina a senha do usuário `postgres` — por exemplo `postgres` — e mantenha a porta padrão `5432`).
2. Crie um banco vazio chamado `meninas_digitais` usando o **pgAdmin 4** (botão direito em *Databases* → *Create* → *Database* → `meninas_digitais`) ou pelo terminal `psql`:
   ```sql
   CREATE DATABASE meninas_digitais;
   ```
3. Na pasta raiz do projeto, crie o arquivo `.env.local` copiando o modelo `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   *(No Windows PowerShell: `Copy-Item .env.example .env.local`)*
4. Edite o `.env.local` se sua senha do PostgreSQL for diferente de `postgres`:
   ```env
   DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/meninas_digitais"
   SESSION_SECRET="meninas-digitais-utfpr-cp-2026-chave-segura"
   ```
5. Após instalar as dependências (`npm install`), execute o script automatizado para criar todas as 8 tabelas (`database/schema.sql`) e popular os dados iniciais (`database/seed.sql`):
   ```bash
   npm run db:init
   ```

### Opção B — PostgreSQL com Docker (1 comando)
1. Com o Docker Desktop aberto, execute na raiz do projeto:
   ```bash
   docker compose up -d
   ```
   O container criará automaticamente o banco `meninas_digitais`, executará `database/schema.sql` e carregará `database/seed.sql`.
2. Copie o arquivo de variáveis de ambiente:
   ```bash
   cp .env.example .env.local
   ```

> **Observação técnica (Modo Fallback Automático):** Caso o sistema seja executado sem definir `DATABASE_URL` no `.env.local`, a camada `lib/db.ts` ativa automaticamente a persistência local em arquivo JSON (`database/local-data.json`) com os mesmos dados iniciais, garantindo que o sistema possa ser testado mesmo em máquinas sem o serviço PostgreSQL ativo. O selo no topo da tela indica em tempo real se está operando em **PostgreSQL** ou **Local JSON**.

---

## 5. Roteiro para Baixar, Compilar e Executar a Aplicação

1. **Clone o repositório:**
   ```bash
   git clone [https://github.com/Ellian-Ribeiro/meninas-digitais-front.git](https://github.com/Ellian-Ribeiro/meninas-digitais-front.git)
   cd meninas-digitais-front
   ```
2. **Instale as dependências:**
   ```bash
   npm install
   ```
3. **Configure e inicialize o banco de dados** (conforme Seção 4):
   ```bash
   npm run db:init
   ```
4. **Execute em modo de desenvolvimento:**
   ```bash
   npm run dev
   ```
   *(Ou, para compilar e executar a versão de produção:)*
   ```bash
   npm run build
   npm run start
   ```
5. **Acesse no navegador:**  
   Abra [http://localhost:3000](http://localhost:3000)

---

## 6. Contas de Acesso Padrão para Testes

Todas as contas pré-cadastradas utilizam a senha padrão **`123456`** (também há atalhos de preenchimento rápido na própria tela de login):

| Perfil | Nome | E-mail | Senha | Permissões |
| :--- | :--- | :--- | :--- | :--- |
| **Coordenação** | Profa. Rosangela Marquesone | `coordenacao@meninasdigitais.utfpr.edu.br` | `123456` | Publicar, comentar, moderar/excluir posts, criar eventos, avaliar ideias |
| **Integrante** | Sabrina Cavalcante | `integrante@meninasdigitais.utfpr.edu.br` | `123456` | Publicar, comentar, criar eventos, avaliar ideias |
| **Usuária Externa** | Ana Clara Oliveira | `externa@escola.pr.gov.br` | `123456` | Publicar, curtir, comentar, inscrever-se em eventos, propor e apoiar ideias |

---

## 7. Roteiro Passo a Passo para Testar o Sistema

1. **Cadastro de Novo Usuário Externo:**
   - Acesse `http://localhost:3000` e clique em **"crie uma conta gratuita aqui"** (`/cadastro`).
   - Selecione **Usuária Externa**, preencha Nome, Escola, E-mail e Senha (mín. 6 caracteres) e clique em **Criar conta e entrar**.
   - Verifique o redirecionamento automático para `/feed` exibindo o selo **Usuária Externa**.
2. **Teste do Feed Social:**
   - Crie uma nova publicação escolhendo uma categoria (ex.: `Dúvidas`) e clique em **Publicar**.
   - Clique no botão **Curtir** de uma publicação e adicione um **Comentário**.
   - Utilize os botões de categoria e a barra de busca para filtrar os posts.
   - Teste a exclusão da publicação recém-criada clicando no ícone de lixeira.
3. **Teste de Eventos & Oficinas:**
   - Acesse a aba **Eventos & Oficinas** e clique em **Inscrever-se gratuitamente** no evento *Roda de Conversa*.
   - Confirme o aumento do contador de inscritas e clique novamente para testar o cancelamento.
4. **Teste do Banco de Ideias:**
   - Acesse a aba **Banco de Ideias**, cadastre uma nova sugestão e clique em **Apoiar** em uma ideia existente.
5. **Teste de Comunidade, Perfil e Tema:**
   - Em **Comunidade**, filtre os membros por papel (*Coordenação*, *Integrantes*, *Externas*).
   - Em **Meu Perfil**, altere a biografia, salve e recarregue a página (`F5`) para confirmar a persistência no banco.
   - Clique no ícone de Lua/Sol no cabeçalho para alternar entre **Modo Claro** e **Modo Escuro**.
6. **Teste de Permissões de Coordenação:**
   - Clique em **Sair** e entre com a conta da **Coordenação** (`coordenacao@meninasdigitais.utfpr.edu.br` / `123456`).
   - Em **Eventos & Oficinas**, clique em **Novo Evento** e crie uma nova oficina.
   - Em **Banco de Ideias**, altere o status de uma ideia de `Em Análise` para `Aprovada`.

---

## 8. Organização do Projeto

```text
meninas-digitais-front/
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   │   └── route.ts
│   │   │   ├── logout/
│   │   │   │   └── route.ts
│   │   │   ├── me/
│   │   │   │   └── route.ts
│   │   │   └── register/
│   │   │       └── route.ts
│   │   ├── events/
│   │   │   ├── [id]/
│   │   │   │   └── register/
│   │   │   │       └── route.ts
│   │   │   └── route.ts
│   │   ├── health/
│   │   │   └── route.ts
│   │   ├── ideas/
│   │   │   ├── [id]/
│   │   │   │   └── route.ts
│   │   │   └── route.ts
│   │   ├── posts/
│   │   │   ├── [id]/
│   │   │   │   ├── comments/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── like/
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   └── route.ts
│   │   └── users/
│   │       └── route.ts
│   ├── cadastro/
│   │   └── page.tsx
│   ├── feed/
│   │   └── page.tsx
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── app/
│   │   └── theme-toggle.tsx
│   └── ui/
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── field.tsx
│       ├── input-group.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── separator.tsx
│       ├── textarea.tsx
│       ├── toast.tsx
│       └── toggle.tsx
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── setup.mjs
│
├── lib/
│   ├── auth.ts
│   ├── db.ts
│   ├── types.ts
│   └── utils.ts
│
├── public/
│   ├── file.svg
│   ├── globe.svg
│   ├── meninas digitais.jpg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
│
├── .env.example
├── .gitignore
├── components.json
├── docker-compose.yml
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```
