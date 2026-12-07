import { Lembrete } from "../../domain/models/Lembrete";

const CHAVE_LEMBRETES = "academiaflow-lembretes";
const workspaceIdPadrao = "workspace-padrao";

let indiceEmEdicao: number | null = null;
let formularioAberto = false;

function salvarLembretes(lembretes: Lembrete[]): void {
  const dados = lembretes.map((lembrete) => ({
    titulo: lembrete.getTitulo(),
    descricao: lembrete.getDescricao(),
    workspaceId: lembrete.getWorkspaceId(),
    etiqueta: lembrete.getEtiqueta(),
    dataAviso: lembrete.getDataAviso()?.toISOString(),
    fixado: lembrete.isFixado(),
  }));

  localStorage.setItem(CHAVE_LEMBRETES, JSON.stringify(dados));
}

function carregarLembretes(): Lembrete[] {
  const dadosSalvos = localStorage.getItem(CHAVE_LEMBRETES);

  if (!dadosSalvos) return [];

  try {
    const dados = JSON.parse(dadosSalvos);

    return dados.map(
      (item: {
        titulo: string;
        descricao: string;
        workspaceId: string;
        etiqueta: string;
        dataAviso?: string;
        fixado: boolean;
      }) => {
        const lembrete = new Lembrete(
          item.titulo,
          item.descricao,
          item.workspaceId,
          item.etiqueta,
          item.dataAviso ? new Date(item.dataAviso) : undefined,
        );

        if (item.fixado) {
          lembrete.alternarFixacao();
        }

        return lembrete;
      },
    );
  } catch {
    return [];
  }
}

const lembretes: Lembrete[] = carregarLembretes();

