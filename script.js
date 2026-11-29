
// ELEMENTOS DO HTML
const botaoSortear = document.getElementById("botaoSortear");
const botaoNovo = document.getElementById("botaoNovo");
const mensagem = document.getElementById("mensagem");

const areaOrganizador = document.getElementById("organizador");
const resultados = document.getElementById("resultados");
const listaLinks = document.getElementById("listaLinks");

const revelacao = document.getElementById("revelacao");
const resultadoIndividual = document.getElementById("resultadoIndividual");

let linksGerados = [];
let participanteAtual = 0;


// NORMALIZAR NOMES
function normalizar(nome) {
    return nome.trim().toLowerCase();
}


// EMBARALHAR
function embaralhar(array) {
    const copia = [...array];

    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
}


// CODIFICAR LINK
function codificar(dados) {
    return btoa(encodeURIComponent(JSON.stringify(dados)));
}


// DECODIFICAR LINK
function decodificar(token) {
    return JSON.parse(decodeURIComponent(atob(token)));
}


// REGRAS ESPECIAIS
function lerRegras(nomes) {
    const regras = {};
    const nomesMap = new Map();

    nomes.forEach(nome => {
        nomesMap.set(normalizar(nome), nome);
    });

    const regrasFixas = [
        ["Pietro", "Yasmin"],
        ["Yasmin", "Pietro"]
    ];

    for (const [origemDigitada, destinoDigitado] of regrasFixas) {
        const origem = nomesMap.get(normalizar(origemDigitada));
        const destino = nomesMap.get(normalizar(destinoDigitado));

        if (origem && destino) {
            regras[origem] = destino;
        }
    }

    return regras;
}


// REALIZAR SORTEIO
function realizarSorteio(nomes, regras) {
    const sorteados = {};
    const destinosUsados = new Set();

    // Aplicar regras fixas
    for (const origem in regras) {
        const destino = regras[origem];

        sorteados[origem] = destino;
        destinosUsados.add(normalizar(destino));
    }

    // Participantes restantes
    const restantes = nomes.filter(
        nome => !Object.prototype.hasOwnProperty.call(sorteados, nome)
    );

    // Destinos disponíveis
    const destinos = nomes.filter(
        nome => !destinosUsados.has(normalizar(nome))
    );

    const ordem = embaralhar(restantes);

    function resolver(indice) {
        if (indice === ordem.length) {
            return true;
        }

        const origem = ordem[indice];
        const possibilidades = embaralhar(destinos);

        for (const destino of possibilidades) {
            if (destinosUsados.has(normalizar(destino))) {
                continue;
            }

            if (normalizar(origem) === normalizar(destino)) {
                continue;
            }

            sorteados[origem] = destino;
            destinosUsados.add(normalizar(destino));

            if (resolver(indice + 1)) {
                return true;
            }

            delete sorteados[origem];
            destinosUsados.delete(normalizar(destino));
        }

        return false;
    }

    if (!resolver(0)) {
        return null;
    }

    return sorteados;
}


// CRIAR LINKS
function criarLinks() {
    mensagem.textContent = "";

    const grupo = document.getElementById("nomeGrupo").value.trim();

    const nomes = document.getElementById("participantes").value
        .split("\n")
        .map(nome => nome.trim())
        .filter(nome => nome !== "");

    // VERIFICAR GRUPO
    if (!grupo) {
        mensagem.textContent = "Digite o nome do grupo.";
        return;
    }

    // VERIFICAR PARTICIPANTES
    if (nomes.length < 2) {
        mensagem.textContent = "É necessário pelo menos 2 participantes.";
        return;
    }

    // VERIFICAR NOMES REPETIDOS
    const nomesUnicos = new Set(nomes.map(normalizar));

    if (nomesUnicos.size !== nomes.length) {
        mensagem.textContent = "Existem nomes repetidos na lista.";
        return;
    }

    // REGRAS FIXAS
    const regras = lerRegras(nomes);

    // SORTEIO
    const sorteio = realizarSorteio(nomes, regras);

    if (!sorteio) {
        mensagem.textContent = "Não foi possível realizar o sorteio.";
        return;
    }

    linksGerados = [];
    participanteAtual = 0;

    const baseURL = window.location.href.split("#")[0];

    // CRIAR LINKS INDIVIDUAIS
    nomes.forEach(nome => {
        const dados = {
            grupo: grupo,
            pessoa: nome,
            amigo: sorteio[nome]
        };

        const token = codificar(dados);
        const link = baseURL + "#/" + token;

        linksGerados.push({
            nome: nome,
            link: link
        });
    });

    // LIMPAR ÁREA
    listaLinks.innerHTML = "";

    // MOSTRAR RESULTADOS
    areaOrganizador.hidden = true;
    resultados.hidden = false;
    revelacao.hidden = true;

    listaLinks.innerHTML = `
        <div id="cartaoParticipante"></div>

        <button id="botaoProximo"
            class="btn btn-sortear mt-3 w-100">
            Próximo participante →
        </button>
    `;

    mostrarParticipante();
}


