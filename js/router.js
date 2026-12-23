import { renderOperations } from "./operations.js";
import { renderOrder, renderRewards } from "./orders-loyalty.js";
import { state } from "./store.js";
import { $$ } from "./interface-helpers.js";
import { updateCart } from "./cart-checkout.js";

// Associa as telas da SPA aos fragmentos de URL usados nos links diretos.
const routeByView = new Map([
  ["menu", "#/cardapio"],
  ["orders", "#/pedidos"],
  ["loyalty", "#/fidelidade"],
  ["about", "#/sobre"],
  ["operations", "#/operacao"]
]);

// Inverte a associação para localizar a tela a partir da URL.
const viewByRoute = new Map([...routeByView].map(([view, route]) => [route, view]));

// Indica quais telas precisam atualizar o conteúdo dinâmico quando são abertas.
const renderByView = {
  orders: renderOrder,
  loyalty: renderRewards,
  operations: renderOperations
};

// Mostra a tela solicitada, sinaliza a navegação ativa e atualiza a cesta.
function renderView(view, scrollToTop) {
  state.currentView = view;
  $$(".app-view").forEach(section => {
    section.hidden = section.dataset.view !== view;
  });
  $$("nav [data-view-link], #operationsAccess").forEach(link => {
    if (link.dataset.viewLink === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  renderByView[view]?.();
  updateCart();
  if (scrollToTop) window.scrollTo({ top: 0 });
}

// Resolve a URL atual e encaminha fragmentos de rota desconhecidos ao cardápio.
function renderLocation() {
  const hash = window.location.hash;
  if (hash === "#conteudo") return;

  // Trata o atalho para a seção do cardápio separadamente das rotas da SPA.
  if (hash === "#cardapio") {
    if (state.currentView !== "menu") {
      renderView("menu", false);
      document.getElementById("cardapio").scrollIntoView();
    }
    return;
  }

  const view = viewByRoute.get(hash);
  if (hash && !view) window.history.replaceState(null, "", routeByView.get("menu"));
  renderView(view ?? "menu", Boolean(hash));
}

// Aplica a rota inicial e acompanha alterações de endereço, inclusive Voltar e Avançar.
export function startRouter() {
  window.addEventListener("hashchange", renderLocation);
  // O atalho de acessibilidade desloca o foco para o conteúdo principal sem trocar de página.
  document.querySelector(".skip-link").addEventListener("click", event => {
    event.preventDefault();
    const main = document.getElementById("conteudo");
    main.focus();
    main.scrollIntoView();
  });
  renderLocation();
}

// Registra a rota no histórico quando ela muda e exibe a tela correspondente.
export function switchView(view) {
  const route = routeByView.get(view);
  if (!route) return;
  if (window.location.hash !== route) window.history.pushState(null, "", route);
  renderView(view, true);
}
