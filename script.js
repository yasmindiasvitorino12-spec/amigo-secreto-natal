
/* =========================================
   AMIGO SECRETO - NATAL MAGICO
   ========================================= */

// ELEMENTOS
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


// =========================================
// PARTÍCULAS BRILHANTES
// =========================================

function criarParticulas() {
    const area = document.getElementById("particulas");

    for (let i = 0; i < 35; i++) {
        const particula = document.createElement("span");

        particula.className = "particula";
        particula.textContent = Math.random() > 0.5 ? "✦" : "✧";

        particula.style.left = Math.random() * 100 + "%";
        particula.style.fontSize = (8 + Math.random() * 14) + "px";
        particula.style.animationDuration = (8 + Math.random() * 14) + "s";
        particula.style.animationDelay = (Math.random() * 12) + "s";

        area.appendChild(particula);
    }
}

criarParticulas();


// =========================================
// MUSICA
// =========================================

const musica = document.getElementById("musicaNatal");
const botaoMusica = document.getElementById("botaoMusica");

botaoMusica.addEventListener("click", async () => {
    if (musica.paused) {
        try {
            await musica.play();
            botaoMusica.innerHTML = "♫ <span> Música ligada</span>";
        } catch (erro) {
            botaoMusica.innerHTML = "♫ <span>Não foi possível tocar</span>";
        }
    } else {
        musica.pause();
        botaoMusica.innerHTML = "♫ <span> Música</span>";
    }
});


// =========================================
// NORMALIZAR NOMES
// =========================================

function normalizar(nome) {
    return nome.trim().toLowerCase();
}


// =========================================
// EMBARALHAR
// =========================================

function embaralhar(array) {
    const copia = [...array];

    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
}


// =========================================
// CODIFICAR E DECODIFICAR
// =========================================

function codificar(dados) {
    return btoa(encodeURIComponent(JSON.stringify(dados)));
}

function decodificar(token) {
    return JSON.parse(decodeURIComponent(atob(token)));
}


// =========================================
// REALIZAR SORTEIO
// =========================================

function realizarSorteio(nomes) {
    const sorteados = {};
    const destinosUsados = new Set();

    const ordem = embaralhar(nomes);

    function resolver(indice) {
        if (indice === ordem.length) {
            return true;
        }

        const origem = ordem[indice];
        const possibilidades = embaralhar(nomes);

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


// =========================================
// CRIAR LINKS
// =========================================

function criarLinks() {
    mensagem.textContent = "";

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
        mensagem.textContent = "É necessário pelo menos 2 participantes.";
        return;
    }

    const nomesUnicos = new Set(nomes.map(normalizar));

    if (nomesUnicos.size !== nomes.length) {
        mensagem.textContent = "Existem nomes repetidos na lista.";
        return;
    }

    const sorteio = realizarSorteio(nomes);

    if (!sorteio) {
        mensagem.textContent = "Não foi possível realizar o sorteio.";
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


// =========================================
// MOSTRAR PARTICIPANTE
// =========================================

function mostrarParticipante() {
    const cartao = document.getElementById("cartaoParticipante");
    const botaoProximo = document.getElementById("botaoProximo");

    const pessoa = linksGerados[participanteAtual];

    cartao.innerHTML = "";

    const div = document.createElement("div");
    div.className = "link-pessoa";

    const progresso = document.createElement("p");
    progresso.textContent =
        `✦ Participante ${participanteAtual + 1} de ${linksGerados.length}`;

    const titulo = document.createElement("h3");
    titulo.textContent = pessoa.nome;

    const legenda = document.createElement("p");
    legenda.textContent = "Seu link individual:";

    const link = document.createElement("div");
    link.className = "link-individual";
    link.textContent = pessoa.link;

    // COPIAR LINK

    const botaoCopiar = document.createElement("button");
    botaoCopiar.className = "btn btn-copiar mt-2 me-2";
    botaoCopiar.textContent = "✦ Copiar link";

    botaoCopiar.onclick = async () => {
        try {
            await navigator.clipboard.writeText(pessoa.link);
            botaoCopiar.textContent = "✓ Link copiado!";
        } catch {
            prompt("Copie o link:", pessoa.link);
        }
    };

    // WHATSAPP

    const botaoWhatsApp = document.createElement("button");
    botaoWhatsApp.className = "btn btn-whatsapp mt-2";
    botaoWhatsApp.textContent = "Enviar pelo WhatsApp";

    botaoWhatsApp.onclick = () => {
        const texto = encodeURIComponent(
            `Olá, ${pessoa.nome}! 🎄✨ Descubra quem você tirou no nosso amigo secreto: ${pessoa.link}`
        );

        window.open(`https://wa.me/?text=${texto}`, "_blank");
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


// =========================================
// BOTAO SORTEAR
// =========================================

botaoSortear.addEventListener("click", criarLinks);


// =========================================
// NOVO SORTEIO
// =========================================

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


// =========================================
// REVELAÇÃO INDIVIDUAL
// =========================================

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

        // TELA INICIAL DA REVELAÇÃO

        const telaInicial = document.createElement("div");
        telaInicial.className = "revelacao-inicial";

        const etiqueta = document.createElement("div");
        etiqueta.className = "etiqueta";
        etiqueta.textContent = "Uma surpresa de Natal";

        const icone = document.createElement("div");
        icone.className = "revelacao-icone";
        icone.textContent = "🎁";

        const titulo = document.createElement("h2");
        titulo.className = "revelacao-titulo";
        titulo.textContent = `Feliz Natal, ${dados.pessoa}!`;

        const texto = document.createElement("p");
        texto.className = "revelacao-texto";
        texto.textContent =
            "Uma surpresa foi preparada especialmente para você. Seu amigo secreto está esperando para ser descoberto...";

        const botaoDescobrir = document.createElement("button");
        botaoDescobrir.className = "btn btn-descobrir";
        botaoDescobrir.textContent = "✨ Descobrir meu amigo secreto ✨";

        telaInicial.appendChild(etiqueta);
        telaInicial.appendChild(icone);
        telaInicial.appendChild(titulo);
        telaInicial.appendChild(texto);
        telaInicial.appendChild(botaoDescobrir);

        resultadoIndividual.appendChild(telaInicial);

        // REVELAR NOME

        botaoDescobrir.onclick = () => {

            telaInicial.innerHTML = "";

            const conteudo = document.createElement("div");
            conteudo.className = "mensagem-revelada";

            const tituloFinal = document.createElement("h2");
            tituloFinal.textContent = "Você tirou...";

            const nome = document.createElement("div");
            nome.className = "nome-sorteado";
            nome.textContent = dados.amigo;

            const mensagemFinal = document.createElement("p");
            mensagemFinal.textContent =
                "Agora é hora de preparar um presente cheio de carinho! ❤️";

            const iconeFinal = document.createElement("div");
            iconeFinal.className = "revelacao-icone";
            iconeFinal.textContent = "🎄";

            conteudo.appendChild(tituloFinal);
            conteudo.appendChild(nome);
            conteudo.appendChild(mensagemFinal);
            conteudo.appendChild(iconeFinal);

            resultadoIndividual.appendChild(conteudo);

            botaoDescobrir.remove();
        };

    } catch (erro) {
        areaOrganizador.hidden = false;
        resultados.hidden = true;
        revelacao.hidden = true;
    }
}


// =========================================
// INICIALIZAÇÃO
// =========================================

verificarLink();




