import { AtividadePratica } from "../models/AtividadePratica";
import { FiltrosAtividades } from "../interfaces/FiltrosAtividades";

export class ConsultaAtividades {
  private atividades: AtividadePratica[];

  constructor(atividades: AtividadePratica[]) {
    this.atividades = atividades;
  }

  public consultarTodas(): AtividadePratica[] {
    return this.atividades;
  }

  public filtrar(filtros: FiltrosAtividades): AtividadePratica[] {
    return this.atividades.filter((atividade) => {
      if (
        filtros.workspaceId &&
        atividade.getWorkspaceId() !== filtros.workspaceId
      ) {
        return false;
      }

      if (filtros.origem && atividade.getOrigem() !== filtros.origem) {
        return false;
      }

      if (
        filtros.estaConcluida !== undefined &&
        atividade.estaPendente() === filtros.estaConcluida
      ) {
        return false;
      }

      if (
        filtros.dataInicio &&
        atividade.getDataLimite() < filtros.dataInicio
      ) {
        return false;
      }

      if (filtros.dataFim && atividade.getDataLimite() > filtros.dataFim) {
        return false;
      }

      return true;
    });
  }
}
