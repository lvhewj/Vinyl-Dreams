// =======================================================
// ELEMENTOS E VARIÁVEIS GLOBAIS
// =======================================================

// Modais e Navegação
const abrirLoginBtn = document.getElementById("abrir-login-btn");
const menuCliente = document.getElementById("menu-cliente");
const nomeClienteLink = document.getElementById("nome-cliente-link");
const modalDadosCliente = document.getElementById("modal-dados-cliente");
const btnVerDados = document.getElementById("btn-ver-dados");
const btnLogout = document.getElementById("btn-logout");
const btnFecharDados = document.getElementById("btn-fechar-dados");

// Gêneros
const generosToggle = document.getElementById("generos-toggle"); 

// Carrinho
const botoes = document.querySelectorAll(".adicionar");
const carrinhoBtn = document.getElementById("carrinho-btn");
const modal = document.getElementById("modal-carrinho");
const fechar = document.getElementById("fechar");
const lista = document.getElementById("lista-carrinho");
const totalTxt = document.getElementById("total");
const contador = document.getElementById("contador");
const finalizarBtn = document.getElementById("finalizar");

// Login/Cadastro
const telaLogin = document.getElementById("tela-login");
const loginForm = document.querySelector(".login-form"); 
const btnCancelarLogin = document.getElementById("btn-cancelar-login");
const inputNome = document.getElementById("login-nome");
const mensagemBemVindo = document.getElementById("bem-vindo");

// Filtros
const filtros = document.querySelectorAll(".filtrar");
const mostrarTodos = document.getElementById("mostrar-todos");
const produtos = document.querySelectorAll(".produto");

// Pagamento
const modalPagamento = document.getElementById("modal-pagamento");
const pagamentoTotal = document.getElementById("pagamento-total");
const formaPagamento = document.getElementById("forma-pagamento");
const secPix = document.getElementById("pag-pix");
const secCredito = document.getElementById("pag-credito");
const secDebito = document.getElementById("pag-debito");
const copiarPix = document.getElementById("copiar-pix");
const btnConfirmarPagamento = document.getElementById("btn-confirmar-pagamento");
const btnFecharPagamento = document.getElementById("btn-fechar-pagamento");

// Comprovante
const modalComprovante = document.getElementById("modal-comprovante");
const btnFecharComprovante = document.getElementById("btn-fechar-comprovante");


// ESTADO GLOBAL
let carrinho = []; // Agora armazena { nome, precoUnitario, quantidade }
let usuarioLogado = false;
let dadosCliente = {};


// =======================================================
// FUNÇÕES AUXILIARES
// =======================================================

function abrirPagamento() {
    // Recalcula o total corretamente usando quantidade * precoUnitario
    let total = carrinho.reduce((acc, item) => acc + (item.precoUnitario * item.quantidade), 0);
    pagamentoTotal.textContent = "Total: R$ " + total.toFixed(2);
    modalPagamento.style.display = "block";
}

function mostrarComprovante() {
    const nome = dadosCliente.nome || inputNome.value || "Cliente";
    const valor = pagamentoTotal.textContent.replace("Total: ", "");
    document.getElementById("comp-nome").textContent = nome;
    document.getElementById("comp-valor").textContent = valor;
    const agora = new Date();
    const dataFormatada = agora.toLocaleString("pt-BR");
    document.getElementById("comp-data").textContent = dataFormatada;
    const codigo = "TRX" + Math.floor(Math.random() * 999999999);
    document.getElementById("comp-codigo").textContent = codigo;
    modalComprovante.style.display = "block";
}

// -------------------------------
// ATUALIZAÇÃO DA NAVEGAÇÃO DE LOGIN
// -------------------------------
function atualizarNav() {
    const liAbrirLogin = document.getElementById('abrir-login-btn') ? document.getElementById('abrir-login-btn').closest('li') : null;

    if (liAbrirLogin && menuCliente && nomeClienteLink) {
        if (usuarioLogado) {
            liAbrirLogin.style.display = "none";
            menuCliente.style.display = "block";
            nomeClienteLink.textContent = `Olá, ${dadosCliente.nome.split(' ')[0]} ▼`;
        } else {
            liAbrirLogin.style.display = "block";
            menuCliente.style.display = "none";
        }
    }
}

