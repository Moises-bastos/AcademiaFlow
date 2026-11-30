import {
  AtividadePratica,
  OrigemAtividade,
} from "../../domain/models/AtividadePratica";

import { TrabalhoEmGrupo } from "../../domain/models/TrabalhoEmGrupo";
import { carregarWorkspaces } from "../../storage/LocalStorage";
import {
  carregarAtividades,
  salvarAtividades,
} from "../../storage/LocalStorage";

let atividades: AtividadePratica[] = carregarAtividades();
let filtroAtual = "TODAS";
let idEmEdicao: string | null = null;

function escaparHTML(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function obterStatus(atividade: AtividadePratica): string {
  if (!atividade.estaPendente()) {
    return "CONCLUIDA";
  }

  if (atividade.verificarSeAtrasada()) {
    return "ATRASADA";
  }

  return "PENDENTE";
}

function formatarData(data: Date): string {
  return data.toLocaleDateString("pt-BR");
}

function renderizarCartoes(): string {
  const workspaces = carregarWorkspaces();

  const atividadesFiltradas = atividades.filter((atividade) => {
    return filtroAtual === "TODAS" || obterStatus(atividade) === filtroAtual;
  });

  if (atividadesFiltradas.length === 0) {
    return `
      <div class="atividades-vazio">
        <span>📚</span>
        <h3>Nenhuma atividade encontrada</h3>
        <p>Cadastre uma atividade ou altere o filtro selecionado.</p>
      </div>
    `;
  }

  return atividadesFiltradas
    .map((atividade) => {
      const status = obterStatus(atividade);

      const disciplina = workspaces.find(
        (workspace) => workspace.getCodigo() === atividade.getWorkspaceId(),
      );

      const nomeDisciplina = disciplina
        ? disciplina.getNome()
        : "Disciplina não encontrada";

      const tipo =
        atividade instanceof TrabalhoEmGrupo
          ? "Trabalho em grupo"
          : "Atividade prática";

      return `
        <article class="atividade-card">
          <div class="atividade-card-topo">
            <span class="atividade-tipo">${tipo}</span>

            <span class="atividade-status ${status.toLowerCase()}">
              ${
                status === "CONCLUIDA"
                  ? "Concluída"
                  : status === "ATRASADA"
                    ? "Atrasada"
                    : "Pendente"
              }
            </span>
          </div>

          <h3>${escaparHTML(atividade.getTitulo())}</h3>

          <p class="atividade-descricao">
            ${escaparHTML(atividade.getDescricao())}
          </p>

          <div class="atividade-detalhes">
            <p>
              <strong>Disciplina:</strong>
              ${escaparHTML(nomeDisciplina)}
            </p>

            <p>
              <strong>Prazo:</strong>
              ${formatarData(atividade.getDataLimite())}
            </p>

            <p>
              <strong>Origem:</strong>
              ${atividade.getOrigem() === "PROFESSOR" ? "Professor" : "Autoestudo"}
            </p>

            ${
              atividade instanceof TrabalhoEmGrupo
                ? `
                  <p>
                    <strong>Meu papel:</strong>
                    ${escaparHTML(atividade.getPapelDoAluno())}
                  </p>
                `
                : ""
            }
          </div>

          <div class="atividade-acoes">
            ${
              atividade.estaPendente()
                ? `
                  <button
                    type="button"
                    class="concluir-atividade"
                    data-id="${atividade.getId()}">
                    Concluir
                  </button>
                `
                : ""
            }

            <button
              type="button"
              class="editar-atividade"
              data-id="${atividade.getId()}">
              Editar
            </button>

            <button
              type="button"
              class="excluir-atividade"
              data-id="${atividade.getId()}">
              Excluir
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

export function renderAtividades(): string {
  const total = atividades.length;
  const pendentes = atividades.filter(
    (atividade) => obterStatus(atividade) === "PENDENTE",
  ).length;
  const concluidas = atividades.filter(
    (atividade) => obterStatus(atividade) === "CONCLUIDA",
  ).length;
  const atrasadas = atividades.filter(
    (atividade) => obterStatus(atividade) === "ATRASADA",
  ).length;

  return `
    <div class="dashboard">

      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-icon">A</div>
          <div>
            <h2>AcademiaFlow</h2>
            <span>Organização acadêmica</span>
          </div>
        </div>

        <div class="sidebar-section">
          <span class="sidebar-label">MENU PRINCIPAL</span>

          <nav>
            <a href="#" data-page="dashboard">▦ Dashboard</a>
            <a href="#" data-page="disciplinas">▤ Disciplinas</a>
            <a href="#" class="active" data-page="atividades">☷ Atividades</a>
            <a href="#" data-page="lembretes">♧ Lembretes</a>
          </nav>
        </div>

        <div class="sidebar-footer">
          <div class="profile-avatar">M</div>
          <div>
            <strong>Meu espaço</strong>
            <span>Estudante</span>
          </div>
        </div>
      </aside>

      <main class="main-content">

        <header class="atividades-header">
          <div>
            <span class="welcome-label">ACOMPANHAMENTO ACADÊMICO</span>
            <h1>Minhas atividades</h1>
            <p>Organize seus trabalhos e acompanhe seus prazos.</p>
          </div>

          <button id="abrirFormularioAtividade">
            + Nova atividade
          </button>
        </header>

        <section class="atividades-resumo">
          <div class="atividade-resumo-card">
            <span>Total de atividades</span>
            <strong>${total}</strong>
          </div>

          <div class="atividade-resumo-card">
            <span>Pendentes</span>
            <strong>${pendentes}</strong>
          </div>

          <div class="atividade-resumo-card">
            <span>Concluídas</span>
            <strong>${concluidas}</strong>
          </div>

          <div class="atividade-resumo-card">
            <span>Atrasadas</span>
            <strong>${atrasadas}</strong>
          </div>
        </section>

        <section id="areaFormularioAtividade" class="atividade-formulario" hidden>
          <h2 id="tituloFormularioAtividade">Nova atividade</h2>

          <form id="formAtividade">

            <div class="atividade-campos">

              <div>
                <label for="tipoAtividade">Tipo de atividade</label>
                <select id="tipoAtividade" name="tipo">
                  <option value="PRATICA">Atividade prática</option>
                  <option value="GRUPO">Trabalho em grupo</option>
                </select>
              </div>

              <div>
                <label for="disciplinaAtividade">Disciplina</label>
                <select id="disciplinaAtividade" name="workspaceId" required>
                  <option value="">Selecione uma disciplina</option>
                  ${carregarWorkspaces()
                    .map(
                      (workspace) => `
                        <option value="${escaparHTML(workspace.getCodigo())}">
                          ${escaparHTML(workspace.getNome())}
                        </option>
                      `,
                    )
                    .join("")}
                </select>
              </div>

              <div>
                <label for="tituloAtividade">Título</label>
                <input
                  id="tituloAtividade"
                  name="titulo"
                  required
                  placeholder="Nome da atividade">
              </div>

              <div>
                <label for="dataLimiteAtividade">Data limite</label>
                <input
                  id="dataLimiteAtividade"
                  name="dataLimite"
                  type="date"
                  required>
              </div>

              <div class="campo-completo">
                <label for="descricaoAtividade">Descrição</label>
                <textarea
                  id="descricaoAtividade"
                  name="descricao"
                  required
                  placeholder="Descreva o que precisa ser feito"></textarea>
              </div>

              <div>
                <label for="origemAtividade">Origem</label>
                <select id="origemAtividade" name="origem">
                  <option value="PROFESSOR">Professor</option>
                  <option value="AUTOESTUDO">Autoestudo</option>
                </select>
              </div>

              <div id="campoPapelAluno" hidden>
                <label for="papelAluno">Meu papel no grupo</label>
                <input
                  id="papelAluno"
                  name="papelAluno"
                  placeholder="Ex.: Desenvolvedor">
              </div>

            </div>

            <div class="atividade-formulario-acoes">
              <button type="submit" id="salvarAtividade">
                Salvar atividade
              </button>

              <button type="button" id="cancelarAtividade">
                Cancelar
              </button>
            </div>

          </form>
        </section>

        <section class="atividades-lista">

          <div class="atividades-lista-header">
            <div>
              <h2>Suas atividades</h2>
              <p>Consulte e gerencie seus compromissos.</p>
            </div>

            <div class="atividade-filtro">
              <label for="filtroAtividades">Filtrar:</label>
              <select id="filtroAtividades">
                <option value="TODAS">Todas</option>
                <option value="PENDENTE">Pendentes</option>
                <option value="ATRASADA">Atrasadas</option>
                <option value="CONCLUIDA">Concluídas</option>
              </select>
            </div>
          </div>

          <div class="atividades-grid">
            ${renderizarCartoes()}
          </div>

        </section>

      </main>
    </div>
  `;
}

export function configurarAtividades(aoAtualizar: () => void): void {
  const formulario = document.querySelector<HTMLFormElement>("#formAtividade");

  const areaFormulario = document.querySelector<HTMLElement>(
    "#areaFormularioAtividade",
  );

  const tituloFormulario = document.querySelector<HTMLElement>(
    "#tituloFormularioAtividade",
  );

  const botaoSalvar =
    document.querySelector<HTMLButtonElement>("#salvarAtividade");

  const campoTipo = document.querySelector<HTMLSelectElement>("#tipoAtividade");

  const campoPapel = document.querySelector<HTMLElement>("#campoPapelAluno");

  const campoPapelInput =
    document.querySelector<HTMLInputElement>("#papelAluno");

  const abrirFormulario = (): void => {
    if (areaFormulario) {
      areaFormulario.hidden = false;
      areaFormulario.scrollIntoView({ behavior: "smooth" });
    }
  };

  const atualizarCampoPapel = (): void => {
    const ehGrupo = campoTipo?.value === "GRUPO";

    if (campoPapel) {
      campoPapel.hidden = !ehGrupo;
    }

    if (campoPapelInput) {
      campoPapelInput.required = ehGrupo === true;
    }
  };

  campoTipo?.addEventListener("change", atualizarCampoPapel);

  document
    .querySelector("#abrirFormularioAtividade")
    ?.addEventListener("click", () => {
      idEmEdicao = null;
      formulario?.reset();

      if (campoTipo) {
        campoTipo.value = "PRATICA";
      }

      atualizarCampoPapel();

      if (tituloFormulario) {
        tituloFormulario.textContent = "Nova atividade";
      }

      if (botaoSalvar) {
        botaoSalvar.textContent = "Salvar atividade";
      }

      abrirFormulario();
    });

  document
    .querySelector("#cancelarAtividade")
    ?.addEventListener("click", () => {
      formulario?.reset();
      idEmEdicao = null;

      if (areaFormulario) {
        areaFormulario.hidden = true;
      }

      atualizarCampoPapel();
    });

  document
    .querySelector("#filtroAtividades")
    ?.addEventListener("change", (evento) => {
      const select = evento.currentTarget as HTMLSelectElement;
      filtroAtual = select.value;
      aoAtualizar();
    });

  document
    .querySelectorAll<HTMLButtonElement>(".concluir-atividade")
    .forEach((botao) => {
      botao.addEventListener("click", () => {
        const id = botao.dataset.id;

        const atividade = atividades.find((item) => item.getId() === id);

        if (!atividade) return;

        atividade.marcarComoConcluida();
        salvarAtividades(atividades);
        aoAtualizar();
      });
    });

  document
    .querySelectorAll<HTMLButtonElement>(".excluir-atividade")
    .forEach((botao) => {
      botao.addEventListener("click", () => {
        const id = botao.dataset.id;

        if (!confirm("Deseja realmente excluir esta atividade?")) {
          return;
        }

        atividades = atividades.filter((item) => item.getId() !== id);

        salvarAtividades(atividades);
        aoAtualizar();
      });
    });

  document
    .querySelectorAll<HTMLButtonElement>(".editar-atividade")
    .forEach((botao) => {
      botao.addEventListener("click", () => {
        const id = botao.dataset.id;

        const atividade = atividades.find((item) => item.getId() === id);

        if (!atividade || !formulario) return;

        idEmEdicao = id ?? null;

        const dados = formulario.elements;

        const ehGrupo = atividade instanceof TrabalhoEmGrupo;

        (dados.namedItem("tipo") as HTMLSelectElement).value = ehGrupo
          ? "GRUPO"
          : "PRATICA";

        (dados.namedItem("workspaceId") as HTMLSelectElement).value =
          atividade.getWorkspaceId();

        (dados.namedItem("titulo") as HTMLInputElement).value =
          atividade.getTitulo();

        (dados.namedItem("descricao") as HTMLTextAreaElement).value =
          atividade.getDescricao();

        (dados.namedItem("dataLimite") as HTMLInputElement).value = atividade
          .getDataLimite()
          .toISOString()
          .slice(0, 10);

        (dados.namedItem("origem") as HTMLSelectElement).value =
          atividade.getOrigem();

        (dados.namedItem("papelAluno") as HTMLInputElement).value = ehGrupo
          ? atividade.getPapelDoAluno()
          : "";

        atualizarCampoPapel();

        if (tituloFormulario) {
          tituloFormulario.textContent = "Editar atividade";
        }

        if (botaoSalvar) {
          botaoSalvar.textContent = "Salvar alterações";
        }

        abrirFormulario();
      });
    });

  formulario?.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (!formulario) return;

    const dados = new FormData(formulario);

    const tipo = String(dados.get("tipo") ?? "PRATICA");
    const workspaceId = String(dados.get("workspaceId") ?? "");
    const titulo = String(dados.get("titulo") ?? "").trim();
    const descricao = String(dados.get("descricao") ?? "").trim();
    const dataTexto = String(dados.get("dataLimite") ?? "");
    const origem = String(
      dados.get("origem") ?? "PROFESSOR",
    ) as OrigemAtividade;
    const papelAluno = String(dados.get("papelAluno") ?? "").trim();

    const dataLimite = new Date(dataTexto + "T23:59:59");

    if (isNaN(dataLimite.getTime())) {
      alert("Informe uma data limite válida.");
      return;
    }

    try {
      let novaAtividade: AtividadePratica;

      if (tipo === "GRUPO") {
        novaAtividade = new TrabalhoEmGrupo(
          titulo,
          descricao,
          workspaceId,
          dataLimite,
          origem,
          papelAluno,
        );
      } else {
        novaAtividade = new AtividadePratica(
          titulo,
          descricao,
          workspaceId,
          dataLimite,
          origem,
        );
      }

      if (idEmEdicao) {
        const atividadeAnterior = atividades.find(
          (item) => item.getId() === idEmEdicao,
        );

        if (atividadeAnterior && !atividadeAnterior.estaPendente()) {
          novaAtividade.marcarComoConcluida();
        }

        atividades = atividades.map((item) =>
          item.getId() === idEmEdicao ? novaAtividade : item,
        );
      } else {
        atividades.push(novaAtividade);
      }

      salvarAtividades(atividades);

      formulario.reset();
      idEmEdicao = null;

      if (areaFormulario) {
        areaFormulario.hidden = true;
      }

      atualizarCampoPapel();
      aoAtualizar();
    } catch (erro) {
      alert(
        erro instanceof Error
          ? erro.message
          : "Não foi possível salvar a atividade.",
      );
    }
  });
}
