import { useState } from 'react';
import { criarContrato, atualizarStatusContrato, iniciarOrquestrador } from '../services/api';

function HomePage() {
  const [pedidoUsuario, setPedidoUsuario] = useState("");
  const [escopoAcordado, setEscopoAcordado] = useState("");
  const [resultadoFinal, setResultadoFinal] = useState("");

  async function enviarTarefa() {
    setResultadoFinal("⏳ Criando contrato...");
    const contrato = await criarContrato(pedidoUsuario, escopoAcordado);
    setResultadoFinal(`✅ Contrato ${contrato.id} criado! Mudando para RUNNING...`);
    await atualizarStatusContrato(contrato.id, "RUNNING");
    setResultadoFinal("🤖 Orquestrador está trabalhando...");
    const respostaFinal = await iniciarOrquestrador(contrato.id);
    setResultadoFinal(JSON.stringify(respostaFinal, null, 2));
  }

  return (
    <div style={{padding:"20px", maxWidth:"500px", margin:"0 auto"}}>
      <h1>DAILEON COPILOTO 🤖</h1>
      <textarea
        style={{width:"100%", height:"120px"}}
        placeholder="Digite a sua tarefa para o Daileon"
        value={pedidoUsuario}
        onChange={(e) => setPedidoUsuario(e.target.value)}
      />
      <textarea
        style={{width:"100%", height:"100px", marginTop:"10px"}}
        placeholder="Defina o escopo da tarefa"
        value={escopoAcordado}
        onChange={(e) => setEscopoAcordado(e.target.value)}
      />
      <button style={{marginTop:"15px", padding:"12px 20px", width:"100%"}} onClick={enviarTarefa}>
        ENVIAR TAREFA PARA O DAILEON
      </button>
      <pre style={{marginTop:"20px", background:"#111", color:"#0f0", padding:"15px", overflowX:"auto"}}>
        {resultadoFinal}
      </pre>
    </div>
  );
}

export default HomePage;