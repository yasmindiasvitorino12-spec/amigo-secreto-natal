
const botaoSortear = document.getElementById("botaoSortear");
const botaoNovo = document.getElementById("botaoNovo");
const mensagem = document.getElementById("mensagem");

const areaOrganizador = document.getElementById("areaOrganizador");
const resultados = document.getElementById("resultados");
const listaLinks = document.getElementById("listaLinks");

const revelacao = document.getElementById("revelacao");
const tituloPessoa = document.getElementById("tituloPessoa");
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


// LER REGRAS ESPECIAIS
function lerRegras(nomes) {

    const texto = document.getElementById("regras").value.trim();

    const regras = {};
    const nomesMap = new Map();

    nomes.forEach(nome => {
        nomesMap.set(normalizar(nome), nome);
    });

    if (!texto) return regras;

    const linhas = texto.split("\n");

    for (const linha of linhas) {

        if (!linha.trim()) continue;

        const partes = linha.split(">");

        if (partes.length !== 2) {
            throw new Error(
                "Use o formato: Quem tira > Quem recebe."
            );
        }

        const origemDigitada = partes[0].trim();
        const destinoDigitado = partes[1].trim();

        const origem = nomesMap.get(normalizar(origemDigitada));
        const destino = nomesMap.get(normalizar(destinoDigitado));

        if (!origem || !destino) {
            throw new Error(
                `O nome "${origemDigitada}" ou "${destinoDigitado}" não está na lista.`
            );
        }

        if (normalizar(origem) === normalizar(destino)) {
            throw new Error("Ninguém pode tirar a si mesmo.");
        }

        if (
            Object.prototype.hasOwnProperty.call(regras, origem) &&
            regras[origem] !== destino
        ) {
            throw new Error(
                `Existe mais de uma regra para ${origem}.`
            );
        }

        const destinoDuplicado = Object.entries(regras).some(
            ([outraOrigem, outroDestino]) =>
                normalizar(outroDestino) === normalizar(destino) &&
                normalizar(outraOrigem) !== normalizar(origem)
        );

        if (destinoDuplicado) {
            throw new Error(
                `${destino} está sendo destinado duas vezes nas regras.`
            );
        }

        regras[origem] = destino;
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

    // Participantes que ainda não possuem destino
    const restantes = nomes.filter(
        nome => !Object.prototype.hasOwnProperty.call(sorteados, nome)
    );

    // Destinos ainda não utilizados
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


// CRIAR LINKS INDIVIDUAIS
function criarLinks() {

    mensagem.textContent = "";
    mensagem.className = "mt-3";

    const grupo = document.getElementById("nomeGrupo").value.trim();

    const nomes = document.getElementById("participantes").value
        .split("\n")
        .map(nome => nome.trim())
        .filter(nome => nome !== "");

    if (!grupo) {
        mensagem.textContent = "Digite o nome do grupo.";
        return;
    }

    if (nomes.length < 2) {
        mensagem.textContent =
            "É necessário pelo menos 2 participantes.";
        return;
    }

    const nomesUnicos = new Set(
        nomes.map(normalizar)
    );

    if (nomesUnicos.size !== nomes.length) {
        mensagem.textContent =
            "Existem nomes repetidos na lista.";
        return;
    }

    let regras;

    try {
        regras = lerRegras(nomes);
    } catch (erro) {
        mensagem.textContent = erro.message;
        return;
    }

    const sorteio = realizarSorteio(nomes, regras);

    if (!sorteio) {
        mensagem.textContent =
            "Não foi possível realizar o sorteio. Verifique as regras.";
        return;
    }

    linksGerados = [];
    participanteAtual = 0;

    const baseURL = window.location.href.split("#")[0];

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

    listaLinks.innerHTML = "";

    areaOrganizador.classList.add("d-none");
    resultados.classList.remove("d-none");

    listaLinks.innerHTML = `
        <div id="cartaoParticipante"></div>

        <button id="botaoProximo"
            class="btn btn-sortear mt-3 w-100">
            Próximo participante →
        </button>
    `;

    mostrarParticipante();
}


// MOSTRAR UM PARTICIPANTE POR VEZ
function mostrarParticipante() {

    const cartao = document.getElementById("cartaoParticipante");
    const botaoProximo = document.getElementById("botaoProximo");

    const pessoa = linksGerados[participanteAtual];

    cartao.innerHTML = "";

    const div = document.createElement("div");
    div.className = "link-pessoa";

    const progresso = document.createElement("p");
    progresso.className = "text-muted";
    progresso.textContent =
        `Participante ${participanteAtual + 1} de ${linksGerados.length}`;

    const titulo = document.createElement("h3");
    titulo.textContent = pessoa.nome;

    const legenda = document.createElement("p");
    legenda.textContent = "Link individual:";

    const link = document.createElement("p");
    link.textContent = pessoa.link;
    link.style.wordBreak = "break-all";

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

    const botaoWhatsApp = document.createElement("button");
    botaoWhatsApp.className = "btn btn-success mt-2";
    botaoWhatsApp.textContent = "Enviar pelo WhatsApp";

    botaoWhatsApp.onclick = () => {

        const texto = encodeURIComponent(
            `Olá, ${pessoa.nome}! 🎄 Acesse seu link do amigo secreto: ${pessoa.link}`
        );

        window.open(
            `https://wa.me/?text=${texto}`,
            "_blank"
        );
    };

    div.appendChild(progresso);
    div.appendChild(titulo);
    div.appendChild(legenda);
    div.appendChild(link);
    div.appendChild(botaoCopiar);
    div.appendChild(botaoWhatsApp);

    cartao.appendChild(div);

    if (participanteAtual === linksGerados.length - 1) {

        botaoProximo.textContent = "Sorteio finalizado!";
        botaoProximo.disabled = true;

    } else {

        botaoProximo.textContent = "Próximo participante →";
        botaoProximo.disabled = false;
    }

    botaoProximo.onclick = () => {

        if (participanteAtual < linksGerados.length - 1) {
            participanteAtual++;
            mostrarParticipante();
        }
    };
}


// EVENTO DO SORTEIO
botaoSortear.addEventListener("click", criarLinks);


// REINICIAR
botaoNovo.addEventListener("click", () => {

    resultados.classList.add("d-none");
    areaOrganizador.classList.remove("d-none");

    listaLinks.innerHTML = "";

    linksGerados = [];
    participanteAtual = 0;
});


// PÁGINA DE REVELAÇÃO INDIVIDUAL
function verificarLink() {

    const hash = window.location.hash;

    if (!hash.startsWith("#/")) {
        return;
    }

    try {

        const token = hash.substring(2);
        const dados = decodificar(token);

        areaOrganizador.classList.add("d-none");
        resultados.classList.add("d-none");
        revelacao.classList.remove("d-none");

        tituloPessoa.textContent =
            `Olá, ${dados.pessoa}! 🎄`;

        resultadoIndividual.innerHTML = "";

        const texto = document.createElement("p");
        texto.textContent = `${dados.pessoa}, você tirou:`;

        const nome = document.createElement("div");
        nome.className = "nome-sorteado";
        nome.textContent = dados.amigo;

        resultadoIndividual.appendChild(texto);
        resultadoIndividual.appendChild(nome);

    } catch (erro) {

        areaOrganizador.classList.remove("d-none");
        revelacao.classList.add("d-none");
    }
}


// INICIALIZAÇÃO
verificarLink();
