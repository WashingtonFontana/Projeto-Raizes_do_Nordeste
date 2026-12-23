// Retorna o primeiro elemento que corresponde ao seletor CSS.
export const $ = selector => document.querySelector(selector);
// Retorna todos os elementos que correspondem ao seletor em um array.
export const $$ = selector => [...document.querySelectorAll(selector)];
// Formata um valor numérico em reais no padrão brasileiro.
export const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Exibe um aviso temporário e reinicia o prazo de exibição quando chega outra mensagem.
export function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

// Abre o diálogo nativo indicado pelo ID quando ele ainda está fechado.
export function openDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog && !dialog.open) dialog.showModal();
}

// Fecha o diálogo indicado pelo ID quando ele está aberto.
export function closeDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog?.open) dialog.close();
}
