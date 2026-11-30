import { OrigemAtividade } from "../models/AtividadePratica";

export interface FiltrosAtividades {
  workspaceId?: string;
  origem?: OrigemAtividade;
  estaConcluida?: boolean;
  dataInicio?: Date;
  dataFim?: Date;
}
