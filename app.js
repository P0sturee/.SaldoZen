// ================= DADOS =================
let contas = JSON.parse(localStorage.getItem("contas")) || [];
let investimentos = JSON.parse(localStorage.getItem("invest")) || [];

let nome = localStorage.getItem("nome") || "";
let salario = localStorage.getItem("salario") || "";
let numero = localStorage.getItem("numero") || "";
let meta = localStorage.getItem("meta") || "";

// ================= INPUTS =================
const elNome = document.getElementById("nome");
const elSalario = document.getElementById("salario");
const elNumero = document.getElementById("numero");
const elMeta = document.getElementById("meta");

elNome.value = nome;
elSalario.value = salario;
elNumero.value = numero;
elMeta.value = meta;

elNome.oninput = e => { nome = e.target.value; localStorage.setItem("nome", nome); };
elSalario.oninput = e => { salario = e.target.value; localStorage.setItem("salario", salario); update(); };
elNumero.oninput = e => { numero = e.target.value; localStorage.setItem("numero", numero); };
elMeta.oninput = e => { meta = e.target.value; localStorage.setItem("meta", meta); update(); };

// ================= TEMA =================
function toggleTema(){
  document.body.classList.toggle("light");
  localStorage.setItem("tema", document.body.classList.contains("light") ? "light" : "dark");
}

window.onload = () => {
  if(localStorage.getItem("tema")==="light"){
    document.body.classList.add("light");
  }
  setTimeout(()=>document.getElementById("splash").classList.add("fade"),1200);
};

// ================= CONFIG =================
const categorias = ["Moradia","Alimentação","Lazer","Transporte","Saúde","Outros"];
const categoriasInvest = ["Ações","Cripto","Poupança","Negócios","Outros"];

function salvar(){
  localStorage.setItem("contas", JSON.stringify(contas));
  localStorage.setItem("invest", JSON.stringify(investimentos));
}

function dataHoje(){
  return new Date().toLocaleDateString();
}

// ================= LIMPAR TUDO =================
function limparTudo(){
  if(!confirm("Tem certeza que deseja apagar tudo?")) return;

  contas = [];
  investimentos = [];
  nome = "";
  salario = "";
  numero = "";
  meta = "";

  localStorage.clear();

  elNome.value = "";
  elSalario.value = "";
  elNumero.value = "";
  elMeta.value = "";

  render();
  renderInvest();
  update();
}

// ================= CONTAS =================
function addConta(){
  contas.push({
    nome:"",
    categoria:"Outros",
    tipo:"1x",
    total:"",
    parcelaManual:"",
    dividir:"",
    parcelas:"",
    pagas:"",
    restante:"",
    pago:false,
    data:dataHoje()
  });

  salvar();
  render();

  setTimeout(()=>{
    document.getElementById("contas").lastChild.scrollIntoView({behavior:"smooth"});
  },200);
}

function render(){
  let div = document.getElementById("contas");
  div.innerHTML = "";

  contas.forEach((c,i)=>{
    let parcela = 0;

    if(c.tipo==="parcelado" && c.total && c.parcelas){
      parcela = (c.total / c.parcelas).toFixed(2);
    }

    let d = document.createElement("div");
    d.className = "item";

    d.innerHTML = `
<input placeholder="Nome da conta" value="${c.nome}" 
oninput="contas[${i}].nome=this.value;salvar()">

<select onchange="contas[${i}].categoria=this.value;salvar()">
${categorias.map(cat=>`<option ${c.categoria===cat?"selected":""}>${cat}</option>`).join("")}
</select>

<select onchange="contas[${i}].tipo=this.value;salvar();render()">
<option ${c.tipo==="1x"?"selected":""}>1x</option>
<option ${c.tipo==="parcelado"?"selected":""}>parcelado</option>
</select>

${c.tipo==="parcelado"?`
<input type="number" placeholder="Valor total" value="${c.total}" 
oninput="contas[${i}].total=this.value;salvar();update()">

<input type="number" placeholder="Quantidade de parcelas" value="${c.parcelas}" 
oninput="contas[${i}].parcelas=this.value;salvar();update()">

<input type="number" placeholder="Valor da parcela (editável)" value="${c.parcelaManual || parcela}" 
oninput="contas[${i}].parcelaManual=this.value;salvar();update()">

<input placeholder="Dividir pagamento (ex: Pix + Cartão)" value="${c.dividir}" 
oninput="contas[${i}].dividir=this.value;salvar()">

<input type="number" placeholder="Parcelas pagas" value="${c.pagas}" 
oninput="
contas[${i}].pagas=this.value;
contas[${i}].restante=(contas[${i}].parcelas||0)-(this.value||0);
salvar();update()
">

<p>📉 Restantes: ${c.restante || 0}</p>
`:
`<input type="number" placeholder="Valor" value="${c.total}" 
oninput="contas[${i}].total=this.value;salvar();update()">`
}

<p>📅 ${c.data}</p>

<button onclick="pagar(${i})">Pagar</button>
<button class="remover" onclick="removerConta(${i})">Remover</button>
`;

    div.appendChild(d);
  });

  update();
}