// MOSTRAR PARTICIPANTE
function mostrarParticipante() {
    const cartao = document.getElementById("cartaoParticipante");
    const botaoProximo = document.getElementById("botaoProximo");

    const pessoa = linksGerados[participanteAtual];

    cartao.innerHTML = "";

    const div = document.createElement("div");
    div.className = "link-pessoa";

    // PROGRESSO
    const progresso = document.createElement("p");
    progresso.className = "text-muted";
    progresso.textContent =
        `Participante ${participanteAtual + 1} de ${linksGerados.length}`;

    // NOME
    const titulo = document.createElement("h3");
    titulo.textContent = pessoa.nome;

    const legenda = document.createElement("p");
    legenda.textContent = "Link individual:";

    // LINK
    const link = document.createElement("p");
    link.textContent = pessoa.link;
    link.style.wordBreak = "break-all";

    // BOTÃO COPIAR
    const botaoCopiar = document.createElement("button");
    botaoCopiar.className = "btn btn-outline-danger mt-2 me-2";
    botaoCopiar.textContent = "Copiar link";

    botaoCopiar.onclick = async () => {
        try {
            await navigator.clipboard.writeText(pessoa.link);
            botaoCopiar.textContent = "Link copiado!";
        } catch {
            prompt("Copie o link:", pessoa.link);
        }
    };

    // BOTÃO WHATSAPP
    const botaoWhatsApp = document.createElement("button");
    botaoWhatsApp.className = "btn btn-success mt-2";
    botaoWhatsApp.textContent = "Enviar pelo WhatsApp";

    botaoWhatsApp.onclick = () => {
        const texto = encodeURIComponent(
            `Olá, ${pessoa.nome}! 🎄 Acesse seu link do amigo secreto: ${pessoa.link}`
        );

        window.open(`https://wa.me/?text=${texto}`, "_blank");
    };

    // MONTAR CARTÃO
    div.appendChild(progresso);
    div.appendChild(titulo);
    div.appendChild(legenda);
    div.appendChild(link);
    div.appendChild(botaoCopiar);
    div.appendChild(botaoWhatsApp);

    cartao.appendChild(div);

    // FINAL DO SORTEIO
    if (participanteAtual === linksGerados.length - 1) {
        botaoProximo.textContent = "Sorteio finalizado!";
        botaoProximo.disabled = true;
    } else {
        botaoProximo.textContent = "Próximo participante →";
        botaoProximo.disabled = false;
    }

    // AVANÇAR
    botaoProximo.onclick = () => {
        if (participanteAtual < linksGerados.length - 1) {
            participanteAtual++;
            mostrarParticipante();
        }
    };
}


// BOTÃO SORTEAR
botaoSortear.addEventListener("click", criarLinks);


// BOTÃO NOVO SORTEIO
botaoNovo.addEventListener("click", () => {
    resultados.hidden = true;
    areaOrganizador.hidden = false;
    revelacao.hidden = true;

    listaLinks.innerHTML = "";
    mensagem.textContent = "";

    linksGerados = [];
    participanteAtual = 0;

    window.location.hash = "";
});


// REVELAÇÃO INDIVIDUAL
function verificarLink() {
    const hash = window.location.hash;

    if (!hash.startsWith("#/")) {
        return;
    }

    try {
        const token = hash.substring(2);
        const dados = decodificar(token);

        areaOrganizador.hidden = true;
        resultados.hidden = true;
        revelacao.hidden = false;

        resultadoIndividual.innerHTML = "";

        const titulo = document.createElement("h2");
        titulo.textContent = `Olá, ${dados.pessoa}! 🎄`;

        const texto = document.createElement("p");
        texto.textContent = `${dados.pessoa}, você tirou:`;

        const nome = document.createElement("div");
        nome.className = "nome-sorteado";
        nome.textContent = dados.amigo;

        resultadoIndividual.appendChild(titulo);
        resultadoIndividual.appendChild(texto);
        resultadoIndividual.appendChild(nome);

    } catch (erro) {
        areaOrganizador.hidden = false;
        resultados.hidden = true;
        revelacao.hidden = true;
    }
}


// INICIALIZAÇÃO
verificarLink();
