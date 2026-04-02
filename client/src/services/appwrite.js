import { Client, Databases, ID, Query } from 'appwrite'

const client = new Client()
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1')
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID)

const databases = new Databases(client)

const DB_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID
const SAVED_TRIPS_COL = import.meta.env.VITE_APPWRITE_SAVED_TRIPS_COLLECTION_ID
const TRIP_REQUESTS_COL = import.meta.env.VITE_APPWRITE_TRIP_REQUESTS_COLLECTION_ID

const isAppwriteConfigured = () => {
  return DB_ID && DB_ID !== 'YOUR_DATABASE_ID_HERE' && SAVED_TRIPS_COL && SAVED_TRIPS_COL !== 'YOUR_SAVED_TRIPS_COLLECTION_ID'
}

/**
 * Save a completed trip to Appwrite
 */
export async function saveTrip(tripData, tripName = null) {
  if (!isAppwriteConfigured()) {
    console.warn('[Appwrite] Not configured — skipping save')
    return null
  }

  try {
    const doc = await databases.createDocument(DB_ID, SAVED_TRIPS_COL, ID.unique(), {
      requestId: tripData.requestId || ID.unique(),
      destination: tripData.destination,
      source: tripData.source,
      duration: tripData.duration,
      totalEstimatedCost: tripData.totalEstimatedCost,
      budgetRemaining: tripData.budgetRemaining,
      staySuggestion: JSON.stringify(tripData.selectedStay),
      days: JSON.stringify(tripData.days),
      costBreakdown: JSON.stringify(tripData.costBreakdown),
      routePlan: JSON.stringify(tripData.routePlan),
      aiSummary: tripData.aiSummary || '',
      warnings: JSON.stringify(tripData.warnings || []),
      alternativeSuggestions: JSON.stringify(tripData.alternativeSuggestions || []),
      tripName: tripName || `${tripData.source} → ${tripData.destination}`,
      isSaved: true,
      generatedAt: tripData.generatedAt || new Date().toISOString(),
    })
    return doc
  } catch (err) {
    console.error('[Appwrite] Save trip error:', err)
    return null
  }
}

/**
 * Fetch all saved trips
 */
export async function getSavedTrips() {
  if (!isAppwriteConfigured()) return []

  try {
    const result = await databases.listDocuments(DB_ID, SAVED_TRIPS_COL, [
      Query.orderDesc('$createdAt'),
      Query.limit(20),
    ])
    return result.documents.map(doc => ({
      ...doc,
      staySuggestion: JSON.parse(doc.staySuggestion || '{}'),
      days: JSON.parse(doc.days || '[]'),
      costBreakdown: JSON.parse(doc.costBreakdown || '{}'),
      routePlan: JSON.parse(doc.routePlan || '[]'),
      warnings: JSON.parse(doc.warnings || '[]'),
      alternativeSuggestions: JSON.parse(doc.alternativeSuggestions || '[]'),
    }))
  } catch (err) {
    console.error('[Appwrite] Fetch trips error:', err)
    return []
  }
}

/**
 * Delete a saved trip
 */
export async function deleteSavedTrip(documentId) {
  if (!isAppwriteConfigured()) return false

  try {
    await databases.deleteDocument(DB_ID, SAVED_TRIPS_COL, documentId)
    return true
  } catch (err) {
    console.error('[Appwrite] Delete trip error:', err)
    return false
  }
}

export { isAppwriteConfigured }
