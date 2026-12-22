import { orderSteps, rewards, units } from "./mocks.js";
import { persist, state } from "./store.js";
import { $, money, showToast } from "./interface-helpers.js";

// Mostra o pedido atual com unidade, total, situação e linha do tempo de retirada.
export function renderOrder() {
    const container = $("#orderContent");
    const order = state.order;
    // Quando ainda não há pedido, oferece um caminho de volta ao cardápio.
    if (!order) {
        container.innerHTML = '<div class="empty-state"><h2>Nenhum pedido em andamento</h2><p>Quando você concluir uma compra, o acompanhamento aparecerá aqui.</p><button class="button button-primary" type="button" data-view-link="menu">Explorar cardápio</button></div>';
        return;
    }
    const unit = units.find(item => item.id === order.unitId);
    const statusTitle = order.canceled ? "Cancelado" : orderSteps[order.statusIndex];
    const actions = order.canceled ? '<p class="tag muted">Pedido cancelado e registrado para auditoria</p>' : order.statusIndex < orderSteps.length - 1 ? `<div class="checkout-actions"><button class="button button-secondary" type="button" data-cancel-order>Simular cancelamento</button><button class="button button-primary" type="button" data-advance-order>Simular próxima etapa</button></div>` : '<p class="tag">Pedido concluído</p>';
    container.innerHTML = `<article class="order-card"><header><div><p class="eyebrow" id="orderReference"></p><h2>
    ${statusTitle}</h2></div><span class="tag">Retirada</span></header><div class="order-meta"><span>
    ${unit.name}</span><span>${new Date(order.createdAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span><strong>
    ${money(order.total)}</strong></div><div class="timeline">
    ${orderSteps.map((step, index) => `<div class="timeline-step ${!order.canceled && index < order.statusIndex ? "done" : !order.canceled && index === order.statusIndex ? "current" : ""}"><i>
    ${!order.canceled && index <= order.statusIndex ? "✓" : index + 1}</i><div><strong>${step}</strong><span>${order.canceled ? "Interrompido" : index === order.statusIndex ? "Etapa atual" : index < order.statusIndex ? "Concluída" : "Aguardando"}</span></div></div>`).join("")}${order.canceled ? '<div class="timeline-step current"><i>!</i><div><strong>Cancelado</strong><span>Operação sensível registrada</span></div></div>' : ""}</div>
    ${actions}</article>`;
    container.querySelector("#orderReference").textContent = `PEDIDO #${order.id}`;
}

// Atualiza o saldo e libera o botão de resgate apenas quando há pontos suficientes.
export function renderRewards() {
    $("#pointsBalance").textContent = state.points;
    $("#rewardGrid").innerHTML = rewards.map(reward => `<article class="reward-card"><span class="tag">
        ${reward.points} pontos</span><h3>
        ${reward.name}</h3><p>
        ${reward.copy}</p><button class="button 
        ${state.points >= reward.points ? "button-primary" : "button-secondary"}" type="button" data-reward="
        ${reward.id}" ${state.points >= reward.points ? "" : "disabled"}>
        ${state.points >= reward.points ? "Resgatar" : "Pontos insuficientes"}</button></article>`).join("");
}

// Valida a recompensa e o saldo, desconta os pontos e confirma o resgaste.
export function redeemReward(id) {
    const reward = rewards.find(item => item.id === id);
    if (!reward || state.points < reward.points) return;
    state.points -= reward.points;
    persist();
    renderRewards();
    showToast(`${reward.name} resgatado. Benefício simulado disponível.`);
}
