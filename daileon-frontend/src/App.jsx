import { useState, useEffect } from 'react'
import { createContract, getAllContracts, startOrchestration, updateContract } from './services/api'
import EquipmentOrders from './components/EquipmentOrders'

const statusConfig = {
  PENDING_APPROVAL: { label: 'Aguardando Aprovação', emoji: '⏳', color: '#f59e0b' },
  RUNNING: { label: 'Em Execução', emoji: '🔄', color: '#3b82f6' },
  REVIEW: { label: 'Em Revisão', emoji: '👀', color: '#8b5cf6' },
  FINISHED: { label: 'Concluído', emoji: '✅', color: '#10b981' },
  REJECTED: { label: 'Rejeitado', emoji: '❌', color: '#ef4444' },
  FAILED: { label: 'Falhou', emoji: '⚠️', color: '#ef4444' }
}

function App() {
  const [request, setRequest] = useState("")
  const [scope, setScope] = useState("")
  const [loading, setLoading] = useState(false)
  const [contracts, setContracts] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [tab, setTab] = useState('new')

  useEffect(() => {
    loadContracts()
  }, [])

  async function loadContracts() {
    try {
      const data = await getAllContracts()
      setContracts(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error("Erro ao carregar histórico:", e)
    }
  }

  async function handleCreateContract() {
    if (!request.trim() || !scope.trim()) return alert("Preencha todos os campos!")
    
    setLoading(true)
    try {
      const contrato = await createContract(request, scope)
      setActiveId(contrato.id)
      setRequest("")
      setScope("")
      setTab('history')
      await loadContracts()
    } catch (e) {
      alert("Erro: " + e.message)
    }
    setLoading(false)
  }

  async function startTask(id) {
    setLoading(true)
    try {
      await updateContract(id, { status: "RUNNING", currentCorrections: 0, agentResult: "" })
      const resposta = await startOrchestration(id)
      setActiveId(id)
      await loadContracts()
    } catch (e) {
      alert("Erro: " + e.message)
    }
    setLoading(false)
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr)
    return date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      color: '#f8fafc',
      padding: '16px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Cabeçalho */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '26px', margin: 0 }}>🐉 Daileon Copiloto</h1>
        <p style={{ color: '#94a3b8', marginTop: '4px', fontSize: '14px' }}>Seu assistente inteligente</p>
      </div>

      {/* Abas */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setTab('new')}
          style={{
            flex: 1,
            padding: '12px',
            borderRadius: '10px',
            border: 'none',
            background: tab === 'new' ? 'linear-gradient(90deg, #3b82f6, #1d4ed8)' : '#334155',
            color: '#fff',
            fontSize: '15px',
            fontWeight: tab === 'new' ? 600 : 400,
            cursor: 'pointer'
          }}
        >
          ➕ Nova Tarefa
        </button>
        <button
          onClick={() => setTab('history')}
          style={{
            flex: 1,
            padding: '12px',
            borderRadius: '10px',
            border: 'none',
            background: tab === 'history' ? 'linear-gradient(90deg, #3b82f6, #1d4ed8)' : '#334155',
            color: '#fff',
            fontSize: '15px',
            fontWeight: tab === 'history' ? 600 : 400,
            cursor: 'pointer'
          }}
        >
          📋 Histórico de tarefas ({contracts.length})
        </button>
        <button
          onClick={() => setTab('maintenance')}
          style={{
            flex: 1,
            minWidth: '150px',
            padding: '12px',
            borderRadius: '10px',
            border: 'none',
            background: tab === 'maintenance' ? 'linear-gradient(90deg, #3b82f6, #1d4ed8)' : '#334155',
            color: '#fff',
            fontSize: '15px',
            fontWeight: tab === 'maintenance' ? 600 : 400,
            cursor: 'pointer'
          }}
        >
          🏥 Equipamentos / OS
        </button>
      </div>

      {/* Aba: Nova Tarefa */}
      {tab === 'new' && (
        <div style={{ 
          background: '#1e293b', 
          borderRadius: '16px', 
          padding: '20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
            📝 Sua solicitação:
          </label>
          <textarea
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="Ex: Faça um resumo sobre inteligência artificial..."
            style={{
              width: '100%',
              minHeight: '90px',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: '#334155',
              color: '#fff',
              fontSize: '16px',
              resize: 'vertical',
              marginBottom: '16px'
            }}
          />

          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
            🎯 Escopo combinado:
          </label>
          <input
            type="text"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            placeholder="Ex: Apenas fazer o resumo, sem alterar código"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              background: '#334155',
              color: '#fff',
              fontSize: '16px',
              marginBottom: '20px'
            }}
          />

          <button
            onClick={handleCreateContract}
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(90deg, #10b981, #059669)',
              color: '#fff',
              fontSize: '17px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? "⏳ Enviando..." : "📋 Criar Tarefa"}
          </button>
        </div>
      )}

      {/* Aba: Histórico */}
      {tab === 'history' && (
        <div>
          {contracts.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px 20px',
              color: '#94a3b8'
            }}>
              <p style={{ fontSize: '40px', margin: 0 }}>📭</p>
              <p>Nenhuma tarefa ainda. Crie sua primeira!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {contracts.map(contract => {
                const status = statusConfig[contract.status] || { label: contract.status, emoji: '❓', color: '#94a3b8' }
                const isExpanded = activeId === contract.id
                
                return (
                  <div key={contract.id} style={{
                    background: isExpanded ? '#243045' : '#1e293b',
                    borderRadius: '12px',
                    padding: '16px',
                    borderLeft: `4px solid ${status.color}`,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.15)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 600, fontSize: '15px' }}>#{contract.id}</span>
                      <span style={{ 
                        fontSize: '13px',
                        background: `${status.color}20`,
                        color: status.color,
                        padding: '2px 8px',
                        borderRadius: '12px'
                      }}>
                        {status.emoji} {status.label}
                      </span>
                    </div>
                    
                    <p style={{ 
                      fontSize: '14px', 
                      color: '#e2e8f0',
                      margin: '0 0 8px 0',
                      lineHeight: '1.4'
                    }}>
                      {contract.userRequest.length > 60 
                        ? contract.userRequest.substring(0, 60) + '...' 
                        : contract.userRequest}
                    </p>
                    
                    <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
                      📅 {formatDate(contract.createdAt)}
                    </p>

                    {isExpanded && contract.agentResult && (
                      <div style={{
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid #334155'
                      }}>
                        <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#cbd5e1' }}>📊 Resultado:</h4>
                        <pre style={{ 
                          whiteSpace: 'pre-wrap', 
                          wordBreak: 'break-word',
                          fontSize: '13px',
                          color: '#94a3b8',
                          background: '#0f172a',
                          padding: '10px',
                          borderRadius: '6px',
                          margin: 0,
                          maxHeight: '300px',
                          overflowY: 'auto'
                        }}>
                          {contract.agentResult}
                        </pre>
                      </div>
                    )}

                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {contract.status === 'PENDING_APPROVAL' && (
                        <button
                          onClick={() => startTask(contract.id)}
                          disabled={loading}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#10b981',
                            color: '#fff',
                            fontSize: '14px',
                            cursor: loading ? 'not-allowed' : 'pointer'
                          }}
                        >
                          🚀 Iniciar
                        </button>
                      )}
                      
                      <button
                        onClick={() => setActiveId(isExpanded ? null : contract.id)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#475569',
                          color: '#fff',
                          fontSize: '14px',
                          cursor: 'pointer'
                        }}
                      >
                        {isExpanded ? '🔼 Fechar' : '🔽 Detalhes'}
                      </button>
                      
                      {contract.status === 'FINISHED' && (
                        <button
                          onClick={() => startTask(contract.id)}
                          disabled={loading}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#3b82f6',
                            color: '#fff',
                            fontSize: '14px',
                            cursor: loading ? 'not-allowed' : 'pointer'
                          }}
                        >
                          🔄 Repetir
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'maintenance' && <EquipmentOrders />}

      {/* Rodapé */}
      <p style={{ textAlign: 'center', marginTop: '30px', fontSize: '12px', color: '#475569' }}>
        🐉 Daileon Copiloto • Seu assistente inteligente
      </p>
    </div>
  )
}

export default App