import {
  carregarWorkspaces,
  carregarAtividades,
} from "../../storage/LocalStorage";
import { Workspace } from "../../domain/models/Workspace";
import { AtividadePratica } from "../../domain/models/AtividadePratica";

interface DadosLembrete {
  titulo: string;
  descricao: string;
  workspaceId: string;
  fixado: boolean;
}

const CHAVE_LEMBRETES = "academiaflow-lembretes";

function escaparHTML(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function carregarLembretesFixados(): DadosLembrete[] {
  try {
    const dadosSalvos = localStorage.getItem(CHAVE_LEMBRETES);

    if (!dadosSalvos) return [];

    const dados: DadosLembrete[] = JSON.parse(dadosSalvos);

    return dados.filter((lembrete) => lembrete.fixado === true);
  } catch {
    return [];
  }
}

function formatarData(data: Date): string {
  return data.toLocaleDateString("pt-BR");
}

function obterNomeWorkspace(
  workspaces: Workspace[],
  workspaceId: string,
): string {
  const workspace = workspaces.find((item) => item.getCodigo() === workspaceId);

  return workspace ? workspace.getNome() : "Disciplina não encontrada";
}

function renderizarAtividade(
  atividade: AtividadePratica,
  workspaces: Workspace[],
): string {
  const titulo = escaparHTML(atividade.getTitulo());

  const disciplina = escaparHTML(
    obterNomeWorkspace(workspaces, atividade.getWorkspaceId()),
  );

  const dataLimite = atividade.getDataLimite();
  const atrasada = atividade.verificarSeAtrasada();
  const pendente = atividade.estaPendente();

  let status = "Pendente";
  let classeStatus = "pending";
  let indicador = "pending-indicator";

  if (!pendente) {
    status = "Concluída";
    classeStatus = "completed";
    indicador = "completed-indicator";
  } else if (atrasada) {
    status = "Atrasada";
    classeStatus = "overdue";
    indicador = "pending-indicator";
  }

  return `
    <div class="activity-item">
      <div class="activity-indicator ${indicador}"></div>

      <div class="activity-content">
        <h3>${titulo}</h3>
        <p>${disciplina}</p>
        <span>Prazo: ${formatarData(dataLimite)}</span>
      </div>

      <span class="status ${classeStatus}">${status}</span>
    </div>
  `;
}

function renderizarLembrete(
  lembrete: DadosLembrete,
  workspaces: Workspace[],
): string {
  const titulo = escaparHTML(lembrete.titulo);
  const descricao = escaparHTML(lembrete.descricao);

  const disciplina = escaparHTML(
    obterNomeWorkspace(workspaces, lembrete.workspaceId),
  );

  return `
    <div class="reminder-item">
      <span class="reminder-symbol">✦</span>

      <div>
        <h3>${titulo}</h3>
        <p>${descricao}</p>
        <span>${disciplina}</span>
      </div>
    </div>
  `;
}

export function renderDashboard(): string {
  const workspaces = carregarWorkspaces();
  const atividades = carregarAtividades();
  const lembretes = carregarLembretesFixados();

  const totalAtividades = atividades.length;

  const atividadesPendentes = atividades.filter((atividade) =>
    atividade.estaPendente(),
  );

  const atividadesConcluidas = atividades.filter(
    (atividade) => !atividade.estaPendente(),
  );

  const atividadesAtrasadas = atividades.filter((atividade) =>
    atividade.verificarSeAtrasada(),
  );

  const percentualConclusao =
    totalAtividades === 0
      ? 0
      : Math.round((atividadesConcluidas.length / totalAtividades) * 100);

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const limiteSemana = new Date(hoje);
  limiteSemana.setDate(limiteSemana.getDate() + 7);

  const proximasAtividades = atividades
    .filter((atividade) => {
      if (!atividade.estaPendente()) return false;

      const prazo = new Date(atividade.getDataLimite());
      prazo.setHours(0, 0, 0, 0);

      return prazo >= hoje && prazo <= limiteSemana;
    })
    .sort((a, b) => a.getDataLimite().getTime() - b.getDataLimite().getTime());

  const atividadesExibidas = proximasAtividades
    .slice(0, 5)
    .map((atividade) => renderizarAtividade(atividade, workspaces))
    .join("");

  const lembretesExibidos = lembretes
    .slice(0, 5)
    .map((lembrete) => renderizarLembrete(lembrete, workspaces))
    .join("");

  const dataAtual = hoje.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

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
            <a href="#" class="active" data-page="dashboard">
              <span class="menu-icon">▦</span>
              Dashboard
            </a>

            <a href="#" data-page="disciplinas">
              <span class="menu-icon">▤</span>
              Disciplinas
            </a>

            <a href="#" data-page="atividades">
              <span class="menu-icon">☷</span>
              Atividades
            </a>

            <a href="#" data-page="lembretes">
              <span class="menu-icon">♧</span>
              Lembretes
            </a>
          </nav>
        </div>

        <div class="sidebar-footer">
          <div class="profile-avatar">A</div>
          <div>
            <strong>Meu espaço</strong>
            <span>Estudante</span>
          </div>
        </div>
      </aside>

      <main class="main-content">

        <header class="dashboard-header">
          <div>
            <span class="welcome-label">SEU ESPAÇO ACADÊMICO</span>
            <h1>Olá! Seja bem-vindo 👋</h1>
            <p>Organize seus estudos e acompanhe seu progresso.</p>
          </div>

          <div class="header-date">
            <span>HOJE</span>
            <strong>${dataAtual}</strong>
          </div>
        </header>

        <section class="dashboard-intro">
          <div>
            <span class="intro-label">ACADEMIAFLOW</span>
            <h2>Seus objetivos começam com organização.</h2>
            <p>
              Acompanhe suas atividades, organize suas disciplinas
              e mantenha seus compromissos em dia.
            </p>
          </div>

          <div class="intro-decoration">
            <span>✦</span>
            <span>✧</span>
            <span>✦</span>
          </div>
        </section>

        <section class="dashboard-section">
          <div class="section-heading">
            <div>
              <h2>Visão geral</h2>
              <p>Acompanhe sua situação acadêmica.</p>
            </div>
          </div>

          <div class="stats">

            <div class="stat-card">
              <div class="stat-top">
                <span class="stat-icon blue">▤</span>
                <span class="stat-description">Geral</span>
              </div>
              <p class="stat-value">${totalAtividades}</p>
              <h3>Total de atividades</h3>
            </div>

            <div class="stat-card">
              <div class="stat-top">
                <span class="stat-icon orange">◷</span>
                <span class="stat-description">Em andamento</span>
              </div>
              <p class="stat-value">${atividadesPendentes.length}</p>
              <h3>Pendentes</h3>
            </div>

            <div class="stat-card">
              <div class="stat-top">
                <span class="stat-icon green">✓</span>
                <span class="stat-description">Finalizadas</span>
              </div>
              <p class="stat-value">${atividadesConcluidas.length}</p>
              <h3>Concluídas</h3>
            </div>

            <div class="stat-card">
              <div class="stat-top">
                <span class="stat-icon red">!</span>
                <span class="stat-description">Atenção</span>
              </div>
              <p class="stat-value">${atividadesAtrasadas.length}</p>
              <h3>Atrasadas</h3>
            </div>

          </div>
        </section>

        <section class="dashboard-section">
          <div class="section-heading">
            <div>
              <h2>Seu progresso</h2>
              <p>Percentual de atividades concluídas.</p>
            </div>
          </div>

          <div class="dashboard-progress">
            <div>
              <strong>${percentualConclusao}%</strong>
              <span>${atividadesConcluidas.length} de ${totalAtividades} atividades concluídas</span>
            </div>

            <div class="progress-track">
              <div
                class="progress-fill"
                style="width: ${percentualConclusao}%"
              ></div>
            </div>

            <p>${workspaces.length} disciplina(s) cadastrada(s).</p>
          </div>
        </section>

        <div class="dashboard-bottom">

          <section class="activities dashboard-panel">
            <div class="panel-heading">
              <div>
                <h2>Próximas atividades</h2>
                <p>Seus prazos nos próximos sete dias.</p>
              </div>

              <a href="#" data-page="atividades">Ver atividades →</a>
            </div>

            ${
              atividadesExibidas ||
              `<div class="empty-state">
                <p>Você não possui atividades pendentes com prazo nos próximos sete dias.</p>
              </div>`
            }
          </section>

          <section class="reminders dashboard-panel">
            <div class="panel-heading">
              <div>
                <h2>Lembretes fixados</h2>
                <p>Seus lembretes importantes.</p>
              </div>

              <a href="#" data-page="lembretes">Ver todos →</a>
            </div>

            ${
              lembretesExibidos ||
              `<div class="empty-state">
                <p>Você ainda não possui lembretes fixados.</p>
              </div>`
            }

            <div class="reminder-tip">
              <span>💡</span>
              <p>
                Mantenha seus lembretes atualizados para organizar
                melhor seus compromissos.
              </p>
            </div>
          </section>

        </div>

        <footer class="dashboard-footer">
          <span>AcademiaFlow</span>
          <span>Organize seus estudos. Conquiste seus objetivos.</span>
        </footer>

      </main>
    </div>
  `;
}
