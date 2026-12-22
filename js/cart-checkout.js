// Gerencia a cesta, as etapas de finalização e o resultado do pagamento.
import { createAttemptKey, requestMockPayment } from "./payment-service.js";
import { cartTotals, currentUnit, findProduct, persist, state } from "./store.js";
import { $, $$, closeDialog, money, openDialog } from "./interface-helpers.js";
import { renderOrder, renderRewards } from "./orders-loyalty.js";

// Atualiza a contagem de itens, o valor total e a visibilidade do atalho da cesta.
export function updateCart() {
    const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const { total } = cartTotals();
    $("#cartCount").textContent = count;
    $("#cartDockCount").textContent = `${count} ${count === 1 ? "item" : "itens"}`;
    $("#cartDockTotal").textContent = money(total);
    $("#cartDock").hidden = count === 0 || state.currentView !== "menu";
}

// Mostrra o estado vazio ou as linhas da cesta com controles de quiantidade, remoção e total.
export function renderCart() {
    const container = $("#cartContent");
    if (!state.cart.length) {
        container.innerHTML = '<div class="empty-state"><h2>Sua cesta está vazia</h2><p>Escolha um sabor do cardápio para começar.</p><button class="button button-primary" type="button" data-close="cartDialog">Ver cardápio</button></div>';
        return;
    }
    const { subtotal, discount, total } = cartTotals();
    container.innerHTML = `<div>${state.cart.map((line, index) => {
        const product = findProduct(line.id);
        return `<article class="cart-line"><div><h3>${product.name}</h3><p data-line-option></p><strong>${money(product.price * line.quantity)}</strong><button class="text-button" type="button" data-remove-line="${index}">Remover</button></div><div class="quantity-control"><button type="button" data-line-qty="${index}:-1" aria-label="Diminuir ${product.name}">−</button><b>${line.quantity}</b><button type="button" data-line-qty="${index}:1" aria-label="Aumentar ${product.name}">+</button></div></article>`;
    }).join("")}</div><div class="summary"><p><span>Subtotal</span><strong>${money(subtotal)}</strong></p><p><span>Desconto automático</span><strong>− ${money(discount)}</strong></p><p class="total"><span>Total</span><strong>${money(total)}</strong></p><small>Pagamento solicitado a um provedor externo simulado.</small></div><button class="button button-primary full" type="button" data-checkout>Continuar para identificação</button>`;
    // Insere a opção salva de cada item como texto, fora do HTML gerado.
    container.querySelectorAll("[data-line-option]").forEach((label, index) => {
        label.textContent = state.cart[index].option;
    });
}

// Altera a quantidade de uma linha removendo-a ao chegar a zero e salva a cesta.
export function changeLineQuantity(index, change) {
    const line = state.cart[index];
    if (!line) return;
    line.quantity += change;
    if (line.quantity <= 0) state.cart.splice(index, 1);
    persist();
    renderCart();
    updateCart();
}

// Inicia a identificação para uma cesta com itens e reinicia o estado do pagamento.
export function startCheckout() {
    if (!state.cart.length) return;
    state.checkoutStep = 1;
    state.payment = { processing: false, result: null, attemptKey: null };
    closeDialog("cartDialog");
    renderCheckout();
    openDialog("checkoutDialog");
}

// Marca como ativas as etapas já alcançadas no indicador de progresso.
function setStepper(step) {
    $$(".stepper span").forEach((item, index) => item.classList.toggle("active", index < step));
}

// Exibe a identificação, a revisão do pedido ou a etapa de pagamento conforme o progresso.
export function renderCheckout() {
    setStepper(state.checkoutStep);
    const container = $("#checkoutContent");
    if (state.checkoutStep === 1) {
        container.innerHTML = `<form class="checkout-form" id="identityForm"><p class="modal-copy">Solicitamos somente os dados necessários para identificar a retirada.</p><div class="form-grid"><label>Nome para retirada<input name="name" required autocomplete="name"></label><label>Celular fictício<input name="phone" required inputmode="tel" aria-describedby="phoneHelp"><small id="phoneHelp">Usado apenas neste fluxo local.</small></label></div><div class="checkout-actions"><button class="button button-secondary" type="button" data-back-cart>Voltar à cesta</button><button class="button button-primary" type="submit">Revisar pedido</button></div></form>`;
        // Reaproveita os dados disponíveis.
        const { elements } = container.querySelector("#identityForm");
        elements.name.value = state.checkoutData.name || state.user?.name || "";
        elements.phone.value = state.checkoutData.phone || "(81) 99999-0000";
        return;
    }
    if (state.checkoutStep === 2) {
        const totals = cartTotals();
        container.innerHTML = `<form class="checkout-form" id="reviewForm"><div class="review-box"><h3>Retirada</h3><p><span>Unidade</span><strong>${currentUnit().name}</strong></p><p><span>Cliente</span><strong id="reviewCustomer"></strong></p></div><div class="review-box"><h3>Itens</h3>${state.cart.map(line => `<p><span>${line.quantity}× ${findProduct(line.id).name}</span><strong>${money(findProduct(line.id).price * line.quantity)}</strong></p>`).join("")}<p><span>Desconto</span><strong>− ${money(totals.discount)}</strong></p><p><span>Total</span><strong>${money(totals.total)}</strong></p></div><label class="consent-row"><span><strong>Li o aviso de privacidade</strong><small>Entendo o uso dos dados estritamente necessários para processar o pedido.</small></span><input type="checkbox" name="privacyNotice" required></label><p class="modal-copy">Marketing e personalização permanecem opcionais e não impedem a compra.</p><div class="checkout-actions"><button class="button button-secondary" type="button" data-checkout-step="1">Voltar</button><button class="button button-primary" type="submit">Ir para pagamento</button></div></form>`;
        container.querySelector("#reviewCustomer").textContent = state.checkoutData.name;
        return;
    }
    renderPayment();
}

