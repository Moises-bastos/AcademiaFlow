import { Workspace } from "../../domain/models/Workspace";
import {
  carregarWorkspaces,
  salvarWorkspaces,
} from "../../storage/LocalStorage";

let workspaces: Workspace[] = carregarWorkspaces();
let codigoEmEdicao: string | null = null;

function escaparHTML(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function renderDisciplinas(): string {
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
            <a href="#" class="active" data-page="disciplinas">▤ Disciplinas</a>
            <a href="#" data-page="atividades">☷ Atividades</a>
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

        <header class="disciplinas-header">
          <div>
            <span class="welcome-label">ORGANIZAÇÃO ACADÊMICA</span>
            <h1>Minhas disciplinas</h1>
            <p>Gerencie suas matérias e informações acadêmicas.</p>
          </div>

          <button id="abrirFormularioDisciplina">
            + Nova disciplina
          </button>
        </header>

        <section class="disciplinas-resumo">
          <div class="disciplina-resumo-card">
            <span>Total de disciplinas</span>
            <strong>${workspaces.length}</strong>
          </div>
        </section>

        <section id="areaFormularioDisciplina" class="disciplina-formulario" hidden>
          <h2 id="tituloFormularioDisciplina">Nova disciplina</h2>

          <form id="formDisciplina">

            <div class="disciplina-campos">
              <div>
                <label for="codigoDisciplina">Código</label>
                <input id="codigoDisciplina" name="codigo" required
                  placeholder="Ex.: ADS001">
              </div>

              <div>
                <label for="nomeDisciplina">Nome da disciplina</label>
                <input id="nomeDisciplina" name="nome" required
                  placeholder="Ex.: Programação Orientada a Objetos">
              </div>

              <div>
                <label for="professorDisciplina">Professor</label>
                <input id="professorDisciplina" name="professor" required
                  placeholder="Nome do professor">
              </div>

              <div>
                <label for="salaDisciplina">Sala ou link</label>
                <input id="salaDisciplina" name="salaOuLink"
                  placeholder="Ex.: Sala 05">
              </div>

              <div>
                <label for="horarioDisciplina">Horário</label>
                <input id="horarioDisciplina" name="horario"
                  placeholder="Ex.: Segunda, 19h">
              </div>
            </div>

            <div class="disciplina-formulario-acoes">
              <button type="submit" id="salvarDisciplina">
                Salvar disciplina
              </button>

              <button type="button" id="cancelarDisciplina">
                Cancelar
              </button>
            </div>

          </form>
        </section>

        <section class="disciplinas-lista">
          <div class="disciplinas-lista-header">
            <div>
              <h2>Disciplinas cadastradas</h2>
              <p>Consulte e gerencie suas matérias.</p>
            </div>
          </div>

          <div class="disciplinas-grid">
            ${
              workspaces.length === 0
                ? `
                  <div class="disciplinas-vazio">
                    <span>📚</span>
                    <h3>Nenhuma disciplina cadastrada</h3>
                    <p>Comece adicionando sua primeira disciplina.</p>
                  </div>
                `
                : workspaces
                    .map(
                      (workspace) => `
                        <article class="disciplina-card">
                          <div class="disciplina-card-topo">
                            <span class="disciplina-codigo">
                              ${escaparHTML(workspace.getCodigo())}
                            </span>
                            <span class="disciplina-icone">📘</span>
                          </div>

                          <h3>${escaparHTML(workspace.getNome())}</h3>

                          <div class="disciplina-informacoes">
                            <p>
                              <strong>Professor:</strong>
                              ${escaparHTML(workspace.getProfessor())}
                            </p>

                            <p>
                              <strong>Sala ou link:</strong>
                              ${escaparHTML(workspace.getSalaOuLink() || "Não informado")}
                            </p>

                            <p>
                              <strong>Horário:</strong>
                              ${escaparHTML(workspace.getHorario() || "Não informado")}
                            </p>
                          </div>

                          <div class="disciplina-acoes">
                            <button
                              type="button"
                              class="editar-disciplina"
                              data-codigo="${escaparHTML(workspace.getCodigo())}">
                              Editar
                            </button>

                            <button
                              type="button"
                              class="excluir-disciplina"
                              data-codigo="${escaparHTML(workspace.getCodigo())}">
                              Excluir
                            </button>
                          </div>
                        </article>
                      `,
                    )
                    .join("")
            }
          </div>
        </section>

      </main>
    </div>
  `;
}

export function configurarDisciplinas(aoAtualizar: () => void): void {
  const formulario = document.querySelector<HTMLFormElement>("#formDisciplina");

  const areaFormulario = document.querySelector<HTMLElement>(
    "#areaFormularioDisciplina",
  );

  const tituloFormulario = document.querySelector<HTMLElement>(
    "#tituloFormularioDisciplina",
  );

  const botaoSalvar =
    document.querySelector<HTMLButtonElement>("#salvarDisciplina");

  const abrirFormulario = (): void => {
    if (areaFormulario) {
      areaFormulario.hidden = false;
      areaFormulario.scrollIntoView({ behavior: "smooth" });
    }
  };

  document
    .querySelector("#abrirFormularioDisciplina")
    ?.addEventListener("click", () => {
      codigoEmEdicao = null;
      formulario?.reset();

      if (tituloFormulario) {
        tituloFormulario.textContent = "Nova disciplina";
      }

      if (botaoSalvar) {
        botaoSalvar.textContent = "Salvar disciplina";
      }

      abrirFormulario();
    });

  document
    .querySelector("#cancelarDisciplina")
    ?.addEventListener("click", () => {
      formulario?.reset();
      codigoEmEdicao = null;

      if (areaFormulario) {
        areaFormulario.hidden = true;
      }
    });

  document
    .querySelectorAll<HTMLButtonElement>(".editar-disciplina")
    .forEach((botao) => {
      botao.addEventListener("click", () => {
        const codigo = botao.dataset.codigo;

        const workspace = workspaces.find(
          (item) => item.getCodigo() === codigo,
        );

        if (!workspace || !formulario) return;

        codigoEmEdicao = codigo ?? null;

        const dados = formulario.elements;

        (dados.namedItem("codigo") as HTMLInputElement).value =
          workspace.getCodigo();

        (dados.namedItem("nome") as HTMLInputElement).value =
          workspace.getNome();

        (dados.namedItem("professor") as HTMLInputElement).value =
          workspace.getProfessor();

        (dados.namedItem("salaOuLink") as HTMLInputElement).value =
          workspace.getSalaOuLink() ?? "";

        (dados.namedItem("horario") as HTMLInputElement).value =
          workspace.getHorario() ?? "";

        if (tituloFormulario) {
          tituloFormulario.textContent = "Editar disciplina";
        }

        if (botaoSalvar) {
          botaoSalvar.textContent = "Salvar alterações";
        }

        abrirFormulario();
      });
    });

  document
    .querySelectorAll<HTMLButtonElement>(".excluir-disciplina")
    .forEach((botao) => {
      botao.addEventListener("click", () => {
        const codigo = botao.dataset.codigo;

        const confirmar = confirm("Deseja realmente excluir esta disciplina?");

        if (!confirmar) return;

        workspaces = workspaces.filter((item) => item.getCodigo() !== codigo);

        salvarWorkspaces(workspaces);
        aoAtualizar();
      });
    });

  formulario?.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (!formulario) return;

    const dados = new FormData(formulario);

    const codigo = String(dados.get("codigo") ?? "").trim();
    const nome = String(dados.get("nome") ?? "").trim();
    const professor = String(dados.get("professor") ?? "").trim();
    const salaOuLink = String(dados.get("salaOuLink") ?? "").trim();
    const horario = String(dados.get("horario") ?? "").trim();

    const codigoExistente = workspaces.some(
      (item) =>
        item.getCodigo() === codigo && item.getCodigo() !== codigoEmEdicao,
    );

    if (codigoExistente) {
      alert("Já existe uma disciplina com esse código.");
      return;
    }

    try {
      const novaDisciplina = new Workspace(
        codigo,
        nome,
        professor,
        salaOuLink || undefined,
        horario || undefined,
      );

      if (codigoEmEdicao) {
        workspaces = workspaces.map((item) =>
          item.getCodigo() === codigoEmEdicao ? novaDisciplina : item,
        );
      } else {
        workspaces.push(novaDisciplina);
      }

      salvarWorkspaces(workspaces);

      formulario.reset();
      codigoEmEdicao = null;

      aoAtualizar();
    } catch (erro) {
      alert(
        erro instanceof Error
          ? erro.message
          : "Não foi possível salvar a disciplina.",
      );
    }
  });
}
