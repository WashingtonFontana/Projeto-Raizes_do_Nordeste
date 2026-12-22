// Gerencia o cardápio por unidade, os filtros e a escolha de itens.
import { products, units } from "./mocks.js";
import { currentUnit, findProduct, isAvailable, persist, state } from "./store.js";
import { $, closeDialog, money, openDialog, showToast } from "./interface-helpers.js";
import { updateCart } from "./cart-checkout.js";

// Atualiza os rótulos da unidade atual e avisa quais itens sairiam da cesta em cada troca.
export function renderUnit() {
  const unit = currentUnit();
  $("#unitLabel").textContent = unit.name;
  $("#unitLabelMobile").textContent = unit.name;
  $("#unitStatus").textContent = `${unit.hours} · Retirada média em 20–30 min`;
  $("#unitList").innerHTML = units.map(item => {
    const invalidCount = state.cart.filter(line => item.unavailable.includes(line.id)).length;
    return `<button class="unit-option ${item.id === state.unitId ? "selected" : ""}" type="button" data-unit="${item.id}"><span><strong>${item.name}</strong><small>${item.address}</small>${invalidCount ? `<small>${invalidCount} item(ns) da cesta serão removidos</small>` : ""}</span><span>${item.hours}</span></button>`;
  }).join("");
}

// Troca a unidade, remove itens indisponíveis nela e atualiza o cardápio.
export function selectUnit(id, renderAll) {
  const oldCount = state.cart.length;
  state.unitId = id;
  state.cart = state.cart.filter(line => isAvailable(line.id));
  state.category = "Todos";
  persist();
  renderAll();
  closeDialog("unitDialog");
  const removed = oldCount - state.cart.length;
  showToast(removed ? `Unidade alterada. ${removed} item(ns) indisponível(is) foram removidos.` : "Unidade alterada. Cardápio atualizado.");
}

// Monta filtros sem duplicar categorias e sinaliza a opção ativa para tecnologias assistivas.
export function renderCategories() {
  const categories = ["Todos", ...new Set(products.map(product => product.category))];
  $("#categoryList").innerHTML = categories.map(category => `<button class="category-chip" type="button" data-category="${category}" aria-pressed="${state.category === category}">${category}</button>`).join("");
}

// Combina busca e categoria e exibe os produtos com a disponibilidade da unidade.
export function renderProducts() {
  const filtered = products.filter(product => (state.category === "Todos" || product.category === state.category) && `${product.name} ${product.description}`.toLocaleLowerCase("pt-BR").includes(state.query));
  $("#productGrid").innerHTML = filtered.length ? filtered.map(product => {
    // A disponibilidade define se os controles de detalhes e inclusão ficam habilitados.
    const available = isAvailable(product.id);
    return `<article class="product-card ${available ? "" : "is-unavailable"}"><button class="product-art" type="button" data-product="${product.id}" aria-label="Ver detalhes de ${product.name}" ${available ? "" : "disabled"}>${product.category.toUpperCase()}</button><div class="product-content"><div class="product-badges">${product.badges.map(badge => `<span class="tag">${badge}</span>`).join("")}${available ? "" : '<span class="tag muted">Indisponível nesta unidade</span>'}</div><h3>${product.name}</h3><p>${product.description}</p><div class="product-footer"><strong>${money(product.price)}</strong><button class="add-button" type="button" data-product="${product.id}" aria-label="Escolher ${product.name}" ${available ? "" : "disabled"}>+</button></div></div></article>`;
  }).join("") : '<div class="empty-state"><h2>Nada por aqui</h2><p>Nenhum item combina com essa busca. Limpe o termo ou escolha outra categoria.</p><button class="button button-secondary" type="button" data-clear-search>Limpar busca</button></div>';
}

// Valida o produto escolhido, define a quantidade e a opção iniciais e abre o diálogo.
export function openProduct(id) {
  const product = findProduct(id);
  if (!product || !isAvailable(id)) return;
  state.selectedProduct = id;
  state.selectedQuantity = 1;
  state.selectedOption = product.options[0];
  renderProductDialog();
  openDialog("productDialog");
}

// Exibe a descrição, as opções e o preço correspondente à quantidade selecionada.
export function renderProductDialog() {
  const product = findProduct(state.selectedProduct);
  if (!product) return;
  $("#productContent").innerHTML = `<div class="product-hero" role="img" aria-label="Representação de ${product.name}">${product.category.toUpperCase()}</div><div class="product-modal-body"><div class="modal-header"><div><div class="product-badges">${product.badges.map(badge => `<span class="tag">${badge}</span>`).join("")}</div><h2 id="productTitle">${product.name}</h2></div><button class="close-button" type="button" data-close="productDialog" aria-label="Fechar">×</button></div><p>${product.description}</p><fieldset class="option-group"><legend>Escolha uma opção</legend>${product.options.map((option, index) => `<label><span>${option}</span><input type="radio" name="productOption" value="${option}" ${index === 0 ? "checked" : ""}></label>`).join("")}</fieldset><div class="quantity-row"><strong>Quantidade</strong><div class="quantity-control"><button type="button" data-product-qty="-1" aria-label="Diminuir quantidade">−</button><b id="productQuantity">${state.selectedQuantity}</b><button type="button" data-product-qty="1" aria-label="Aumentar quantidade">+</button></div></div><button class="button button-primary full" type="button" data-confirm-product>Adicionar · ${money(product.price * state.selectedQuantity)}</button></div>`;
}

// Soma a quantidade a uma linha com o mesmo produto e opção ou cria uma nova linha.
export function addSelectedProduct() {
  const id = state.selectedProduct;
  const option = state.selectedOption;
  const line = state.cart.find(item => item.id === id && item.option === option);
  if (line) line.quantity += state.selectedQuantity;
  else state.cart.push({ id, option, quantity: state.selectedQuantity });
  persist();
  updateCart();
  closeDialog("productDialog");
  showToast(`${findProduct(id).name} foi adicionado à cesta.`);
}