// Exibe a opção de iniciar a simulação, o processamento ou o retorno da tentativa.
export function renderPayment() {
    const container = $("#checkoutContent");
    const total = cartTotals().total;
    if (state.payment.processing) {
        container.innerHTML = `<div class="payment-status"><div class="spinner" aria-hidden="true"></div><h3>Processando com segurança</h3><p>Aguardando o retorno do serviço externo simulado. Não feche esta janela.</p><strong>${money(total)}</strong></div>`;
        return;
    }
    // Explica o retorno e oferece acompanhamento ou uma nova tentativa.
    if (state.payment.result) {
        const approved = state.payment.result === "approved";
        const labels = { denied: ["Pagamento negado", "O provedor não autorizou a solicitação."], expired: ["Solicitação expirada", "O tempo para confirmação terminou."], timeout: ["Sem resposta do provedor", "Seu pedido não foi confirmado. Tente novamente com segurança."], error: ["Erro de comunicação", "O serviço está temporariamente indisponível."] };
        const [title, copy] = approved ? ["Pagamento aprovado", "Pedido confirmado e enviado para a unidade."] : labels[state.payment.result];
        container.innerHTML = `<div class="payment-status ${approved ? "" : "error"}"><div class="status-mark" aria-hidden="true">${approved ? "✓" : "!"}</div><h3>${title}</h3><p>${copy}</p>${approved ? '<button class="button button-primary" type="button" data-view-order>Acompanhar pedido</button>' : '<button class="button button-primary" type="button" data-retry-payment>Tentar novamente</button>'}</div>`;
        return;
    }
    container.innerHTML = `<form class="checkout-form" id="paymentForm"><div class="review-box"><h3>Aguardando pagamento</h3><p>Escolha um cenário para iniciar a solicitação ao serviço externo simulado.</p><p><span>Total da solicitação</span><strong>${money(total)}</strong></p><p><span>Dados financeiros</span><strong>Não coletados</strong></p></div><label>Cenário de demonstração<select name="scenario"><option value="approved">Aprovação</option><option value="denied">Negativa</option><option value="expired">Expiração</option><option value="timeout">Timeout</option><option value="error">Erro temporário</option></select></label><p class="modal-copy">Este seletor existe apenas para permitir a validação controlada dos estados da interface.</p><div class="checkout-actions"><button class="button button-secondary" type="button" data-checkout-step="2">Voltar</button><button class="button button-primary" type="submit">Solicitar pagamento · ${money(total)}</button></div></form>`;
}

// Envia a solicitação simulada, impede envios simultâneos e atualiza a interface com o retorno.
export async function processPayment(scenario) {
    if (state.payment.processing) return;
    state.payment.processing = true;
    state.payment.result = null;
    state.payment.attemptKey = state.payment.attemptKey || createAttemptKey();
    renderPayment();

    const result = await requestMockPayment(scenario);
    state.payment.processing = false;
    state.payment.result = result;
    // Só cria o pedido se sua chave ainda não estiver associada ao pedido atual.
    const isNewApprovedAttempt = result === "approved" && state.order?.paymentAttemptKey !== state.payment.attemptKey;
    if (isNewApprovedAttempt) createOrder();
    renderPayment();
}

// Registra o pedido aprovado, credita os pontos e esvazia a cesta.
function createOrder() {
    const totals = cartTotals();
    // Copia as linhas da cesta para que futuras edições não alterem os itens do pedido.
    state.order = {
        id: `RDN-${String(Date.now()).slice(-4)}`,
        createdAt: new Date().toISOString(),
        unitId: state.unitId,
        customer: state.checkoutData.name,
        items: state.cart.map(line => ({ ...line })),
        total: totals.total,
        statusIndex: 1,
        paymentAttemptKey: state.payment.attemptKey
    };
    state.points += Math.floor(totals.total);
    state.cart = [];
    persist();
    updateCart();
    renderOrder();
    renderRewards();
}