// -------------------------------
// ATUALIZAR CARRINHO (Função Reescrevida e aprimorada)
// -------------------------------
function atualizarCarrinho() {
    lista.innerHTML = ""; // Limpa a lista existente
    let totalGeral = 0;
    let contadorItens = 0; // Contagem total de discos no carrinho

    carrinho.forEach((item, i) => {
        const subtotal = item.precoUnitario * item.quantidade;
        totalGeral += subtotal;
        contadorItens += item.quantidade;

        const li = document.createElement("li");
        li.classList.add("item-carrinho-li");
        li.innerHTML = `
            <span class="nome-album-carrinho">${item.nome}</span>
            <span class="preco-unitario-carrinho">R$ ${item.precoUnitario.toFixed(2)}</span>
            
            <!-- NOVO: Seletor de Quantidade -->
            <div class="seletor-quantidade">
                <button class="btn-quantidade diminuir" data-index="${i}">-</button>
                <input type="number" class="quantidade-input" value="${item.quantidade}" min="1" data-index="${i}">
                <button class="btn-quantidade aumentar" data-index="${i}">+</button>
            </div>

            <span class="subtotal-item-carrinho">R$ ${subtotal.toFixed(2)}</span>
            <button class="remover" data-index="${i}" aria-label="Remover item">X</button>
        `;
        lista.appendChild(li);
    });

    totalTxt.textContent = `Total: R$ ${totalGeral.toFixed(2)}`;
    contador.textContent = contadorItens;

    // Adiciona LISTENERS para os NOVOS botões de quantidade e remover que acabaram de ser criados
    adicionarListenersQuantidade();
    adicionarListenersRemover();
}

// Função auxiliar para gerenciar os listeners de quantidade (adicionados dinamicamente)
function adicionarListenersQuantidade() {
    document.querySelectorAll('.btn-quantidade.aumentar').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = e.target.dataset.index;
            carrinho[index].quantidade++;
            atualizarCarrinho(); // Renderiza novamente com o novo valor
        });
    });

    document.querySelectorAll('.btn-quantidade.diminuir').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = e.target.dataset.index;
            if (carrinho[index].quantidade > 1) {
                carrinho[index].quantidade--;
                atualizarCarrinho(); // Renderiza novamente com o novo valor
            }
        });
    });
    
    // Listener para input manual (garante que o valor digitado seja válido)
    document.querySelectorAll('.quantidade-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const index = e.target.dataset.index;
            const novaQuantidade = parseInt(e.target.value, 10);
            if (!isNaN(novaQuantidade) && novaQuantidade >= 1) {
                carrinho[index].quantidade = novaQuantidade;
                atualizarCarrinho();
            } else {
                // Se digitou algo inválido, reseta para a quantidade anterior
                e.target.value = carrinho[index].quantidade;
            }
        });
    });
}

// Função auxiliar para gerenciar os listeners de remover (adicionados dinamicamente)
function adicionarListenersRemover() {
    document.querySelectorAll(".remover").forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = parseInt(btn.dataset.index, 10);
            carrinho.splice(idx, 1);
            atualizarCarrinho();
        });
    });
}


// -------------------------------
// FILTRAR POR GÊNERO
// -------------------------------
function filtrarProdutos(genre) {
    produtos.forEach(prod => {
        const g = prod.dataset.genre || "";
        if (g.toLowerCase() === genre.toLowerCase()) {
            prod.style.display = "";
        } else {
            prod.style.display = "none";
        }
    });
    document.getElementById("produtos").scrollIntoView({ behavior: "smooth" });
}


// =======================================================
// LISTENERS DE EVENTOS
// =======================================================

// -------------------------------
// ADICIONAR ITENS (Lógica Atualizada)
// -------------------------------
botoes.forEach(botao => {
    botao.addEventListener("click", () => {
        const nome = botao.dataset.nome;
        const preco = parseFloat(botao.dataset.preco);
        
        const itemExistente = carrinho.find(item => item.nome === nome);

        if (itemExistente) {
            itemExistente.quantidade++;
        } else {
            carrinho.push({ 
                nome: nome, 
                precoUnitario: preco,
                quantidade: 1 
            });
        }
        
        atualizarCarrinho();
    });
});

