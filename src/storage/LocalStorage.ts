import { Workspace } from "../domain/models/Workspace";
import {
  AtividadePratica,
  OrigemAtividade,
} from "../domain/models/AtividadePratica";
import { TrabalhoEmGrupo } from "../domain/models/TrabalhoEmGrupo";

const CHAVE_WORKSPACES = "academiaflow-workspaces";
const CHAVE_ATIVIDADES = "academiaflow-atividades";

interface DadosWorkspace {
  codigo: string;
  nome: string;
  professor: string;
  salaOuLink?: string;
  horario?: string;
}

interface DadosAtividade {
  tipo: "PRATICA" | "GRUPO";
  titulo: string;
  descricao: string;
  workspaceId: string;
  dataLimite: string;
  origem: OrigemAtividade;
  concluida: boolean;
  papelDoAluno?: string;
}

export function salvarWorkspaces(workspaces: Workspace[]): void {
  const dados = workspaces.map((workspace) => ({
    codigo: workspace.getCodigo(),
    nome: workspace.getNome(),
    professor: workspace.getProfessor(),
    salaOuLink: workspace.getSalaOuLink(),
    horario: workspace.getHorario(),
  }));

  localStorage.setItem(CHAVE_WORKSPACES, JSON.stringify(dados));
}

export function carregarWorkspaces(): Workspace[] {
  const dadosSalvos = localStorage.getItem(CHAVE_WORKSPACES);

  if (!dadosSalvos) return [];

  try {
    const dados: DadosWorkspace[] = JSON.parse(dadosSalvos);

    return dados.map(
      (item) =>
        new Workspace(
          item.codigo,
          item.nome,
          item.professor,
          item.salaOuLink,
          item.horario,
        ),
    );
  } catch {
    return [];
  }
}

export function salvarAtividades(atividades: AtividadePratica[]): void {
  const dados: DadosAtividade[] = atividades.map((atividade) => ({
    tipo:
      atividade.obterCategoria() === "TRABALHO_EM_GRUPO" ? "GRUPO" : "PRATICA",
    titulo: atividade.getTitulo(),
    descricao: atividade.getDescricao(),
    workspaceId: atividade.getWorkspaceId(),
    dataLimite: atividade.getDataLimite().toISOString(),
    origem: atividade.getOrigem(),
    concluida: !atividade.estaPendente(),
    papelDoAluno:
      atividade instanceof TrabalhoEmGrupo
        ? atividade.getPapelDoAluno()
        : undefined,
  }));

  localStorage.setItem(CHAVE_ATIVIDADES, JSON.stringify(dados));
}

export function carregarAtividades(): AtividadePratica[] {
  const dadosSalvos = localStorage.getItem(CHAVE_ATIVIDADES);

  if (!dadosSalvos) return [];

  try {
    const dados: DadosAtividade[] = JSON.parse(dadosSalvos);

    return dados.map((item) => {
      const dataLimite = new Date(item.dataLimite);

      let atividade: AtividadePratica;

      if (item.tipo === "GRUPO") {
        atividade = new TrabalhoEmGrupo(
          item.titulo,
          item.descricao,
          item.workspaceId,
          dataLimite,
          item.origem,
          item.papelDoAluno || "Integrante",
        );
      } else {
        atividade = new AtividadePratica(
          item.titulo,
          item.descricao,
          item.workspaceId,
          dataLimite,
          item.origem,
        );
      }

      if (item.concluida) {
        atividade.marcarComoConcluida();
      }

      return atividade;
    });
  } catch {
    return [];
  }
}
