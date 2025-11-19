// app/agent/login/action.ts
'use server'

import { PrismaClient } from '@prisma/client'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const prisma = new PrismaClient()

// --- LOGIN (Connexion) ---
export async function loginAgent(formData: FormData) {
  const email = formData.get('email') as string
  const agent = await prisma.agent.findUnique({ where: { email } })

  if (!agent) return { error: "Email inconnu" }

  await createSession(agent.id)
}

// --- REGISTER (Inscription) ---
export async function registerAgent(formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const role = formData.get('role') as string

  const existing = await prisma.agent.findUnique({ where: { email } })
  if (existing) return { error: "Compte déjà existant" }

  const newAgent = await prisma.agent.create({
    data: { name, email, role, status: 'available' }
  })

  await createSession(newAgent.id)
}

// --- SESSION ---
async function createSession(agentId: number) {
  const cookieStore = await cookies()
  cookieStore.set('agentId', agentId.toString(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 1 semaine
    path: '/',
  })
  redirect('/agent')
}

// --- LOGOUT (Déconnexion) ---
export async function logoutAgent() {
  const cookieStore = await cookies()
  cookieStore.delete('agentId')
  redirect('/agent/login') // Retour au login
}