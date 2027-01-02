import { useEffect, useRef, useState } from 'react'
import {
  addWorkOrderObservation,
  changeWorkOrderStatus,
  createEquipment,
  createExternalMaintenance,
  createWorkOrder,
  listEquipment,
  getWorkOrderAgenda,
  listExternalMaintenances,
  listWorkOrders,
  suggestWorkOrder,
} from '../services/workOrders'
import { QRCodeSVG } from 'qrcode.react'
import {
  deleteDraft,
  deleteObservationDraft,
  loadDrafts,
  loadObservationDrafts,
  loadSnapshot,
  saveDraft,
  saveObservationDraft,
  saveSnapshot
} from '../services/offlineStore'

const statusLabels = {
  OPEN: 'Aberta',
  IN_PROGRESS: 'Em andamento',
  WAITING_PARTS: 'Aguardando peça',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada'
}
const priorityLabels = { LOW: 'Baixa', NORMAL: 'Normal', HIGH: 'Alta', CRITICAL: 'Crítica' }
const allowedNext = {
  OPEN: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['WAITING_PARTS', 'COMPLETED', 'CANCELLED'],
  WAITING_PARTS: ['IN_PROGRESS', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: []
}
const card = { background: '#1e293b', borderRadius: 14, padding: 16, marginBottom: 14 }
const field = { width: '100%', boxSizing: 'border-box', padding: 12, borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: '#f8fafc', fontSize: 16, margin: '6px 0 12px' }
const button = { border: 0, borderRadius: 8, padding: '11px 14px', background: '#2563eb', color: 'white', fontWeight: 600, fontSize: 15, cursor: 'pointer' }


function formatDate(value) {
  return value ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'
}

function equipmentUrl(equipmentId) {
  const url = new URL(window.location.href)
  url.searchParams.set('tab', 'maintenance')
  url.searchParams.set('section', 'equipment')
  url.searchParams.set('equipmentId', equipmentId)
  return url.toString()
}

export default function EquipmentOrders() {
  const [section, setSection] = useState(() =>
    new URLSearchParams(window.location.search).get('section') === 'equipment'
      ? 'equipment'
      : 'orders'
  )
  const [selectedEquipmentId] = useState(() =>
    new URLSearchParams(window.location.search).get('equipmentId') || ''
  )

  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState(() =>
    new URLSearchParams(window.location.search).get('workOrderId') || ''
  )

  const [equipment, setEquipment] = useState([])
  const [orders, setOrders] = useState([])
  const [drafts, setDrafts] = useState([])
  const [observationDrafts, setObservationDrafts] = useState([])
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const syncInProgress = useRef(false)
  const observationSyncInProgress = useRef(false)
  const [agenda, setAgenda] = useState({ overdue: [], today: [], upcoming: [] })
  const [agendaLoading, setAgendaLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [equipmentForm, setEquipmentForm] = useState({ assetTag: '', name: '', manufacturer: '', model: '', serialNumber: '', location: '' })
  const [orderForm, setOrderForm] = useState({ equipmentId: '', title: '', description: '', priority: 'NORMAL', plannedDate: '' })
  const [observationNotes, setObservationNotes] = useState({})
  const [externalMaintenanceOpen, setExternalMaintenanceOpen] = useState({})
  const [externalMaintenanceLoading, setExternalMaintenanceLoading] = useState({})
  const [externalMaintenances, setExternalMaintenances] = useState({})
  const [externalMaintenanceForms, setExternalMaintenanceForms] = useState({})
  const [externalMaintenanceHistoryOpen, setExternalMaintenanceHistoryOpen] = useState({})
  const [suggestionLoading, setSuggestionLoading] = useState(false)
  const [aiSuggestion, setAiSuggestion] = useState(null)

  async function refresh() {
    setError('')
    let cachedSnapshot = null

    try {
      cachedSnapshot = await loadSnapshot()
    } catch {
      // O cache local indisponível não deve impedir o uso online.
    }

    try {
      const [equipmentData, ordersData] = await Promise.all([
        listEquipment(),
        listWorkOrders()
      ])

      setEquipment(equipmentData)
      setOrders(ordersData)
      setOrderForm(current => ({
        ...current,
        equipmentId: current.equipmentId || (equipmentData[0]?.id ? String(equipmentData[0].id) : '')
      }))

      try {
        await saveSnapshot({
          equipment: equipmentData,
          orders: ordersData,
          agenda: cachedSnapshot?.agenda || { overdue: [], today: [], upcoming: [] }
        })
      } catch {
        // Falha ao guardar o cache não deve ocultar os dados recebidos da API.
      }
    } catch (e) {
      if (cachedSnapshot) {
        const equipmentData = cachedSnapshot.equipment || []
        setEquipment(equipmentData)
        setOrders(cachedSnapshot.orders || [])
        setAgenda(cachedSnapshot.agenda || { overdue: [], today: [], upcoming: [] })
        setOrderForm(current => ({
          ...current,
          equipmentId: current.equipmentId || (equipmentData[0]?.id ? String(equipmentData[0].id) : '')
        }))
        setNotice('Sem conexão: exibindo equipamentos e OS salvos neste aparelho.')
      } else {
        setError(e.message)
      }
    }
  }

  async function loadAgenda() {
    setAgendaLoading(true)
    setError('')

    try {
      const agendaData = await getWorkOrderAgenda()
      setAgenda(agendaData)

      try {
        const snapshot = await loadSnapshot()
        await saveSnapshot({
          equipment: snapshot?.equipment || [],
          orders: snapshot?.orders || [],
          agenda: agendaData
        })
      } catch {
        // A agenda recebida da API continua utilizável se o cache falhar.
      }
    } catch (e) {
      try {
        const snapshot = await loadSnapshot()

        if (snapshot?.agenda) {
          setAgenda(snapshot.agenda)
          setNotice('Sem conexão: exibindo a agenda salva neste aparelho.')
        } else {
          setError(e.message)
        }
      } catch {
        setError(e.message)
      }
    } finally {
      setAgendaLoading(false)
    }
  }

  async function syncPendingDrafts() {
    if (!navigator.onLine || syncInProgress.current) return

    syncInProgress.current = true
    let syncedCount = 0

    try {
      const pendingDrafts = await loadDrafts()

      for (const draft of pendingDrafts) {
        try {
          await createWorkOrder(draft.payload, draft.clientRequestId)
          await deleteDraft(draft.clientRequestId)

          setDrafts(current =>
            current.filter(item => item.clientRequestId !== draft.clientRequestId)
          )
          syncedCount += 1
        } catch (e) {
          setError(`A sincronização parou; ainda há rascunhos pendentes. ${e.message}`)
          break
        }
      }

      if (syncedCount > 0) {
        await refresh()
        await loadAgenda()
        setNotice(
          syncedCount === 1
            ? '1 ordem de serviço foi sincronizada.'
            : `${syncedCount} ordens de serviço foram sincronizadas.`
        )
      }
    } catch (e) {
      setError(`Não foi possível acessar os rascunhos locais: ${e.message}`)
    } finally {
      syncInProgress.current = false
    }
  }

  async function syncPendingObservations() {
    if (!navigator.onLine || observationSyncInProgress.current) return

    observationSyncInProgress.current = true
    let syncedCount = 0

    try {
      const pendingObservations = await loadObservationDrafts()

      for (const draft of pendingObservations) {
        try {
          await addWorkOrderObservation(
            draft.workOrderId,
            draft.note,
            draft.clientRequestId
          )
          await deleteObservationDraft(draft.clientRequestId)

          setObservationDrafts(current =>
            current.filter(item => item.clientRequestId !== draft.clientRequestId)
          )
          syncedCount += 1
        } catch (e) {
          setError(`A sincronização das observações parou; ainda há observações pendentes. ${e.message}`)
          break
        }
      }

      if (syncedCount > 0) {
        await refresh()
        setNotice(
          syncedCount === 1
            ? '1 observação foi sincronizada.'
            : `${syncedCount} observações foram sincronizadas.`
        )
      }
    } catch (e) {
      setError(`Não foi possível acessar as observações pendentes neste aparelho: ${e.message}`)
    } finally {
      observationSyncInProgress.current = false
    }
  }

  useEffect(() => {
    async function initialize() {
      await refresh()
      await loadAgenda()
    }

    initialize()
  }, [])

  useEffect(() => {
    let active = true

    async function restoreDrafts() {
      try {
        const [savedDrafts, savedObservationDrafts] = await Promise.all([
          loadDrafts(),
          loadObservationDrafts()
        ])

        if (!active) return

        setDrafts(savedDrafts)
        setObservationDrafts(savedObservationDrafts)

        if (navigator.onLine) {
          if (savedDrafts.length > 0) {
            await syncPendingDrafts()
          }

          if (savedObservationDrafts.length > 0) {
            await syncPendingObservations()
          }
        }
      } catch {
        if (active) {
          setError('Não foi possível carregar os itens pendentes salvos neste aparelho.')
        }
      }
    }

    function handleOnline() {
      setIsOnline(true)
      syncPendingDrafts()
      syncPendingObservations()
    }

    function handleOffline() {
      setIsOnline(false)
    }

    restoreDrafts()
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      active = false
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    if (section !== 'equipment' || !selectedEquipmentId || !equipment.length) return

    document
      .getElementById(`equipment-${selectedEquipmentId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [equipment, section, selectedEquipmentId])

  useEffect(() => {
    if (section !== 'orders' || !selectedWorkOrderId || !orders.length) return

    document
      .getElementById(`work-order-${selectedWorkOrderId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [orders, section, selectedWorkOrderId])

  async function submitEquipment(event) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      await createEquipment(equipmentForm)
      setEquipmentForm({ assetTag: '', name: '', manufacturer: '', model: '', serialNumber: '', location: '' })
      setNotice('Equipamento cadastrado.')
      await refresh()
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }

  async function requestSuggestion() {
    const description = orderForm.description.trim()

    if (!description) {
      setError('Digite uma descrição antes de pedir uma sugestão.')
      return
    }

    setSuggestionLoading(true)
    setError('')
    setNotice('')

    try {
      const result = await suggestWorkOrder(description)
      setAiSuggestion(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setSuggestionLoading(false)
    }
  }

  async function submitOrder(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')

    const clientRequestId = crypto.randomUUID()
    const payload = {
      ...orderForm,
      equipmentId: Number(orderForm.equipmentId),
      plannedDate: orderForm.plannedDate || null
    }

    const selectedEquipment = equipment.find(
      item => String(item.id) === String(payload.equipmentId)
    )

    const createdAt = new Date().toISOString()
    const localOrder = {
      ...payload,
      id: `local-${clientRequestId}`,
      equipmentId: payload.equipmentId,
      equipmentAssetTag: selectedEquipment?.assetTag || '',
      equipmentName: selectedEquipment?.name || '',
      status: 'OPEN',
      priority: payload.priority || 'NORMAL',
      createdAt,
      updatedAt: createdAt,
      events: [{
        id: `local-event-${clientRequestId}`,
        fromStatus: null,
        toStatus: 'OPEN',
        note: 'OS aberta',
        createdAt
      }],
      pendingSync: true
    }

    try {
      if (!isOnline) {
        throw new Error('Sem conexão; o rascunho será salvo neste aparelho.')
      }

      await createWorkOrder(payload, clientRequestId)

      setNotice('Ordem de Serviço aberta.')
    } catch (sendError) {
      const draft = {
        clientRequestId,
        payload,
        order: localOrder,
        createdAt
      }

      try {
        await saveDraft(draft)
        setDrafts(current => [...current, draft])
        setNotice(
          isOnline
            ? 'Não foi possível confirmar o envio. A OS foi guardada neste aparelho para sincronização.'
            : 'Sem conexão: a OS foi guardada neste aparelho para sincronização.'
        )
      } catch {
        setError(`Não foi possível enviar nem guardar a OS neste aparelho: ${sendError.message}`)
        setBusy(false)
        return
      }
    }

    setOrderForm(current => ({
      ...current,
      title: '',
      description: '',
      plannedDate: ''
    }))
    setAiSuggestion(null)
    setSection('orders')

    if (isOnline) {
      await refresh()
      await loadAgenda()
    }

    setBusy(false)
  }

  async function updateStatus(order, status) {
    setBusy(true); setError(''); setNotice('')
    try {
      await changeWorkOrderStatus(order.id, status, '')
      setNotice(`OS #${order.id}: ${statusLabels[status]}.`)
      await refresh()
      await loadAgenda()
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }

  async function submitObservation(order) {
    const note = (observationNotes[order.id] || '').trim()
    if (!note) return

    const draft = {
      clientRequestId: crypto.randomUUID(),
      workOrderId: order.id,
      note,
      createdAt: new Date().toISOString()
    }

    setBusy(true)
    setError('')
    setNotice('')

    try {
      if (navigator.onLine) {
        try {
          await addWorkOrderObservation(
            order.id,
            note,
            draft.clientRequestId
          )

          setObservationNotes(current => ({ ...current, [order.id]: '' }))
          setNotice(`Observação registrada na OS #${order.id}; o status não foi alterado.`)
          await refresh()
          return
        } catch (e) {
          if (e.status && e.status < 500) {
            throw e
          }
        }
      }

      await saveObservationDraft(draft)
      setObservationDrafts(current => [
        ...current.filter(item => item.clientRequestId !== draft.clientRequestId),
        draft
      ])
      setObservationNotes(current => ({ ...current, [order.id]: '' }))
      setNotice(`Observação da OS #${order.id} salva neste aparelho e aguardando sincronização.`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function exportWorkOrderMarkdown(order) {
    setError('')
    setNotice('')

    try {
      const maintenances = await listExternalMaintenances(order.id)
      const yaml = value => JSON.stringify(value ?? '')
      const inline = value => String(value ?? '').replace(/\s+/g, ' ').trim()

      const history = [...(order.events || [])]
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map(event => {
          const label = event.fromStatus && event.fromStatus === event.toStatus
            ? 'Observação'
            : `${event.fromStatus ? `${statusLabels[event.fromStatus]} → ` : ''}${statusLabels[event.toStatus] || event.toStatus}`

          return `- ${formatDate(event.createdAt)} — ${label}${event.note ? `: ${inline(event.note)}` : ''}`
        })

      const maintenanceNotes = (maintenances || []).map(item => [
        `### ${formatServiceDate(item.serviceDate)} — ${inline(item.providerName || 'Prestador não informado')}`,
        '',
        '**Serviço:**',
        item.serviceDescription || '—',
        '',
        `**Peças:** ${item.partsDescription || 'Nenhuma peça descrita'}`
      ].join('\n'))

      const markdown = [
        '---',
        `daileon_id: ${order.id}`,
        `title: ${yaml(order.title || `OS ${order.id}`)}`,
        `equipment: ${yaml(order.equipmentName)}`,
        `asset_tag: ${yaml(order.equipmentAssetTag)}`,
        `status: ${order.status}`,
        `priority: ${order.priority}`,
        `planned_date: ${order.plannedDate ? yaml(order.plannedDate) : 'null'}`,
        `created_at: ${yaml(order.createdAt)}`,
        'tags: [daileon, ordem-de-servico]',
        '---',
        '',
        `# OS ${order.id}${order.title ? ` — ${inline(order.title)}` : ''}`,
        '',
        '## Equipamento',
        `- Nome: ${order.equipmentName || '—'}`,
        `- Patrimônio: ${order.equipmentAssetTag || '—'}`,
        '',
        '## Descrição',
        '',
        order.description || '—',
        '',
        '## Status e prioridade',
        `- Status: ${statusLabels[order.status] || order.status}`,
        `- Prioridade: ${priorityLabels[order.priority] || order.priority}`,
        `- Data planejada: ${formatServiceDate(order.plannedDate)}`,
        '',
        '## Histórico',
        ...(history.length ? history : ['- Nenhum evento registrado.']),
        '',
        '## Manutenções externas',
        '',
        ...(maintenanceNotes.length ? maintenanceNotes : ['Nenhuma manutenção externa registrada.']),
        ''
      ].join('\n')

      const slug = (order.title || order.equipmentName || 'ordem-servico')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

      const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `daileon-os-${order.id}-${slug || 'ordem-servico'}.md`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)

      setNotice(`Nota Markdown da OS #${order.id} exportada.`)
    } catch (e) {
      setError(`Não foi possível exportar a OS: ${e.message}`)
    }
  }

  function toggleExternalMaintenances(orderId) {
    const isOpen = Boolean(externalMaintenanceOpen[orderId])

    setExternalMaintenanceOpen(current => ({ ...current, [orderId]: !isOpen }))

    if (isOpen) {
      setExternalMaintenanceHistoryOpen(current => ({ ...current, [orderId]: false }))
    }
  }

  async function toggleExternalMaintenanceHistory(orderId) {
    const isOpen = Boolean(externalMaintenanceHistoryOpen[orderId])

    setExternalMaintenanceHistoryOpen(current => ({ ...current, [orderId]: !isOpen }))

    if (isOpen || externalMaintenances[orderId] !== undefined || externalMaintenanceLoading[orderId]) {
      return
    }

    setExternalMaintenanceLoading(current => ({ ...current, [orderId]: true }))
    setError('')

    try {
      const data = await listExternalMaintenances(orderId)
      setExternalMaintenances(current => ({ ...current, [orderId]: data }))
    } catch (e) {
      setError(e.message)
    } finally {
      setExternalMaintenanceLoading(current => ({ ...current, [orderId]: false }))
    }
  }

  async function submitExternalMaintenance(order) {
    const form = externalMaintenanceForms[order.id] || {
      providerName: '',
      serviceDescription: '',
      partsDescription: '',
      serviceDate: ''
    }

    if (!form.serviceDescription.trim()) {
      setError('Informe a descrição do serviço realizado.')
      return
    }

    setBusy(true)
    setError('')
    setNotice('')

    try {
      await createExternalMaintenance(order.id, {
        providerName: form.providerName.trim() || null,
        serviceDescription: form.serviceDescription.trim(),
        partsDescription: form.partsDescription.trim() || null,
        serviceDate: form.serviceDate || null
      })

      setExternalMaintenances(current => ({ ...current, [order.id]: undefined }))

      if (externalMaintenanceHistoryOpen[order.id]) {
        setExternalMaintenanceLoading(current => ({ ...current, [order.id]: true }))

        try {
          const data = await listExternalMaintenances(order.id)
          setExternalMaintenances(current => ({ ...current, [order.id]: data }))
        } catch (e) {
          setError(`Manutenção registrada, mas não foi possível atualizar os registros anteriores: ${e.message}`)
        } finally {
          setExternalMaintenanceLoading(current => ({ ...current, [order.id]: false }))
        }
      }

      setExternalMaintenanceForms(current => ({
        ...current,
        [order.id]: {
          providerName: '',
          serviceDescription: '',
          partsDescription: '',
          serviceDate: ''
        }
      }))
      setNotice(`Manutenção externa registrada na OS #${order.id}.`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  function updateExternalMaintenanceForm(orderId, key, value) {
    setExternalMaintenanceForms(current => ({
      ...current,
      [orderId]: {
        providerName: '',
        serviceDescription: '',
        partsDescription: '',
        serviceDate: '',
        ...current[orderId],
        [key]: value
      }
    }))
  }

  function formatServiceDate(value) {
    if (!value) return '—'
    const [year, month, day] = value.split('-')
    return `${day}/${month}/${year}`
  }

  const input = (label, key, required = false, maxLength) => (
    <label key={key} style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>
      {label}{required ? ' *' : ''}
      <input style={field} value={equipmentForm[key]} required={required} maxLength={maxLength}
        onChange={e => setEquipmentForm(current => ({ ...current, [key]: e.target.value }))} />
    </label>
  )

  return (
    <section style={{ color: '#f8fafc', maxWidth: 760, margin: '0 auto' }}>
      <div style={{ marginBottom: 14 }}>
        <h2 style={{ margin: '0 0 4px' }}>Equipamentos e Ordens de Serviço</h2>
        <p style={{ margin: 0, color: '#94a3b8' }}>Cadastro e histórico operacional no banco do projeto.</p>
      </div>
      {error && <div role="alert" style={{ ...card, border: '1px solid #ef4444', color: '#fecaca' }}>{error}</div>}
      {notice && <div role="status" style={{ ...card, border: '1px solid #10b981', color: '#a7f3d0' }}>{notice}</div>}
      {agenda.overdue.length > 0 && (
        <div
          role="alert"
          style={{
            ...card,
            border: '1px solid #ef4444',
            background: '#451a1a',
            color: '#fecaca'
          }}
        >
          <strong>
            Atenção: {agenda.overdue.length === 1
              ? 'há 1 OS atrasada.'
              : `há ${agenda.overdue.length} OS atrasadas.`}
          </strong>
          <button
            type="button"
            style={{ ...button, display: 'block', marginTop: 10, background: '#b91c1c' }}
            onClick={() => {
              setSection('agenda')
              loadAgenda()
            }}
          >
            Ver agenda
          </button>
        </div>
      )}
      <nav style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        {[
          ['orders', `OS (${orders.length + drafts.length})`],
          ['agenda', 'Agenda'],
          ['newOrder', 'Abrir OS'],
          ['equipment', `Equipamentos (${equipment.length})`],
          ['newEquipment', 'Cadastrar equipamento']
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => {
              setSection(key)
              if (key === 'agenda') loadAgenda()
            }}
            style={{
              ...button,
              flex: 1,
              padding: '10px 6px',
              background: section === key ? '#2563eb' : '#334155'
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {section === 'agenda' && (
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>Agenda de Ordens de Serviço</h3>

          {agendaLoading ? (
            <p style={{ color: '#cbd5e1' }}>Carregando agenda…</p>
          ) : (
            [
              {
                key: 'overdue',
                title: 'Atrasadas',
                border: '#ef4444',
                background: '#451a1a',
                badge: '#dc2626',
                label: 'ATRASADA'
              },
              {
                key: 'today',
                title: 'Para hoje',
                border: '#f59e0b',
                background: '#422006',
                badge: '#d97706',
                label: 'PARA HOJE'
              },
              {
                key: 'upcoming',
                title: 'Próximas',
                border: '#22c55e',
                background: '#052e16',
                badge: '#16a34a',
                label: 'PRÓXIMA'
              }
            ].map(group => (
              <section key={group.key} style={{ marginTop: 16 }}>
                <h4 style={{ marginBottom: 8 }}>
                  {group.title} ({agenda[group.key].length})
                </h4>

                {agenda[group.key].length === 0 ? (
                  <p style={{ color: '#94a3b8' }}>Nenhuma OS nesta categoria.</p>
                ) : (
                  agenda[group.key].map(order => (
                    <article
                      key={order.id}
                      style={{
                        border: `1px solid ${group.border}`,
                        borderLeft: `5px solid ${group.border}`,
                        background: group.background,
                        borderRadius: 8,
                        padding: 12,
                        marginTop: 10
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                          flexWrap: 'wrap'
                        }}
                      >
                        <strong>
                          OS #{order.id}{order.title ? ` · ${order.title}` : ''}
                        </strong>

                        <span
                          style={{
                            background: group.badge,
                            color: '#fff',
                            borderRadius: 999,
                            padding: '4px 9px',
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: 0.4
                          }}
                        >
                          {group.label}
                        </span>
                      </div>

                      <div style={{ marginTop: 8 }}>{order.equipmentName}</div>

                      <div style={{ color: '#cbd5e1', fontSize: 13, marginTop: 6 }}>
                        Data planejada: {formatServiceDate(order.plannedDate)}
                        {' · '}Status: {statusLabels[order.status]}
                        {' · '}Prioridade: {priorityLabels[order.priority]}
                      </div>

                      <p style={{ color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>
                        {order.description}
                      </p>
                    </article>
                  ))
                )}
              </section>
            ))
          )}
        </div>
      )}

      {section === 'newEquipment' && <form onSubmit={submitEquipment} style={card}>
        <h3 style={{ marginTop: 0 }}>Novo equipamento</h3>
        {input('Patrimônio / etiqueta', 'assetTag', true, 80)}
        {input('Nome do equipamento', 'name', true, 150)}
        {input('Fabricante', 'manufacturer', false, 120)}
        {input('Modelo', 'model', false, 120)}
        {input('Número de série', 'serialNumber', false, 120)}
        {input('Setor / localização', 'location', false, 180)}
        <button style={{ ...button, width: '100%' }} disabled={busy}>Salvar equipamento</button>
      </form>}

      {section === 'equipment' && <div>
        {equipment.length === 0 ? <div style={{ ...card, color: '#cbd5e1' }}>Nenhum equipamento cadastrado. Use “Cadastrar equipamento” para começar.</div> : equipment.map(item => (
          <article
            key={item.id}
            id={`equipment-${item.id}`}
            style={{
              ...card,
              ...(String(item.id) === selectedEquipmentId
                ? { border: '2px solid #22c55e', background: '#14532d' }
                : {})
            }}
          >

            <strong>{item.name}</strong>
            <div style={{ color: '#93c5fd', marginTop: 4 }}>
              Patrimônio: {item.assetTag}
            </div>
            <div style={{ color: '#cbd5e1', marginTop: 6 }}>
              {[item.manufacturer, item.model, item.serialNumber].filter(Boolean).join(' · ') || 'Sem detalhes técnicos'}
            </div>
            <div style={{ color: '#94a3b8', marginTop: 4 }}>
              Local: {item.location || 'Não informado'} · Cadastro: {formatDate(item.createdAt)}
            </div>

            {orders.filter(order => String(order.equipmentId) === String(item.id)).length > 0 ? (
              <div style={{ ...card, background: '#172033', marginTop: 12 }}>
                <strong>Ordens de Serviço deste equipamento</strong>

                {orders
                  .filter(order => String(order.equipmentId) === String(item.id))
                  .map(order => (
                    <div key={order.id} style={{ borderTop: '1px solid #475569', marginTop: 10, paddingTop: 10 }}>
                      <div>
                        OS #{order.id}{order.title ? ` — ${order.title}` : ''}
                        {' · '}{statusLabels[order.status] || order.status}
                      </div>

                      <button
                        type="button"
                        style={{ ...button, marginTop: 8 }}
                        onClick={() => {
                          setSelectedWorkOrderId(String(order.id))
                          setSection('orders')
                        }}
                      >
                        Abrir OS #{order.id}
                      </button>
                    </div>
                  ))}
              </div>
            ) : (
              <p style={{ color: '#94a3b8' }}>Nenhuma OS vinculada a este equipamento.</p>
            )}

            <div style={{ ...card, textAlign: 'center', background: '#0f172a', marginTop: 12 }}>
              <p style={{ color: '#cbd5e1', marginTop: 0 }}>Aponte a câmera para abrir este equipamento</p>
              <QRCodeSVG
                value={equipmentUrl(item.id)}
                size={180}
                level="M"
                includeMargin
                title={`QR Code do equipamento ${item.name}`}
              />
            </div>
          </article>
        ))}
      </div>}

      {section === 'newOrder' && <form onSubmit={submitOrder} style={card}>
        <h3 style={{ marginTop: 0 }}>Abrir Ordem de Serviço</h3>
        <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>Equipamento *
          <select style={field} value={orderForm.equipmentId} required disabled={!equipment.length}
            onChange={e => setOrderForm(current => ({ ...current, equipmentId: e.target.value }))}>
            <option value="">Selecione um equipamento</option>
            {equipment.map(item => <option key={item.id} value={item.id}>{item.assetTag} — {item.name}</option>)}
          </select>
        </label>
        <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>Nome da OS (opcional)
          <input style={field} value={orderForm.title} maxLength={150}
            onChange={e => setOrderForm(current => ({ ...current, title: e.target.value }))} />
        </label>
        <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>Descrição do problema / serviço *
          <textarea style={{ ...field, minHeight: 100, resize: 'vertical' }} value={orderForm.description} required maxLength={2000} disabled={suggestionLoading}
            onChange={e => {
              setOrderForm(current => ({ ...current, description: e.target.value }))
              setAiSuggestion(null)
            }} />
        </label>
        <button
          type="button"
          style={{ ...button, background: '#7c3aed', width: '100%', marginBottom: 12 }}
          disabled={busy || suggestionLoading || !orderForm.description.trim()}
          onClick={requestSuggestion}
        >
          {suggestionLoading ? 'Analisando descrição…' : 'Sugerir com IA'}
        </button>

        {aiSuggestion && (
          <div style={{ ...card, background: '#172033', marginBottom: 14 }}>
            <h4 style={{ marginTop: 0 }}>Sugestão da IA — revise antes de usar</h4>
            <p style={{ color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>
              {aiSuggestion.suggestedDescription}
            </p>
            <p style={{ color: '#cbd5e1' }}>
              Prioridade sugerida: {priorityLabels[aiSuggestion.suggestedPriority]}
            </p>
            <p style={{ color: '#94a3b8' }}>
              Motivo: {aiSuggestion.reason}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                style={{ ...button, background: '#475569' }}
                onClick={() => setOrderForm(current => ({
                  ...current,
                  description: aiSuggestion.suggestedDescription
                }))}
              >
                Usar descrição sugerida
              </button>
              <button
                type="button"
                style={{ ...button, background: '#475569' }}
                onClick={() => setOrderForm(current => ({
                  ...current,
                  priority: aiSuggestion.suggestedPriority
                }))}
              >
                Usar prioridade sugerida
              </button>
            </div>
          </div>
        )}
        <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>
          Data planejada (opcional)
          <input
            style={field}
            type="date"
            value={orderForm.plannedDate}
            onChange={e => setOrderForm(current => ({ ...current, plannedDate: e.target.value }))}
          />
        </label>
        <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>Prioridade
          <select style={field} value={orderForm.priority} onChange={e => setOrderForm(current => ({ ...current, priority: e.target.value }))}>
            {Object.entries(priorityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        {!equipment.length && <p style={{ color: '#fbbf24' }}>Cadastre um equipamento antes de abrir a OS.</p>}
        <button style={{ ...button, width: '100%' }} disabled={busy || suggestionLoading || !equipment.length}>
          Abrir OS
        </button>
      </form>}

      {section === 'orders' && <div>
        {drafts.length > 0 && (
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>
              Aguardando sincronização ({drafts.length})
            </h3>

            {drafts.map(draft => {
              const order = draft.order

              return (
                <article
                  key={draft.clientRequestId}
                  style={{
                    ...card,
                    border: '1px solid #f59e0b',
                    marginBottom: 10
                  }}
                >
                  <strong>
                    {order.title || 'Ordem de Serviço'} · {order.equipmentAssetTag}
                  </strong>
                  <div style={{ marginTop: 6 }}>
                    {order.equipmentName}
                  </div>
                  <p style={{ color: '#cbd5e1', whiteSpace: 'pre-wrap' }}>
                    {order.description}
                  </p>
                  <div style={{ color: '#fbbf24', fontSize: 13 }}>
                    Rascunho local — ainda não registrado no servidor
                  </div>
                </article>
              )
            })}
          </div>
        )}
        {orders.length === 0 && drafts.length === 0 ? <div style={{ ...card, color: '#cbd5e1' }}>Nenhuma OS ainda. Cadastre um equipamento e abra a primeira ordem.</div> : orders.map(order => (
          <article
            key={order.id}
            id={`work-order-${order.id}`}
            style={{
              ...card,
              marginBottom: 26,
              border: '1px solid #334155',
              borderLeft: '4px solid #3b82f6',
              borderBottom: '2px solid #3b82f6',
              ...(String(order.id) === selectedWorkOrderId
                ? { outline: '3px solid #22c55e', scrollMarginTop: 16 }
                : {})
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'start' }}>
              <strong>OS #{order.id}{order.title ? ` · ${order.title}` : ''} · {order.equipmentAssetTag}</strong>
              <span style={{ color: '#93c5fd', whiteSpace: 'nowrap' }}>{statusLabels[order.status]}</span>
            </div>
            <div style={{ marginTop: 6 }}>{order.equipmentName}</div>
            <p style={{ color: '#cbd5e1', whiteSpace: 'pre-wrap' }}>{order.description}</p>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>Prioridade: {priorityLabels[order.priority]} · Aberta: {formatDate(order.createdAt)}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8, marginTop: 12 }}>
              {order.plannedDate && (
                <div style={{ color: '#fbbf24', fontSize: 13, marginTop: 4 }}>
                  Data planejada: {formatServiceDate(order.plannedDate)}
                </div>
              )}
              <label style={{ color: '#cbd5e1', fontSize: 14 }}>Observação independente do status
                <input style={field} aria-label={`Observação independente do status da OS ${order.id}`} maxLength={500} placeholder="Escreva uma observação para o histórico" value={observationNotes[order.id] || ''}
                  onChange={e => setObservationNotes(current => ({ ...current, [order.id]: e.target.value }))} />
              </label>
              <button type="button" style={{ ...button, background: '#0f766e' }} disabled={busy || !(observationNotes[order.id] || '').trim()} onClick={() => submitObservation(order)}>
                Registrar observação na OS #{order.id}
              </button>
            </div>

            {observationDrafts
              .filter(draft => String(draft.workOrderId) === String(order.id))
              .map(draft => (
                <div
                  key={draft.clientRequestId}
                  style={{
                    ...card,
                    border: '1px solid #f59e0b',
                    marginTop: 10,
                    marginBottom: 0
                  }}
                >
                  <strong style={{ color: '#fbbf24' }}>
                    Observação aguardando sincronização
                  </strong>
                  <p style={{ color: '#cbd5e1', whiteSpace: 'pre-wrap', marginBottom: 0 }}>
                    {draft.note}
                  </p>
                </div>
              ))}

            <button
              type="button"
              style={{ ...button, background: '#0f766e', marginTop: 12, marginRight: 8 }}
              onClick={() => exportWorkOrderMarkdown(order)}
            >
              Exportar nota Markdown
            </button>

            <button
              type="button"
              style={{ ...button, background: '#7c3aed', marginTop: 12 }}
              onClick={() => toggleExternalMaintenances(order.id)}
            >
              {externalMaintenanceOpen[order.id] ? 'Ocultar manutenção externa' : 'Manutenção externa'}
            </button>

            {externalMaintenanceOpen[order.id] && (
              <section style={{ ...card, marginTop: 12, marginBottom: 0, background: '#172033' }}>
                <h4 style={{ marginTop: 0 }}>Manutenção externa — OS #{order.id}</h4>

                <form onSubmit={event => {
                  event.preventDefault()
                  submitExternalMaintenance(order)
                }}>
                  <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>
                    Prestador (opcional)
                    <input
                      style={field}
                      maxLength={180}
                      value={externalMaintenanceForms[order.id]?.providerName || ''}
                      onChange={event => updateExternalMaintenanceForm(order.id, 'providerName', event.target.value)}
                    />
                  </label>

                  <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>
                    Descrição do serviço *
                    <textarea
                      style={{ ...field, minHeight: 80, resize: 'vertical' }}
                      required
                      maxLength={2000}
                      value={externalMaintenanceForms[order.id]?.serviceDescription || ''}
                      onChange={event => updateExternalMaintenanceForm(order.id, 'serviceDescription', event.target.value)}
                    />
                  </label>

                  <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>
                    Peças utilizadas (opcional — apenas descrição)
                    <textarea
                      style={{ ...field, minHeight: 70, resize: 'vertical' }}
                      maxLength={2000}
                      value={externalMaintenanceForms[order.id]?.partsDescription || ''}
                      onChange={event => updateExternalMaintenanceForm(order.id, 'partsDescription', event.target.value)}
                    />
                  </label>

                  <label style={{ display: 'block', color: '#cbd5e1', fontSize: 14 }}>
                    Data do serviço (opcional; por padrão, hoje)
                    <input
                      style={field}
                      type="date"
                      value={externalMaintenanceForms[order.id]?.serviceDate || ''}
                      onChange={event => updateExternalMaintenanceForm(order.id, 'serviceDate', event.target.value)}
                    />
                  </label>

                  <button type="submit" style={{ ...button, width: '100%' }} disabled={busy}>
                    Registrar manutenção externa
                  </button>
                </form>

                <button
                  type="button"
                  style={{ ...button, background: '#475569', width: '100%', marginTop: 12 }}
                  disabled={externalMaintenanceLoading[order.id]}
                  onClick={() => toggleExternalMaintenanceHistory(order.id)}
                >
                  {externalMaintenanceHistoryOpen[order.id]
                    ? 'Ocultar registros anteriores'
                    : 'Ver registros anteriores'}
                </button>

                {externalMaintenanceHistoryOpen[order.id] && (
                  <div>
                    <h4>Registros anteriores</h4>

                    {externalMaintenanceLoading[order.id] ? (
                      <p style={{ color: '#cbd5e1' }}>Carregando registros…</p>
                    ) : externalMaintenances[order.id]?.length ? (
                      externalMaintenances[order.id].map(item => (
                        <article key={item.id} style={{ borderTop: '1px solid #475569', paddingTop: 10, marginTop: 10 }}>
                          <strong>{formatServiceDate(item.serviceDate)} · {item.providerName || 'Prestador não informado'}</strong>
                          <p style={{ color: '#cbd5e1', whiteSpace: 'pre-wrap' }}>{item.serviceDescription}</p>
                          <div style={{ color: '#94a3b8', whiteSpace: 'pre-wrap' }}>
                            Peças: {item.partsDescription || 'Nenhuma peça descrita'}
                          </div>
                        </article>
                      ))
                    ) : (
                      <p style={{ color: '#94a3b8' }}>Nenhuma manutenção externa registrada nesta OS.</p>
                    )}
                  </div>
                )}
              </section>
            )}

            {allowedNext[order.status]?.length > 0 && (
              <section
                aria-label={`Alterar status da OS ${order.id}`}
                style={{
                  border: '1px solid #475569',
                  borderRadius: 10,
                  padding: 12,
                  marginTop: 12,
                  background: '#172033'
                }}
              >
                <strong style={{ display: 'block', marginBottom: 8 }}>
                  Alterar status
                </strong>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {allowedNext[order.status].map(next => {
                    const actionLabels = {
                      IN_PROGRESS: 'Em andamento',
                      WAITING_PARTS: 'Aguardando peça',
                      COMPLETED: 'Concluir',
                      CANCELLED: 'Cancelar'
                    }

                    return (
                      <button
                        type="button"
                        key={next}
                        style={{
                          ...button,
                          background: next === 'CANCELLED' ? '#b91c1c' : '#475569'
                        }}
                        disabled={busy}
                        onClick={() => updateStatus(order, next)}
                      >
                        {actionLabels[next]}
                      </button>
                    )
                  })}
                </div>
              </section>
            )}

            <details style={{ marginTop: 12 }}>
              <summary style={{ cursor: 'pointer', color: '#93c5fd' }}>Histórico de status ({order.events.length})</summary>
              <ol
                reversed
                start={order.events.length}
                style={{ paddingLeft: 22, color: '#cbd5e1' }}
              >
                {[...order.events]
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .map(event => <li key={event.id} style={{ margin: '8px 0' }}>
                    <strong>{event.fromStatus && event.fromStatus === event.toStatus ? 'Observação' : (event.fromStatus ? `${statusLabels[event.fromStatus]} → ` : '') + statusLabels[event.toStatus]}</strong>
                    <div style={{ fontSize: 13, color: '#94a3b8' }}>{formatDate(event.createdAt)}{event.note ? ` · ${event.note}` : ''}</div>
                  </li>)}
              </ol>
            </details>
          </article>
        ))}
      </div>}
    </section>
  )
}