function escaparHTML(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatarDataInput(data?: Date): string {
  if (!data) return "";

  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

export function renderLembretes(): string {
  const totalLembretes = lembretes.length;

  const totalFixados = lembretes.filter((lembrete) =>
    lembrete.isFixado(),
  ).length;

  const totalComAviso = lembretes.filter(
    (lembrete) => lembrete.getDataAviso() !== undefined,
  ).length;

  const lembreteEditado =
    indiceEmEdicao !== null ? lembretes[indiceEmEdicao] : undefined;

  return `
    <div class="dashboard">

      <aside class="sidebar">
        <h2>AcademiaFlow</h2>

        <nav>
          <a href="#" data-page="dashboard">Dashboard</a>
          <a href="#" data-page="disciplinas">Disciplinas</a>
          <a href="#" data-page="atividades">Atividades</a>
          <a href="#" class="active" data-page="lembretes">Lembretes</a>
        </nav>
      </aside>

      <main class="main-content">
        <div class="reminders-page">

          <header class="reminders-header">
            <div>
              <h1>Meus Lembretes</h1>
              <p>Organize seus avisos e não esqueça de nada.</p>
            </div>

            <button class="add-reminder-button" id="abrirFormulario">
              + Novo lembrete
            </button>
          </header>

          <section class="reminders-summary">
            <div class="reminder-card">
              <h3>Total de lembretes</h3>
              <p>${totalLembretes}</p>
            </div>

            <div class="reminder-card">
              <h3>Fixados</h3>
              <p>${totalFixados}</p>
            </div>

            <div class="reminder-card">
              <h3>Com aviso agendado</h3>
              <p>${totalComAviso}</p>
            </div>
          </section>

          <section id="formularioLembrete" ${formularioAberto ? "" : "hidden"}>
            <h2>${lembreteEditado ? "Editar lembrete" : "Novo lembrete"}</h2>

            <form id="formLembrete">
              <label for="titulo">Título</label>
              <input
                id="titulo"
                name="titulo"
                type="text"
                value="${lembreteEditado ? escaparHTML(lembreteEditado.getTitulo()) : ""}"
                required
              >

              <label for="descricao">Descrição</label>
              <textarea id="descricao" name="descricao" required>${lembreteEditado ? escaparHTML(lembreteEditado.getDescricao()) : ""}</textarea>

              <label for="etiqueta">Categoria</label>
              <input
                id="etiqueta"
                name="etiqueta"
                type="text"
                value="${lembreteEditado ? escaparHTML(lembreteEditado.getEtiqueta()) : ""}"
                required
              >

              <label for="dataAviso">Data do aviso</label>
              <input
                id="dataAviso"
                name="dataAviso"
                type="date"
                value="${lembreteEditado ? formatarDataInput(lembreteEditado.getDataAviso()) : ""}"
              >

              <button type="submit">
                ${lembreteEditado ? "Salvar alterações" : "Salvar lembrete"}
              </button>

              <button type="button" id="cancelarFormulario">
                Cancelar
              </button>
            </form>
          </section>

          <section class="reminders-list">
            <h2>Todos os lembretes</h2>

            <div id="listaLembretes">
              ${
                lembretes.length === 0
                  ? "<p>Nenhum lembrete cadastrado. Clique em Novo lembrete para começar.</p>"
                  : lembretes
                      .map(
                        (lembrete, indice) => `
                    <div class="reminder-list-item">
                      <div>
                        <h3>${escaparHTML(lembrete.getTitulo())}</h3>
                        <p>${escaparHTML(lembrete.getDescricao())}</p>
                        <span>Categoria: ${escaparHTML(lembrete.getEtiqueta())}</span>
                      </div>

                      <div class="reminder-actions">
                        ${
                          lembrete.isFixado()
                            ? '<span class="pinned-label">Fixado</span>'
                            : ""
                        }

                        ${
                          lembrete.getDataAviso()
                            ? `<span class="reminder-date">
                                ${lembrete.getDataAviso()?.toLocaleDateString("pt-BR")}
                              </span>`
                            : ""
                        }

                        <div class="reminder-buttons">
                          <button type="button" data-acao="fixar" data-indice="${indice}">
                            ${lembrete.isFixado() ? "Desafixar" : "Fixar"}
                          </button>

                          <button type="button" data-acao="editar" data-indice="${indice}">
                            Editar
                          </button>

                          <button type="button" data-acao="excluir" data-indice="${indice}">
                            Excluir
                          </button>
                        </div>
                      </div>
                    </div>
                  `,
                      )
                      .join("")
              }
            </div>
          </section>

        </div>
      </main>
    </div>
  `;
}

export function configurarLembretes(aoAtualizar: () => void): void {
  const botaoAbrir =
    document.querySelector<HTMLButtonElement>("#abrirFormulario");

  const formulario = document.querySelector<HTMLFormElement>("#formLembrete");

  const botaoCancelar = document.querySelector<HTMLButtonElement>(
    "#cancelarFormulario",
  );

  const lista = document.querySelector<HTMLDivElement>("#listaLembretes");

  botaoAbrir?.addEventListener("click", () => {
    indiceEmEdicao = null;
    formularioAberto = true;
    aoAtualizar();
  });

  botaoCancelar?.addEventListener("click", () => {
    indiceEmEdicao = null;
    formularioAberto = false;
    aoAtualizar();
  });

  formulario?.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const dados = new FormData(formulario);

    const titulo = String(dados.get("titulo") ?? "").trim();
    const descricao = String(dados.get("descricao") ?? "").trim();
    const etiqueta = String(dados.get("etiqueta") ?? "").trim();
    const dataTexto = String(dados.get("dataAviso") ?? "");

    if (!titulo || !descricao || !etiqueta) {
      alert("Preencha todos os campos obrigatórios.");
      return;
    }

    const dataAviso = dataTexto ? new Date(dataTexto + "T12:00:00") : undefined;

    const novoLembrete = new Lembrete(
      titulo,
      descricao,
      indiceEmEdicao !== null
        ? lembretes[indiceEmEdicao].getWorkspaceId()
        : workspaceIdPadrao,
      etiqueta,
      dataAviso,
    );

    if (indiceEmEdicao !== null) {
      const antigo = lembretes[indiceEmEdicao];

      if (antigo.isFixado()) {
        novoLembrete.alternarFixacao();
      }

      lembretes[indiceEmEdicao] = novoLembrete;
    } else {
      lembretes.push(novoLembrete);
    }

    indiceEmEdicao = null;
    formularioAberto = false;

    salvarLembretes(lembretes);
    aoAtualizar();
  });

  lista?.addEventListener("click", (evento) => {
    const alvo = evento.target as HTMLElement;
    const botao = alvo.closest<HTMLButtonElement>("button[data-acao]");

    if (!botao) return;

    const indice = Number(botao.dataset.indice);
    const acao = botao.dataset.acao;

    if (!Number.isInteger(indice) || !lembretes[indice]) return;

    if (acao === "fixar") {
      lembretes[indice].alternarFixacao();
      salvarLembretes(lembretes);
      aoAtualizar();
    }

    if (acao === "editar") {
      indiceEmEdicao = indice;
      formularioAberto = true;
      aoAtualizar();
    }

    if (acao === "excluir") {
      const confirmar = confirm(
        "Tem certeza de que deseja excluir este lembrete?",
      );

      if (!confirmar) return;

      lembretes.splice(indice, 1);

      salvarLembretes(lembretes);
      aoAtualizar();
    }
  });
}
