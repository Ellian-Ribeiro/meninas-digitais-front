export type UserRole = "coordenacao" | "integrante" | "externo";

export interface PublicUser {
  id: number;
  nome: string;
  email: string;
  papel: UserRole;
  instituicao: string;
  biografia: string;
  criado_em: string;
}

export interface CommentDTO {
  id: number;
  publicacao_id: number;
  usuario_id: number;
  autor_nome: string;
  autor_papel: UserRole;
  conteudo: string;
  criado_em: string;
}

export interface PostDTO {
  id: number;
  usuario_id: number;
  autor_nome: string;
  autor_papel: UserRole;
  autor_instituicao: string;
  categoria: string;
  conteudo: string;
  criado_em: string;
  total_curtidas: number;
  curtiu: boolean;
  comentarios: CommentDTO[];
}

export interface EventDTO {
  id: number;
  titulo: string;
  categoria: string;
  descricao: string;
  data_evento: string;
  local: string;
  vagas: number;
  criado_por: number | null;
  criador_nome: string;
  criado_em: string;
  total_inscritos: number;
  inscrito: boolean;
}

export type IdeaStatus = "Em Análise" | "Aprovada" | "Em Andamento";

export interface IdeaDTO {
  id: number;
  titulo: string;
  descricao: string;
  categoria: string;
  status: IdeaStatus;
  usuario_id: number;
  autor_nome: string;
  autor_papel: UserRole;
  criado_em: string;
  total_votos: number;
  votou: boolean;
}
