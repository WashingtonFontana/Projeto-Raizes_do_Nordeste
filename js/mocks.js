// Unidades fictícias, com horário, endereço e produtos indisponíveis em cada local.
export const units = [
  { id: "recife", name: "Recife · Casa Amarela", 
    address: "Av. Norte, 1540 · Recife, PE", 
    hours: "Aberta até 20h", 
    unavailable: [] 
},
  { id: "olinda", 
    name: "Olinda · Carmo", 
    address: "Rua do Amparo, 82 · Olinda, PE", 
    hours: "Aberta até 19h", 
    unavailable: ["cus-carne", "combo-familia"] 
},
  { id: "campina", 
    name: "Campina Grande · Centro", 
    address: "Rua Maciel Pinheiro, 240 · Campina Grande, PB", 
    hours: "Aberta até 21h", 
    unavailable: ["tapioca-camarao", "suco-caja"] 
}
];

// Catálogo fictício de produtos, com categoria, descrição, preço, etiquetas e opções.
export const products = [
  { id: "cus-queijo", 
    name: "Cuscuz com queijo coalho", 
    category: "Cuscuz", 
    description: "Cuscuz de milho, queijo coalho dourado e manteiga de garrafa.", 
    price: 18.9, 
    badges: ["Mais pedido"], 
    options: ["Manteiga de garrafa", "Sem manteiga"] 
},
  { id: "cus-carne", 
    name: "Cuscuz com carne de sol", 
    category: "Cuscuz", 
    description: "Carne de sol desfiada, cebola roxa e queijo coalho.", 
    price: 25.9, 
    badges: [], 
    options: ["Com queijo", "Sem queijo"] 
},
  { id: "tap-carne", 
    name: "Tapioca de carne de sol", 
    category: "Tapiocas", 
    description: "Carne de sol desfiada, queijo coalho e cheiro-verde.", 
    price: 24.9, 
    badges: [], 
    options: ["Massa tradicional", "Massa com chia"] 
},
  { id: "tapioca-camarao", 
    name: "Tapioca de camarão", 
    category: "Tapiocas", 
    description: "Camarão refogado, queijo cremoso e coentro opcional.", 
    price: 29.9, 
    badges: ["Regional"], 
    options: ["Com coentro", "Sem coentro"] 
},
  { id: "bolo-macaxeira", 
    name: "Bolo de macaxeira", 
    category: "Doces", 
    description: "Fatia cremosa assada com coco fresco.", 
    price: 10.5, 
    badges: [], 
    options: ["Fatia tradicional"] 
},
  { id: "cafe-coado", 
    name: "Café coado na hora", 
    category: "Bebidas", 
    description: "Café brasileiro de torra média, servido fresquinho.", 
    price: 7.5, 
    badges: [], 
    options: ["Sem açúcar", "Açúcar à parte"] 
},
  { id: "cus-junino", 
    name: "Cuscuz junino", 
    category: "Sazonais", 
    description: "Edição de São João com milho verde e queijo coalho.", 
    price: 21.9, 
    badges: ["Edição junina"], 
    options: ["Tradicional"] 
},
  { id: "suco-caja", 
    name: "Suco de cajá", 
    category: "Bebidas", 
    description: "Polpa regional e água, preparado sem conservantes.", 
    price: 9.9, 
    badges: [], 
    options: ["Sem açúcar", "Pouco açúcar"] 
},
  { id: "combo-familia", 
    name: "Mesa nordestina", 
    category: "Combos", 
    description: "Cuscuz, tapioca, bolo de macaxeira e dois cafés.", 
    price: 54.9, 
    badges: ["Economize R$ 8"], 
    options: ["Serve 2 pessoas"] }
];

// Recompensas com o custo de resgaste em pontos e a descrição do benefício.
export const rewards = [
  { id: "coffee", 
    name: "Café coado", 
    points: 120, 
    copy: "Um café coado na hora, por nossa conta." 
},
  { id: "cake", 
    name: "Bolo de macaxeira", 
    points: 220, 
    copy: "Uma fatia cremosa para adoçar o dia." 
},
  { id: "discount", 
    name: "R$ 15 de desconto", 
    points: 400, 
    copy: "Válido em pedidos acima de R$ 45." 
}
];

// Define a ordem das etapas na linha do tempo de acompanhamento.
export const orderSteps = ["Recebido", "Pagamento confirmado", "Em preparo", "Pronto para retirada", "Retirado"];

// Pedidos fictícios usados para ilustrar a fila e as ações de cozinha.
export const kitchenTickets = [
  { id: "1048", 
    time: "08:42", 
    status: "Novo", 
    items: ["1× Cuscuz com queijo", "1× Café coado"] 
},
  { id: "1047", 
    time: "08:38", 
    status: "Em preparo", 
    items: ["2× Tapioca de carne de sol", "1× Suco de cajá"] 
},
  { id: "1046", 
    time: "08:31", 
    status: "Pronto", 
    items: ["1× Mesa nordestina"] 
}
];

// Indicadores de exemplo exibidos no painel gerencial.
export const managementMetrics = [
  { label: "Vendas hoje", 
    value: "R$ 8.420", 
    detail: "+ 8,2% vs. terça passada" 
},
  { label: "Pedidos concluídos", 
    value: "186", 
    detail: "Tempo médio: 18 min" 
},
  { label: "Produto mais pedido", 
    value: "Cuscuz", 
    detail: "42% dos pedidos" 
}
];

// Registros fictícios que ilustram a auditoria de operações sensíveis.
export const auditEntries = [
  { time: "08:35", 
    operation: "Desconto manual · 10%", 
    responsible: "Gerente 02", 
    reason: "Campanha local" 
},
  { time: "08:12", 
    operation: "Cancelamento #1039", 
    responsible: "Atendente 05", 
    reason: "Item indisponível" 
},
  { time: "07:58", 
    operation: "Ajuste de estoque", 
    responsible: "Gerente 02", 
    reason: "Contagem de abertura" 
}
];
