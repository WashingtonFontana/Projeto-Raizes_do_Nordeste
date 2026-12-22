// Conecta os eventos da página aos módulos de cada área de controle.
"use strict";

import { openPrivacy, renderAuth, savePrivacy, toggleAuthMode } from "./account-privacy.js";
import { addSelectedProduct, openProduct, renderCategories, renderProductDialog, renderProducts, renderUnit, selectUnit } from "./catalog.js";
import { changeLineQuantity, processPayment, renderCart, renderCheckout, renderPayment, startCheckout, updateCart } from "./cart-checkout.js";
import { orderSteps, products, units } from "./mocks.js";
import { renderOperations } from "./operations.js";
import { redeemReward, renderOrder, renderRewards } from "./orders-loyalty.js";
import { startRouter, switchView } from "./router.js";
import { cartTotals, isAvailable, persist, state, storeKey } from "./store.js";
import { $, closeDialog, openDialog, showToast } from "./interface-helpers.js";

// Sincroniza a interface com o estado atual e exibe o aviso de privacidade quando necessário.
function renderAll() {
  renderUnit();
  renderCategories();
  renderProducts();
  updateCart();
  renderOrder();
  renderRewards();
  renderOperations();
  renderAuth();
  $("#privacyBanner").hidden = state.privacy.decided;
}

// Trata cliques por delegação, inclusive nos controles recriados durante a renderização.
document.addEventListener("click", event => {
  // Procura no elemento clicado e nos seus ancestrais os atributos que identificam a ação.
  const viewLink = event.target.closest("[data-view-link]");
  const category = event.target.closest("[data-category]");
  const product = event.target.closest("[data-product]");
  const close = event.target.closest("[data-close]");
  const unit = event.target.closest("[data-unit]");
  const lineQty = event.target.closest("[data-line-qty]");
  const productQty = event.target.closest("[data-product-qty]");
  const reward = event.target.closest("[data-reward]");
  const opsTab = event.target.closest("[data-ops-tab]");

  // Encaminha a navegação para o roteador da SPA.
  if (viewLink) {
    event.preventDefault();
    switchView(viewLink.dataset.viewLink);
  }

  // Atualiza o filtro do cardápio e destaca a categoria escolhida. 
  if (category) {
    state.category = category.dataset.category;
    renderCategories();
    renderProducts();
  }
  if (product) openProduct(product.dataset.product);
  if (close) closeDialog(close.dataset.close);
  if (unit) selectUnit(unit.dataset.unit, renderAll);
  // Separa o índice da linha e o incremento da quantidade gravados no botão.
  if (lineQty) {
    const [index, change] = lineQty.dataset.lineQty.split(":").map(Number);
    changeLineQuantity(index, change);
  }

  // Limita a quantidade no diálogo do produto ao intervalo de 1 a 10.
  if (productQty) {
    state.selectedQuantity = Math.max(1, Math.min(10, state.selectedQuantity + Number(productQty.dataset.productQty)));
    renderProductDialog();
  }

  // Encaminha a inclusão de produto, o início da compra e o retorno à cesta.
  if (reward) redeemReward(reward.dataset.reward);
  if (opsTab) {
    state.operationsTab = opsTab.dataset.opsTab;
    renderOperations();
  }
  if (event.target.closest("[data-confirm-product]")) addSelectedProduct();
  if (event.target.closest("[data-checkout]")) startCheckout();
  if (event.target.closest("[data-back-cart]")) {
    closeDialog("checkoutDialog");
    renderCart();
    openDialog("cartDialog");
  }

  // Limpa a busca no campo e no estado antes de atualizar o catálogo. 
  if (event.target.closest("[data-clear-search]")) {
    state.query = "";
    $("#searchInput").value = "";
    renderProducts();
  }

  // Remove a linha, salva a cesta e recalcula os valores exibidos.
  if (event.target.closest("[data-remove-line]")) {
    state.cart.splice(Number(event.target.closest("[data-remove-line]").dataset.removeLine), 1);
    persist();
    renderCart();
    updateCart();
  }

  // Restaura a etapa solicitada pelo botão de voltar.
  if (event.target.closest("[data-checkout-step]")) {
    state.checkoutStep = Number(event.target.closest("[data-checkout-step]").dataset.checkoutStep);
    renderCheckout();
  }

  // Descarta o resultado e a chave anteriores para permitir outra tentativa.
  if (event.target.closest("[data-retry-payment]")) {
    state.payment = { processing: false, result: null, attemptKey: null };
    renderPayment();
  }

  // Fecha a finalização e abre o acompanhamento do pedido aprovado.
  if (event.target.closest("[data-view-order]")) {
    closeDialog("checkoutDialog");
    switchView("orders");
  }

  // Avança até a última etapa possível.
  if (event.target.closest("[data-advance-order]") && state.order) {
    state.order.statusIndex = Math.min(orderSteps.length - 1, state.order.statusIndex + 1);
    persist();
    renderOrder();
  }

  // Registra o cancelamento e atualiza a linha do tempo.
  if (event.target.closest("[data-cancel-order]") && state.order) {
    state.order.canceled = true;
    persist();
    renderOrder();
    showToast("Cancelamento simulado e registrado para auditoria.");
  }

  // Exibe o retorno da ação na cozinha.
  if (event.target.closest("[data-kitchen-action]")) {
    showToast("Status operacional atualizado apenas nesta demonstração.");
  }
});

