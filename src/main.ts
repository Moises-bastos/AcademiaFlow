import "./styles/global.css";
import "./presentation/dashboard/Dashboard.css";
import "./presentation/disciplinas/Disciplinas.css";
import "./presentation/lembretes/Lembretes.css";
import "./presentation/atividades/Atividades.css";

import { renderDashboard } from "./presentation/dashboard/Dashboard";

import {
  renderLembretes,
  configurarLembretes,
} from "./presentation/lembretes/Lembretes";

import {
  renderDisciplinas,
  configurarDisciplinas,
} from "./presentation/disciplinas/Disciplinas";

import {
  renderAtividades,
  configurarAtividades,
} from "./presentation/atividades/Atividades";

const app = document.querySelector<HTMLDivElement>("#app");

function navegar(pagina: string): void {
  if (!app) return;

  if (pagina === "lembretes") {
    app.innerHTML = renderLembretes();
    configurarLembretes(() => navegar("lembretes"));
  } else if (pagina === "disciplinas") {
    app.innerHTML = renderDisciplinas();
    configurarDisciplinas(() => navegar("disciplinas"));
  } else if (pagina === "atividades") {
    app.innerHTML = renderAtividades();
    configurarAtividades(() => navegar("atividades"));
  } else {
    app.innerHTML = renderDashboard();
  }

  const links = app.querySelectorAll<HTMLAnchorElement>("[data-page]");

  links.forEach((link) => {
    link.addEventListener("click", (evento) => {
      evento.preventDefault();

      const paginaSelecionada = link.dataset.page;

      if (paginaSelecionada) {
        navegar(paginaSelecionada);
      }
    });
  });
}

navegar("dashboard");
