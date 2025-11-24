// script.js

// 1. Seletores de Elementos
let cardContainer = document.querySelector(".card-container");
let campoBusca = document.querySelector("header input");
let menuContainer = document.getElementById("course-menu");
let dados = []; // Armazena todos os dados carregados do arquivo JSON

// 2. Função principal para carregar dados do JSON e inicializar
async function carregarDados() {
    if (dados.length === 0) {
        try {
            // Busca o arquivo de dados renomeado para 'knowledge.json'
            let resposta = await fetch("knowledge.json"); 
            dados = await resposta.json();
            renderizarMenu(); 
            renderizarCards(dados); 
        } catch (error) {
            console.error("Falha ao buscar dados do knowledge.json. Verifique se o arquivo foi renomeado corretamente.", error);
        }
    }
}

// Inicializa o carregamento dos dados
carregarDados();

// 3. Função para mostrar ou esconder o menu (Chamada pelo botão HTML)
function toggleMenu(show = null) {
    if (show === null) {
        menuContainer.classList.toggle('hidden');
    } else if (show === false) {
        menuContainer.classList.add('hidden');
    }
}

// 4. Função para agrupar e renderizar o menu de Categorias/Cursos
function renderizarMenu() {
    const categorias = {};
    
    // 4.1. Agrupar itens pelas suas tags
    dados.forEach(dado => {
        if (dado.tags && Array.isArray(dado.tags)) {
            dado.tags.forEach(tag => {
                const tagLowerCase = tag.toLowerCase();
                if (!categorias[tagLowerCase]) {
                    categorias[tagLowerCase] = [];
                }
                categorias[tagLowerCase].push(dado);
            });
        }
    });

    // 4.2. Criar o HTML do menu (Dropdown Scrollável)
    let menuHTML = `<a href="#" onclick="iniciarBusca(''); toggleMenu(false); return false;" class="menu-all-link">Ver Todos (Limpar Filtro)</a>`;
    menuHTML += '<ul>';

    const tagsOrdenadas = Object.keys(categorias).sort();

    tagsOrdenadas.forEach(tag => {
        const tagFormatada = tag.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        
        // Link de Categoria Principal (filtra por tag)
        menuHTML += `
            <li>
                <a href="#" onclick="iniciarBusca('${tag}'); return false;">
                    ${tagFormatada} (${categorias[tag].length})
                </a>
                <ul class="submenu">
        `;
        
        // Submenu (cursos específicos, filtra por nome)
        categorias[tag].sort((a, b) => a.nome.localeCompare(b.nome)).forEach(curso => {
            menuHTML += `
                    <li>
                        <a href="#" onclick="iniciarBusca('${curso.nome}'); return false;">
                            ${curso.nome}
                        </a>
                    </li>
            `;
        });

        menuHTML += '</ul></li>';
    });

    menuHTML += '</ul>';
    menuContainer.innerHTML = menuHTML;
}


// 5. Função de busca e filtro (Campo de busca ou links do menu)
function iniciarBusca(termoMenu = '') {
    if (dados.length === 0) {
        console.warn("Dados ainda não carregados.");
        return;
    }

    const termo = termoMenu || campoBusca.value;
    const termoBusca = termo.toLowerCase().trim();
    
    if (termoBusca === '') {
        renderizarCards(dados);
        toggleMenu(false);
        return;
    }

    const dadosFiltrados = dados.filter(dado => {
        const nome = dado.nome.toLowerCase();
        const descricao = dado.descricao.toLowerCase();
        
        // Critérios de filtro: match em tag, nome ou descrição
        const isTagMatch = dado.tags && dado.tags.some(tag => tag.toLowerCase() === termoBusca);
        const isTextMatch = nome.includes(termoBusca) || descricao.includes(termoBusca);

        return isTagMatch || isTextMatch;
    });

    renderizarCards(dadosFiltrados);
    toggleMenu(false); // Esconde o menu ao aplicar o filtro
}


// 6. Função para renderizar os Cards na tela (Card inteiro é clicável)
function renderizarCards(dados) {
    cardContainer.innerHTML = ""; 
    for (let dado of dados) {
        // O link (<a>) envolve todo o conteúdo do article para torná-lo clicável
        let linkCard = document.createElement("a");
        
        // Assume 'link_oficial' ou 'link' do JSON como destino
        linkCard.href = dado.link_oficial || dado.link; 
        linkCard.target = "_blank"; // Abre em nova aba
        linkCard.classList.add("card-link-wrapper"); 
        
        let article = document.createElement("article");
        article.classList.add("card");
        
        // Conteúdo do article
        article.innerHTML = `
            <h2>${dado.nome}</h2>
            <p><strong>Criação:</strong> ${dado.data_criacao}</p>
            <p>${dado.descricao}</p>
        `;
        
        linkCard.appendChild(article);
        cardContainer.appendChild(linkCard);
    }
}