// Guarda a opção escolhida no diálogo de personalização do produto.
document.addEventListener("change", event => {
  if (event.target.name === "productOption") state.selectedOption = event.target.value;
});

// Processa os formulários e evita o enviom convencional da página.
document.addEventListener("submit", event => {
  event.preventDefault();
  // Cria a identificação local e usa o inicio do e-mail como nome quando o campo está vazio.
  if (event.target.id === "authForm") {
    const data = new FormData(event.target);
    const fallbackName = data.get("email").split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, char => char.toUpperCase());
    state.user = { name: data.get("name") || fallbackName, email: data.get("email") };
    const action = state.authMode === "register" ? "Cadastro criado" : "Acesso realizado";
    persist();
    renderAuth();
    closeDialog("authDialog");
    showToast(`${action} com sucesso nesta simulação.`);
  }

  // Guarda os dados de retirada e avança para a revisão.
  if (event.target.id === "identityForm") {
    const data = new FormData(event.target);
    state.checkoutData = { name: data.get("name"), phone: data.get("phone") };
    persist();
    state.checkoutStep = 2;
    renderCheckout();
  }

  // Avança da revisão para o pagamento.
  if (event.target.id === "reviewForm") {
    state.checkoutStep = 3;
    renderCheckout();
  }
  // Delega o pagamento e o registro das preferências aos módulos responsáveis.
  if (event.target.id === "paymentForm") processPayment(new FormData(event.target).get("scenario"));
  if (event.target.id === "privacyForm") savePrivacy(event.target);
});

// Atualiza os resultados enquanto o usuário digita.
$("#searchInput").addEventListener("input", event => {
  state.query = event.target.value.trim().toLocaleLowerCase("pt-BR");
  renderProducts();
});

// Abre o mesmo seletor de unidades pelo cabeçalho ou pela barra móvel.
$("#unitPicker").addEventListener("click", () => openDialog("unitDialog"));
$("#unitPickerMobile").addEventListener("click", () => openDialog("unitDialog"));
$("#loginButton").addEventListener("click", () => {
  if (state.user) {
    state.user = null;
    persist();
    renderAuth();
    showToast("Sessão encerrada.");
  } else {
    openDialog("authDialog");
  }
});

// Atualiza a cesta antes de abri-la pelo cabeçalho ou pelo atalho móvel.
$("#cartButton").addEventListener("click", () => {
  renderCart();
  openDialog("cartDialog");
});
$("#cartDockButton").addEventListener("click", () => {
  renderCart();
  openDialog("cartDialog");
});

// Abre as preferências pelo rodapé ou pelo aviso de privacidade.
$("#privacyButton").addEventListener("click", openPrivacy);
$("#privacyCustomize").addEventListener("click", openPrivacy);
// Salva a escolha de manter apenas o armazenamento essencial e dispensa o aviso.
$("#privacyEssential").addEventListener("click", () => {
  state.privacy = { decided: true, personalization: false, marketing: false };
  persist();
  $("#privacyBanner").hidden = true;
  showToast("Somente o armazenamento essencial está ativo.");
});

// Conecta os controles de recuperação e de alternância do modo da conta.
$("#recoverButton").addEventListener("click", () => showToast("Link de recuperação simulado. Nenhum e-mail foi enviado."));
$("#authModeButton").addEventListener("click", toggleAuthMode);
// Apaga o registro persistido e restaura os dados de compra, conta e privacidade.
$("#clearDataButton").addEventListener("click", () => {
  localStorage.removeItem(storeKey);
  state.cart = [];
  state.user = null;
  state.order = null;
  state.points = 320;
  state.checkoutData = { name: "", phone: "" };
  state.privacy = { decided: false, personalization: false, marketing: false };
  closeDialog("privacyDialog");
  renderAll();
  showToast("Dados locais do protótipo removidos.");
});

// Mostra o estado e a função selecionada para diagnóstico e testes de integração.
window.__raizesTest = { state, products, units, cartTotals, isAvailable, switchView };

// Prepara a interface e aplica a rota indicada pelo endereço atual.
renderAll();
startRouter();