function pagar(i){
  let c = contas[i];

  if(c.tipo==="parcelado"){
    c.pagas = Number(c.pagas||0) + 1;
    c.restante = c.parcelas - c.pagas;
  }else{
    c.pago = true;
  }

  salvar();
  render();
}

function removerConta(i){
  contas.splice(i,1);
  salvar();
  render();
}

// ================= INVEST =================
function addInvest(){
  investimentos.push({
    nome:"",
    categoria:"Outros",
    valor:""
  });

  salvar();
  renderInvest();
}

function renderInvest(){
  let div = document.getElementById("invest");
  div.innerHTML = "";

  investimentos.forEach((inv,i)=>{
    let d = document.createElement("div");
    d.className = "item";

    d.innerHTML = `
<input placeholder="Nome do investimento" value="${inv.nome}" 
oninput="investimentos[${i}].nome=this.value;salvar()">

<select onchange="investimentos[${i}].categoria=this.value;salvar()">
${categoriasInvest.map(cat=>`<option ${inv.categoria===cat?"selected":""}>${cat}</option>`).join("")}
</select>

<input type="number" placeholder="Valor investido" value="${inv.valor}" 
oninput="investimentos[${i}].valor=this.value;salvar();update()">

<button class="remover" onclick="removerInvest(${i})">Remover</button>
`;

    div.appendChild(d);
  });

  update();
}

function removerInvest(i){
  investimentos.splice(i,1);
  salvar();
  renderInvest();
}

// ================= UPDATE =================
function update(){
  let gasto = 0;
  let invTotal = 0;

  contas.forEach(c=>{
    if(c.tipo==="parcelado"){
      let valor = c.parcelaManual || (c.total/c.parcelas);
      if(c.restante > 0){
        gasto += Number(valor||0);
      }
    }else{
      if(!c.pago) gasto += Number(c.total||0);
    }
  });

  investimentos.forEach(i=>{
    invTotal += Number(i.valor||0);
  });

  let saldo = Number(salario||0) - gasto;
  let livre = saldo - invTotal;

  document.getElementById("gasto").innerText = gasto.toFixed(2);
  document.getElementById("investido").innerText = invTotal.toFixed(2);
  document.getElementById("livre").innerText = livre.toFixed(2);
  document.getElementById("saldo").innerText = "R$ " + saldo.toFixed(2);
}

// ================= WHATSAPP =================
function extrato(){
  if(!numero){
    alert("Coloque um número");
    return;
  }

  let msg=`📊 SALDOZEN\n📅 ${dataHoje()}\n\n`;

  contas.forEach(c=>{
    let valor = c.parcelaManual || (c.total/c.parcelas);
    msg+=`• ${c.nome} - R$ ${valor}\n`;
  });

  window.open(`https://wa.me/55${numero}?text=${encodeURIComponent(msg)}`);
}

// ================= PDF =================
function gerarPDF(){
  const { jsPDF } = window.jspdf;
  let doc = new jsPDF();

  doc.text("SaldoZen Premium",10,10);
  doc.save("extrato.pdf");
}

// INIT
render();
renderInvest();