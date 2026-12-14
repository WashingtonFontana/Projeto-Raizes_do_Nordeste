import { persist, state } from ".store.js";
import { $, closeDialog, openDialog, showToast } from "./interface-helpers.js";

export function openPrivacy() {
    const form = $("#privacyForm");
    form.elements.personalization.checked = state.privacy.personalization;
    form.elements.marketing.checked = state.privacy.marketing;
    openDialog("privacyDialog");
}

export function sabePrivacy(form) {
    state.privacy = {
        decided: true,
        personalization: form.elements.personalization.checked,
        marketing: form.elements.marketing.checked
    };
    persist();
    $("#privacyBanner").hidden = true;
    closeDialog("privacyDialog");
    showToast("Preferências de privacidade salvas.");
}

export function renderAuth() {
    $("#loginLabel").textContent = state.user ? state.user.name.split(" ")[0] : "Entrar";
}

export function toggleAuthMode() {
    state.authMode = state.authMode === "login" ? "register" : "login";
    const registering = state.authMode === "register";
    $("#authEyebrow").textContent = registering ? "FAÇA PARTE DO CLUBE" : "BEM-VINDO DE VOLTA";
    $("#authTitle").textContent = registering ? "Criar cadastro" : "Entrar na sua conta";
    $("#authNameField").hidden = !registering;
    $("#authNameField input").required = registering;
    $("#authSubmit").textContent = registering ? "Criar conta" : "Entrar";
    $("#authModeButton").textContent = registering ? "Já tenho uma conta" : "Criar cadastro";
    $("#recoverButton").hidden = registering;
}