// -------------------------------
// ABRIR / FECHAR CARRINHO
// -------------------------------
carrinhoBtn.addEventListener("click", () => {
    modal.style.display = "block";
});

fechar.addEventListener("click", () => {
    modal.style.display = "none";
});

// -------------------------------
// FINALIZAR COMPRA
// -------------------------------
finalizarBtn.addEventListener("click", () => {
    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }
    modal.style.display = "none";

    if (!usuarioLogado) {
        telaLogin.style.display = "block";
        return;
    }
    abrirPagamento();
});

// -------------------------------
// 🔑 LÓGICA DO CADASTRO/LOGIN (Submit do Formulário)
// -------------------------------
if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault(); 
        
        const nome = inputNome.value.trim();
        const dataNasc = document.getElementById("login-nascimento").value;
        const serie = document.getElementById("playerYear").value;
        const turma = document.getElementById("playerClass").value;

        if (nome === "" || !dataNasc || serie === "" || turma === "") {
            alert("Por favor, preencha todos os campos do cadastro.");
            return;
        }

        dadosCliente = { nome, dataNasc, serie, turma };
        usuarioLogado = true;

        // Persiste no localStorage para facilitar testes e manter sessão
        try {
            localStorage.setItem('dadosCliente', JSON.stringify(dadosCliente));
            localStorage.setItem('usuarioLogado', 'true');
        } catch (err) {
            console.warn('Não foi possível salvar em localStorage:', err);
        }

        console.log('Cadastro efetuado, dadosCliente=', dadosCliente);

        mensagemBemVindo.textContent = `Bem-vindo(a), ${nome.split(' ')[0]}!`;
        mensagemBemVindo.style.display = "block";
        setTimeout(() => {
            mensagemBemVindo.style.display = "none";
        }, 2000);

        telaLogin.style.display = "none";
        atualizarNav();

        setTimeout(() => {
            abrirPagamento();
        }, 700);
    });
}

// -------------------------------
// ABRIR MODAL DE LOGIN 
// -------------------------------
if (abrirLoginBtn) {
    abrirLoginBtn.addEventListener("click", (e) => {
        e.preventDefault(); 
        telaLogin.style.display = "block";
    });
}

// -------------------------------
// CANCELAR LOGIN
// -------------------------------
if (btnCancelarLogin) {
    btnCancelarLogin.addEventListener("click", () => {
        telaLogin.style.display = "none";
    });
}


// -------------------------------
// FILTROS DE GÊNERO
// -------------------------------
if (generosToggle) {
    generosToggle.addEventListener("click", (e) => {
        e.preventDefault();
        const menu = document.getElementById("menu-generos");
        menu.style.display = menu.style.display === "block" ? "none" : "block";
    });
}

filtros.forEach(filtro => {
    filtro.addEventListener("click", (e) => {
        e.preventDefault();
        filtrarProdutos(filtro.dataset.genre);
    });
});

if (mostrarTodos) {
    mostrarTodos.addEventListener("click", (e) => {
        e.preventDefault();
        produtos.forEach(prod => prod.style.display = "");
        document.getElementById("produtos").scrollIntoView({ behavior: "smooth" });
    });
}

// -------------------------------
// PAGAMENTO E COMPROVANTE (Listeners que você já tinha)
// -------------------------------

if (btnFecharPagamento) {
    btnFecharPagamento.addEventListener("click", () => {
        modalPagamento.style.display = "none";
    });
}

formaPagamento.addEventListener("change", (e) => {
    secPix.style.display = "none";
    secCredito.style.display = "none";
    secDebito.style.display = "none";

    if (e.target.value === "pix") {
        secPix.style.display = "block";
    } else if (e.target.value === "credito") {
        secCredito.style.display = "block";
    } else if (e.target.value === "debito") {
        secDebito.style.display = "block";
    }
});

btnConfirmarPagamento.addEventListener("click", () => {
    modalPagamento.style.display = "none";
    mostrarComprovante();
    // Limpar carrinho após compra
    carrinho = [];
    atualizarCarrinho();
});

