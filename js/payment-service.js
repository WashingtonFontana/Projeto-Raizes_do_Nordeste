// Lista os resultados que o provedor de pagamento simulado pode devolver.
const supportedScenarios = new Set(["approved", "denied", "expired", "timeout", "error"]);

// Gera a chave usada para identificar cada tentativa de pagamento no protótipo.
export function createAttemptKey() {
  return `attempt-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Devolve o cenário após um atraso simulado, maior no caso de timeout.
export function requestMockPayment(scenario) {
  const result = supportedScenarios.has(scenario) ? scenario : "error";
  const delay = result === "timeout" ? 1600 : 950;

  return new Promise(resolve => {
    setTimeout(() => resolve(result), delay);
  });
}
