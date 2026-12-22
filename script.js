const btnTema = document.getElementById("btn-tema");
const btnAtualizar = document.getElementById("btn-atualizar");

const climaConteudo = document.getElementById("clima-conteudo");

const cepInput = document.getElementById("cep-input");
const cepConteudo = document.getElementById("cep-conteudo");
const btnBuscarCep = document.getElementById("btn-buscar-cep");

const cpfInput = document.getElementById("cpf-input");
const btnValidarCpf = document.getElementById("btn-validar-cpf");
const cpfConteudo = document.getElementById("cpf-conteudo");

const imcPeso = document.getElementById("imc-peso");
const imcAltura = document.getElementById("imc-altura");
const btnCalcularImc = document.getElementById("btn-calcular-imc");
const imcConteudo = document.getElementById("imc-conteudo");

const senhaTamanho = document.getElementById("senha-tamanho");
const btnGerarSenha = document.getElementById("btn-gerar-senha");
const senhaConteudo = document.getElementById("senha-conteudo");

const moedaValor = document.getElementById("moeda-valor");
const moedaDestino = document.getElementById("moeda-destino");
const btnConverterMoeda = document.getElementById("btn-converter-moeda");
const moedaConteudo = document.getElementById("moeda-conteudo");

const textoInput = document.getElementById("texto-input");
const textoConteudo = document.getElementById("texto-conteudo");

function alterarTema() {
	document.body.classList.toggle("dark-mode");
	const isDark = document.body.classList.contains("dark-mode");
	btnTema.textContent = isDark ? "Modo Claro" : "Modo Escuro";
	localStorage.setItem("temaPreferido", isDark ? "escuro" : "claro");
}

function carregarTemaSalvo() {
	if (localStorage.getItem("temaPreferido") === "escuro") {
		document.body.classList.add("dark-mode");
		btnTema.textContent = "Modo Claro";
	}
}

function traduzirClima(codigo) {
	if (codigo === 0) return "Céu limpo";
	if (codigo <= 3) return "Parcialmente nublado";
	if (codigo <= 48) return "Neblina";
	if (codigo <= 67) return "Chuva";
	if (codigo <= 82) return "Pancadas de chuva";
	return "Instável";
}

