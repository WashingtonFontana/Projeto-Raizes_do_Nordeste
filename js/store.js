import { orderSteps, products, units } from "./mocks.js";

// Identifica o registro
export const storeKey = "raizesNordestePrototype";

// Distingue objetos de registro de valores nulos, arrays e tipos primitivos.
const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);

// Aceita apenas texto para campos que serão usados na interface ou nos formulários.
const readText = value => typeof value === "string" ? value : "";

// Mantém somente produtos conhecimentos como opção válida e quantidade inteira positiva. 
function normalizeItems(items) {
  if (!Array.isArray(items)) return [];

  return items.flatMap(item => {
    if (!isRecord(item)) return [];
    const product = products.find(candidate => candidate.id === item.id);
    if (!product?.options.includes(item.option)) return [];
    if (!Number.isSafeInteger(item.quantity) || item.quantity < 1) return [];

    return [{ id: product.id, option: item.option, quantity: item.quantity }];
  });
}

// Restaura o pedido quando a identificação, a data, a unidade, o total e a etapa são válidos.
function normalizeOrder(order) {
  if (!isRecord(order)) return null;

  const id = readText(order.id);
  const createdAt = readText(order.createdAt);
  const unit = units.find(candidate => candidate.id === order.unitId);
  if (!id.trim() || !Number.isFinite(Date.parse(createdAt)) || !unit) return null;
  if (!Number.isFinite(order.total) || order.total < 0) return null;
  if (!Number.isInteger(order.statusIndex) || !orderSteps[order.statusIndex]) return null;

  return {
    id,
    createdAt,
    unitId: unit.id,
    customer: readText(order.customer),
    items: normalizeItems(order.items),
    total: order.total,
    statusIndex: order.statusIndex,
    paymentAttemptKey: readText(order.paymentAttemptKey),
    canceled: order.canceled === true
  };
}

// Valida os dados antigos e preenche os campos ausentes ou inválidos com valores padrão.
export function normalizeStoredState(value) {
  const stored = isRecord(value) ? value : {};
  const unit = units.find(candidate => candidate.id === stored.unitId) ?? units[0];
  const user = isRecord(stored.user) ? stored.user : {};
  const name = readText(user.name);
  const email = readText(user.email);
  const privacy = isRecord(stored.privacy) ? stored.privacy : {};
  const decided = privacy.decided === true;
  const checkoutData = isRecord(stored.checkoutData) ? stored.checkoutData : {};

  return {
    unitId: unit.id,
    cart: normalizeItems(stored.cart).filter(item => !unit.unavailable.includes(item.id)),
    user: name.trim() && email.trim() ? { name, email } : null,
    privacy: {
      decided,
      personalization: decided && privacy.personalization === true,
      marketing: decided && privacy.marketing === true
    },
    order: normalizeOrder(stored.order),
    points: Number.isSafeInteger(stored.points) && stored.points >= 0 ? stored.points : 320,
    checkoutData: { name: readText(checkoutData.name), phone: readText(checkoutData.phone) }
  };
}

// Lê e valida o JSON salvo, aplicando os valores iniciais quando a leitura falha.
function loadStored() {
  try {
    return normalizeStoredState(JSON.parse(localStorage.getItem(storeKey)));
  } catch {
    return normalizeStoredState(null);
  }
}

// Combina os dados restaurados com o estado temporário de navegação e da compra.
export const state = {
  ...loadStored(),
  category: "Todos",
  query: "",
  currentView: "menu",
  operationsTab: "kitchen",
  checkoutStep: 1,
  payment: { processing: false, result: null, attemptKey: null },
  selectedProduct: null,
  selectedQuantity: 1,
  selectedOption: "",
  authMode: "login"
};

// Salva apenas os dados que devem ser recuperados na próxima visita.
export function persist() {
  localStorage.setItem(storeKey, JSON.stringify({
    unitId: state.unitId,
    cart: state.cart,
    user: state.user,
    privacy: state.privacy,
    order: state.order,
    points: state.points,
    checkoutData: state.checkoutData
  }));
}

// Encontra a unidade selecionada pelo seu identificador.
export const currentUnit = () => units.find(unit => unit.id === state.unitId);

// Localiza no catálogo o produto com o identificador informado.
export const findProduct = id => products.find(product => product.id === id);

// Consulta a lista de indisponibilidades da unidade atual para o produto.
export const isAvailable = id => !currentUnit().unavailable.includes(id);

// Soma os preços por quantidade, aplica o desconto de R$6,00 a partir de R$ 60,00 e calcula o total.
export function cartTotals() {
  const subtotal = state.cart.reduce((sum, line) => sum + findProduct(line.id).price * line.quantity, 0);
  const discount = subtotal >= 60 ? 6 : 0;
  return { subtotal, discount, total: subtotal - discount };
}
