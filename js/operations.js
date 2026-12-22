import { auditEntries, kitchenTickets, managementMetrics } from "./mocks.js";
import { state } from "./store.js";
import { $, $$ } from "./interface-helpers.js";

// Marca a aba selecionada e exibe os cartões da cozinha ou dos dados da gerência.
export function renderOperations() {
    $$('[data-ops-tab]').forEach(button => button.setAttribute("aria-selected", String(button.dataset.opsTab === state.operationsTab)));
    const container = $("#operationsContent");
    // Usa os pedidos de exemplo para mostrar itens, horário, status e a ação demonstrativa.
    if (state.operationsTab === "kitchen") {
        container.innerHTML = `<div class="ticket-grid">${kitchenTickets.map(ticket => `<article class="ticket"><header><h3>#RDN-
        ${ticket.id}</h3><span class="tag">
        ${ticket.status}</span></header><ul>
        ${ticket.items.map(item => `<li>${item}</li>`).join("")}</ul><footer><small>Recebido às 
        ${ticket.time}</small><button class="button button-secondary button-small" type="button" data-kitchen-action>
        ${ticket.status === "Pronto" ? "Confirmar retirada" : "Avançar status"}</button></footer></article>`).join("")}</div>`;
        return;
    }
    // Mostra indicadores e registros de auditoria fictícios na aba gerencial.
    container.innerHTML = `<div class="metrics-grid">
    ${managementMetrics.map(metric => `<article class="metric-card"><small>
        ${metric.label}</small><strong>
        ${metric.value}</strong><em>
        ${metric.detail}</em></article>`).join("")}</div><article class="audit-card"><h2 class="content-title">Auditoria de operações sensíveis</h2><table class="audit-table"><thead><tr><th>Horário</th><th>Operação</th><th>Responsável</th><th>Justificativa</th></tr></thead><tbody>
        ${auditEntries.map(entry => `<tr><td>
            ${entry.time}</td><td>
            ${entry.operation}</td><td>
            ${entry.responsible}</td><td>
            ${entry.reason}</td></tr>`).join("")}</tbody></table></article>`;
}