async function buscarClima() {
	climaConteudo.innerHTML = "<p>Buscando informações do clima...</p>";

	const lat = -16.6869;
	const lon = -49.2648;
	const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`;

	try {
		const response = await fetch(url);
		if (!response.ok) throw new Error("Falha no clima");

		const data = await response.json();
		const atual = data.current;

		climaConteudo.innerHTML = `
			<p><strong>Temperatura:</strong> ${atual.temperature_2m}°C</p>
			<p><strong>Umidade:</strong> ${atual.relative_humidity_2m}%</p>
			<p><strong>Condição:</strong> ${traduzirClima(atual.weather_code)}</p>
			<p><strong>Vento:</strong> ${atual.wind_speed_10m} km/h</p>
		`;
	} catch (error) {
		climaConteudo.innerHTML = '<p class="status-erro">Erro ao buscar o clima.</p>';
		console.error(error);
	}
}

async function buscarCep() {
	const cep = cepInput.value.replace(/\D/g, "");

	if (cep.length !== 8) {
		cepConteudo.innerHTML = '<p class="status-erro">CEP inválido. Digite 8 números.</p>';
		return;
	}

	cepConteudo.innerHTML = "<p>Buscando CEP...</p>";

	try {
		const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
		const data = await response.json();

		if (data.erro) {
			cepConteudo.innerHTML = '<p class="status-erro">CEP não encontrado.</p>';
			return;
		}

		cepConteudo.innerHTML = `
			<p><strong>CEP:</strong> ${data.cep}</p>
			<p><strong>Logradouro:</strong> ${data.logradouro || "Não informado"}</p>
			<p><strong>Bairro:</strong> ${data.bairro || "Não informado"}</p>
			<p><strong>Cidade:</strong> ${data.localidade}</p>
			<p><strong>Estado:</strong> ${data.uf}</p>
		`;
	} catch (error) {
		cepConteudo.innerHTML = '<p class="status-erro">Erro ao buscar o CEP.</p>';
		console.error(error);
	}
}

function validarCpf() {
	const cpf = cpfInput.value.replace(/\D/g, "");

	if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
		cpfConteudo.innerHTML = '<p class="status-erro">CPF inválido.</p>';
		return;
	}

	let soma = 0;
	for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
	let digito1 = (soma * 10) % 11;
	if (digito1 === 10 || digito1 === 11) digito1 = 0;

	soma = 0;
	for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
	let digito2 = (soma * 10) % 11;
	if (digito2 === 10 || digito2 === 11) digito2 = 0;

	const valido = digito1 === Number(cpf[9]) && digito2 === Number(cpf[10]);
	const formatado = cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");

	cpfConteudo.innerHTML = valido
		? `<p class="status-ok">CPF válido: ${formatado}</p>`
		: `<p class="status-erro">CPF inválido: ${formatado}</p>`;
}

function calcularImc() {
	const peso = parseFloat(imcPeso.value);
	const altura = parseFloat(imcAltura.value);

	if (!peso || !altura || peso <= 0 || altura <= 0) {
		imcConteudo.innerHTML = '<p class="status-erro">Preencha peso e altura válidos.</p>';
		return;
	}

	const imc = peso / (altura * altura);
	let classificacao = "Obesidade grau III";
	if (imc < 18.5) classificacao = "Abaixo do peso";
	else if (imc < 25) classificacao = "Peso normal";
	else if (imc < 30) classificacao = "Sobrepeso";
	else if (imc < 35) classificacao = "Obesidade grau I";
	else if (imc < 40) classificacao = "Obesidade grau II";

	imcConteudo.innerHTML = `
		<p><strong>IMC:</strong> ${imc.toFixed(2)}</p>
		<p><strong>Classificação:</strong> ${classificacao}</p>
	`;
}

function gerarSenha() {
	const tamanho = Math.min(32, Math.max(6, Number(senhaTamanho.value) || 14));
	senhaTamanho.value = tamanho;

	const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*";
	const array = new Uint32Array(tamanho);
	crypto.getRandomValues(array);

	let senha = "";
	for (let i = 0; i < tamanho; i++) {
		senha += chars[array[i] % chars.length];
	}

	senhaConteudo.innerHTML = `<p><strong>Senha:</strong> <code>${senha}</code></p>`;
}

async function converterMoeda() {
	const valor = parseFloat(moedaValor.value);
	const destino = moedaDestino.value;

	if (!valor || valor <= 0) {
		moedaConteudo.innerHTML = '<p class="status-erro">Digite um valor maior que zero.</p>';
		return;
	}

	moedaConteudo.innerHTML = "<p>Convertendo...</p>";

	try {
		const url = `https://api.frankfurter.app/latest?amount=${encodeURIComponent(valor)}&from=BRL&to=${encodeURIComponent(destino)}`;
		const response = await fetch(url);
		if (!response.ok) throw new Error("Falha na cotação");

		const data = await response.json();
		const convertido = data.rates[destino];

		moedaConteudo.innerHTML = `
			<p><strong>Origem:</strong> R$ ${valor.toFixed(2)}</p>
			<p><strong>Convertido (${destino}):</strong> ${Number(convertido).toFixed(2)}</p>
		`;
	} catch (error) {
		moedaConteudo.innerHTML = '<p class="status-erro">Não foi possível obter a cotação agora.</p>';
		console.error(error);
	}
}

function atualizarContadorTexto() {
	const texto = textoInput.value;
	const semEspacos = texto.replace(/\s+/g, "").length;
	const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0;

	textoConteudo.innerHTML = `
		<p><strong>Caracteres:</strong> ${texto.length}</p>
		<p><strong>Sem espaços:</strong> ${semEspacos}</p>
		<p><strong>Palavras:</strong> ${palavras}</p>
	`;
}

async function atualizarDados() {
	btnAtualizar.disabled = true;
	btnAtualizar.textContent = "Atualizando...";

	await buscarClima();
	if (parseFloat(moedaValor.value) > 0) {
		await converterMoeda();
	}

	btnAtualizar.disabled = false;
	btnAtualizar.textContent = "Atualizar Dados";
}

btnTema.addEventListener("click", alterarTema);
btnAtualizar.addEventListener("click", atualizarDados);
btnBuscarCep.addEventListener("click", buscarCep);
btnValidarCpf.addEventListener("click", validarCpf);
btnCalcularImc.addEventListener("click", calcularImc);
btnGerarSenha.addEventListener("click", gerarSenha);
btnConverterMoeda.addEventListener("click", converterMoeda);
textoInput.addEventListener("input", atualizarContadorTexto);

cepInput.addEventListener("keydown", (e) => e.key === "Enter" && buscarCep());
cpfInput.addEventListener("keydown", (e) => e.key === "Enter" && validarCpf());

carregarTemaSalvo();
buscarClima();