if (btnFecharComprovante) {
    btnFecharComprovante.addEventListener("click", () => {
        modalComprovante.style.display = "none";
    });
}

// -------------------------------
// OUTROS LISTENERS DE NAVEGAÇÃO/CLIENTE (que você já tinha)
// -------------------------------

if (btnLogout) {
    btnLogout.addEventListener("click", (e) => {
        e.preventDefault();
        usuarioLogado = false;
        dadosCliente = {};
        atualizarNav();
        // Opcional: fechar modais abertos
        if (modalDadosCliente) modalDadosCliente.style.display = "none";
        if (modal) modal.style.display = "none";
    });
}

if (btnVerDados) {
     btnVerDados.addEventListener("click", (e) => {
        e.preventDefault();
        if (modalDadosCliente) {
            // Se o usuário não estiver logado, pede para fazer cadastro/login
            if (!usuarioLogado) {
                alert('Por favor, faça login ou cadastro para ver seus dados.');
                telaLogin.style.display = 'block';
                return;
            }

            // Usa os IDs que realmente existem no HTML para exibir os dados
            console.log('btn-ver-dados clicked, usuarioLogado=', usuarioLogado, 'dadosCliente=', dadosCliente);

            const nomeEl = document.getElementById('cliente-nome-exibir');
            const nascEl = document.getElementById('cliente-nascimento-exibir');
            const serieEl = document.getElementById('cliente-serie-exibir');
            const turmaEl = document.getElementById('cliente-turma-exibir');

            if (nomeEl) nomeEl.textContent = dadosCliente.nome || '';
            if (nascEl) nascEl.textContent = dadosCliente.dataNasc || '';
            if (serieEl) serieEl.textContent = dadosCliente.serie || '';
            if (turmaEl) turmaEl.textContent = dadosCliente.turma || '';

            // Garante que o modal fique por cima e visível
            modalDadosCliente.style.zIndex = '9999';
            modalDadosCliente.style.display = "block";
        }
    });
}

if (btnFecharDados) {
    btnFecharDados.addEventListener("click", () => {
        if (modalDadosCliente) modalDadosCliente.style.display = "none";
    });
}


// Inicialização (garante que a navegação esteja correta ao carregar a página)
document.addEventListener('DOMContentLoaded', (event) => {
    atualizarNav();
    atualizarCarrinho(); // Carrega o carrinho (vazio ou do localStorage, se você adicionar essa função depois)
    // ... dentro da função atualizarCarrinho() ...
        li.innerHTML = `
            <!-- ... outros spans ... -->
            <div class="seletor-quantidade">
                <button class="btn-quantidade diminuir" data-index="${i}">-</button>
                <!-- O valor é definido aqui: -->
                <input type="number" class="quantidade-input" value="${item.quantidade}" min="1" data-index="${i}">
                <button class="btn-quantidade aumentar" data-index="${i}">+</button>
            </div>
            <!-- ... -->
        `;
// ...
});
// No seu script.js, dentro da função atualizarCarrinho()
li.innerHTML = `
    <span class="nome-album-carrinho">${item.nome}</span>
    <span class="preco-unitario-carrinho">R$ ${item.precoUnitario.toFixed(2)}</span>
    
    <div class="seletor-quantidade">
        <button class="btn-quantidade diminuir" data-index="${i}">-</button>
        <input type="number" class="quantidade-input" value="${item.quantidade}" min="1" data-index="${i}">
        <button class="btn-quantidade aumentar" data-index="${i}">+</button>
    </div>

    <span class="subtotal-item-carrinho">R$ ${subtotal.toFixed(2)}</span>
    <button class="remover" data-index="${i}" aria-label="Remover item">X</button>
`;
    // --- Restaurar sessão do localStorage (se presente) ---
    try {
        const saved = localStorage.getItem('dadosCliente');
        const savedFlag = localStorage.getItem('usuarioLogado');
        if (saved && savedFlag === 'true') {
            dadosCliente = JSON.parse(saved);
            usuarioLogado = true;
            console.log('Sessão restaurada:', dadosCliente);
            // Atualiza a navegação caso já esteja logado
            atualizarNav();
        }
    } catch (err) {
        console.warn('Erro ao restaurar sessão do localStorage', err);
    }