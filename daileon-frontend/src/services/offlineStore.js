const DB_NAME = 'daileon-offline'
const SNAPSHOTS = 'snapshots'
const DRAFTS = 'drafts'
const DB_VERSION = 2
const OBSERVATION_DRAFTS = 'observationDrafts'

let databasePromise

function openDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onupgradeneeded = () => {
        const database = request.result

        if (!database.objectStoreNames.contains(SNAPSHOTS)) {
          database.createObjectStore(SNAPSHOTS, { keyPath: 'key' })
        }

        if (!database.objectStoreNames.contains(DRAFTS)) {
          database.createObjectStore(DRAFTS, { keyPath: 'clientRequestId' })
        }

        if (!database.objectStoreNames.contains(OBSERVATION_DRAFTS)) {
          database.createObjectStore(OBSERVATION_DRAFTS, { keyPath: 'clientRequestId' })
        }
      }

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  return databasePromise
}

function transactionFinished(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = resolve
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveSnapshot({ equipment, orders, agenda }) {
  const database = await openDatabase()
  const transaction = database.transaction(SNAPSHOTS, 'readwrite')

  transaction.objectStore(SNAPSHOTS).put({
    key: 'main',
    equipment,
    orders,
    agenda,
    savedAt: new Date().toISOString()
  })

  await transactionFinished(transaction)
}

export async function loadSnapshot() {
  const database = await openDatabase()
  const transaction = database.transaction(SNAPSHOTS, 'readonly')
  const result = await requestResult(
    transaction.objectStore(SNAPSHOTS).get('main')
  )

  await transactionFinished(transaction)
  return result || null
}

export async function saveDraft(draft) {
  const database = await openDatabase()
  const transaction = database.transaction(DRAFTS, 'readwrite')

  transaction.objectStore(DRAFTS).put(draft)
  await transactionFinished(transaction)
}

export async function loadDrafts() {
  const database = await openDatabase()
  const transaction = database.transaction(DRAFTS, 'readonly')
  const drafts = await requestResult(
    transaction.objectStore(DRAFTS).getAll()
  )

  await transactionFinished(transaction)
  return drafts
}

export async function deleteDraft(clientRequestId) {
  const database = await openDatabase()
  const transaction = database.transaction(DRAFTS, 'readwrite')

  transaction.objectStore(DRAFTS).delete(clientRequestId)
  await transactionFinished(transaction)
}

export async function saveObservationDraft(draft) {
  const database = await openDatabase()
  const transaction = database.transaction(OBSERVATION_DRAFTS, 'readwrite')

  transaction.objectStore(OBSERVATION_DRAFTS).put(draft)
  await transactionFinished(transaction)
}

export async function loadObservationDrafts() {
  const database = await openDatabase()
  const transaction = database.transaction(OBSERVATION_DRAFTS, 'readonly')
  const drafts = await requestResult(
    transaction.objectStore(OBSERVATION_DRAFTS).getAll()
  )

  await transactionFinished(transaction)
  return drafts
}

export async function deleteObservationDraft(clientRequestId) {
  const database = await openDatabase()
  const transaction = database.transaction(OBSERVATION_DRAFTS, 'readwrite')

  transaction.objectStore(OBSERVATION_DRAFTS).delete(clientRequestId)
  await transactionFinished(transaction)
}