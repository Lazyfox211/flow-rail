// app/actions.ts
'use server'

import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'

const prisma = new PrismaClient()

// ============================================================================
// UTILITAIRES
// ============================================================================

// Calcul du nombre de jours entre deux dates (inclusif)
function getDaysDiff(start: Date, end: Date) {
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; 
}

// Estimation des heures pour le filtre de disponibilité (avant booking)
function calculateMissionHours(start: Date, end: Date): number {
  const days = getDaysDiff(start, end)
  return days * 9; // Estimation moyenne de 9h utilisée pour le pré-filtrage
}

// ============================================================================
// SECTION 1 : ADMIN & GESTION RH
// ============================================================================

// Récupérer la liste alphabétique des agents
export async function getAgents() {
  return await prisma.agent.findMany({ orderBy: { name: 'asc' } })
}

// Créer un agent manuellement
export async function createAgent(formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const role = formData.get('role') as string
  try {
    await prisma.agent.create({ data: { name, email, role, status: 'available' } })
    revalidatePath('/admin')
  } catch(e) {
    console.log("Erreur création agent (email doublon ?)")
  }
}

// Générateur d'agents de test (Seed) - AVEC FIX EMAIL UNIQUE
export async function seedDatabase() {
  const roles = [
    "Chef sécurité / Déclenchement / Mise à terre",
    "Coordinateur de chantier",
    "Fonction d'aide temporaire (FAT)",
    "Monteur spécialiste",
    "Aide monteur",
    "Équipe complète mise à terre"
  ]
  const names = ["Jean", "Marc", "Sophie", "Luc", "Sarah", "Pierre", "Paul", "Jacques", "Marie", "Nicolas"]
  
  for (const role of roles) {
    for (let i = 0; i < 5; i++) {
      const name = `${names[Math.floor(Math.random() * names.length)]} ${Math.floor(Math.random() * 1000)}`
      // On ajoute un ID aléatoire dans l'email pour éviter les crashs Prisma
      const email = `${name.replace(' ', '.').toLowerCase()}.${Math.floor(Math.random()*99999)}@flowrail.ch`
      
      const exists = await prisma.agent.findUnique({ where: { email } })
      if (!exists) {
          await prisma.agent.create({ data: { name, email, role, status: 'available' } })
      }
    }
  }
  revalidatePath('/admin')
}

// ============================================================================
// SECTION 2 : LOGIQUE MÉTIER (290 HEURES)
// ============================================================================

// Filtrer les agents disponibles (qui ne dépassent pas 290h sur 30 jours glissants)
export async function getAvailableAgentsByRole(role: string, dateStr: string, proposedHours: number) {
  if (!dateStr) return []
  const start = new Date(dateStr)
  
  // On regarde 30 jours en arrière
  const thirtyDaysAgo = new Date(start)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const candidates = await prisma.agent.findMany({
    where: { 
      role: { contains: role },
      status: 'available'
    },
    include: {
      missions: {
        where: {
          date: {
            gte: thirtyDaysAgo,
            lte: start
          }
        }
      }
    }
  })

  // Utilisation de 'any' pour éviter les blocages TypeScript sur les jointures complexes
  const qualifiedAgents = candidates.map((agent: any) => {
    // Somme des heures déjà effectuées
    const hoursDone = agent.missions.reduce((acc: number, m: any) => acc + (m.duration || 8.25), 0)
    
    // Projection : Heures faites + Nouvelle mission (Jours * Heures/Jour)
    // Note : Pour le filtre rapide, on utilise l'heure journalière proposée comme estimation
    const projectedTotal = hoursDone + proposedHours

    return {
      id: agent.id,
      name: agent.name,
      role: agent.role,
      status: agent.status,
      // L'agent est-il surchargé ? (> 290h)
      isOverloaded: projectedTotal > 290
    }
  })

  // On ne renvoie que les agents disponibles
  return qualifiedAgents.filter((a: any) => !a.isOverloaded)
}

// ============================================================================
// SECTION 3 : COMMANDE CLIENT (BOOKING)
// ============================================================================

export async function createClientBooking(formData: FormData) {
  const clientName = formData.get('clientName') as string
  const roleRequested = formData.get('title') as string 
  const location = formData.get('location') as string
  
  // Dates
  const dateStr = formData.get('date') as string
  const endDateStr = formData.get('endDate') as string
  
  // Options
  const shiftType = formData.get('shiftType') as string
  const dailyHours = parseFloat(formData.get('duration') as string) // Heures par jour

  // GPS (Latitude / Longitude)
  const latStr = formData.get('latitude') as string
  const lngStr = formData.get('longitude') as string
  const latitude = latStr ? parseFloat(latStr) : null
  const longitude = lngStr ? parseFloat(lngStr) : null

  // ID Agent spécifique (Booking Direct)
  const specificAgentId = formData.get('specificAgentId') 
    ? parseInt(formData.get('specificAgentId') as string) 
    : null

  // Validation contrat
  const liability = formData.get('liability')
  if (liability !== 'on') throw new Error("Refusé")

  // CALCUL DE LA DURÉE TOTALE (Jours * Heures par jour)
  const start = new Date(dateStr)
  const end = endDateStr ? new Date(endDateStr) : new Date(dateStr)
  const days = getDaysDiff(start, end)
  const totalDuration = days * dailyHours 

  await prisma.mission.create({
    data: {
      title: roleRequested, 
      location,
      latitude,   // GPS
      longitude,  // GPS
      date: start,
      endDate: end,
      shiftType: shiftType || 'Jour',
      duration: totalDuration, // Total des heures stocké en base
      clientName,
      liabilityAccepted: true,
      description: specificAgentId ? "Réservation directe Client" : "Dispatch requis par Admin",
      agentId: specificAgentId 
    }
  })
  
  revalidatePath('/admin')
  revalidatePath('/agent')
}

// ============================================================================
// SECTION 4 : AGENT & DISPATCH
// ============================================================================

// Récupérer le planning d'un agent
export async function getAgentPlanning(id: number) {
  return await prisma.mission.findMany({
    where: { agentId: id },
    orderBy: { date: 'asc' }
  })
}

// Statistiques pour la jauge 290h
export async function getAgentStats(agentId: number) {
  const now = new Date()
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(now.getDate() - 30)

  const missions = await prisma.mission.findMany({
    where: { agentId: agentId, date: { gte: thirtyDaysAgo } }
  })
  
  // Somme des durées
  const totalHours = missions.reduce((acc: number, m: any) => acc + (m.duration || 8.25), 0)
  
  return { 
    totalHours: Math.round(totalHours * 100) / 100, 
    limit: 290 
  }
}

// Récupérer TOUTES les missions (Pour l'admin)
export async function getAllMissions() {
  return await prisma.mission.findMany({
    include: { agent: true },
    orderBy: { date: 'asc' }
  })
}

// Assigner une mission (Dispatch Admin)
export async function assignMission(formData: FormData) {
  const missionId = parseInt(formData.get('missionId') as string)
  const agentId = parseInt(formData.get('agentId') as string)

  await prisma.mission.update({
    where: { id: missionId },
    data: { agentId: agentId }
  })

  revalidatePath('/admin')
  revalidatePath('/agent')
}

// Compter les missions en attente (Pour la notif Admin)
export async function getPendingCount() {
  return await prisma.mission.count({
    where: { agentId: null }
  })
}