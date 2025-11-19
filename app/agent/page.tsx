// app/agent/page.tsx

// 1. FORCE LA MISE À JOUR (Pas de cache)
export const dynamic = 'force-dynamic' 

import { getAgentPlanning, getAgentStats } from '../actions'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Calendar, MapPin, Clock, LogOut, Briefcase, Navigation, CheckCircle2, Sun, Moon, Hourglass, PieChart } from 'lucide-react'
import { logoutAgent } from './login/action'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function AgentPage() {
  // --- SÉCURITÉ : VÉRIFICATION COOKIE ---
  const cookieStore = await cookies()
  const agentIdCookie = cookieStore.get('agentId')

  if (!agentIdCookie) {
    redirect('/agent/login')
  }

  // --- RÉCUPÉRATION AGENT ---
  const agentId = parseInt(agentIdCookie.value)
  const agentInfo = await prisma.agent.findUnique({ where: { id: agentId } })
  
  // Si l'agent n'existe plus (reset BDD), on déconnecte
  if (!agentInfo) {
      redirect('/agent/login')
  }

  // --- RÉCUPÉRATION DONNÉES ---
  const data = await getAgentPlanning(agentId)
  const myMissions = data || []
  const stats = await getAgentStats(agentId)

  return (
    <div className="min-h-screen bg-[#F2F2F7] font-sans py-10 px-4 text-slate-900 flex justify-center items-start selection:bg-blue-100">
      
      <div className="w-full max-w-md space-y-8 animate-[slideUp_0.5s_ease-out]">

        {/* =====================================================================================
            1. CARTE PROFIL (HEADER)
           ===================================================================================== */}
        <div className="bg-slate-900 rounded-[2.5rem] p-6 text-white shadow-xl relative overflow-hidden border border-slate-800">
            
            {/* Bouton Déconnexion */}
            <div className="absolute top-6 right-6 z-20">
                 <form action={logoutAgent}>
                    <button className="bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-all backdrop-blur-md group border border-white/5">
                        <LogOut size={18} className="text-slate-300 group-hover:text-white transition-colors"/>
                    </button>
                </form>
            </div>

            {/* Infos Agent */}
            <div className="mt-4 flex flex-col items-center text-center relative z-10">
                <div className="w-24 h-24 bg-white text-slate-900 rounded-[1.5rem] flex items-center justify-center text-4xl font-black shadow-2xl mb-5 border-4 border-slate-800">
                    {agentInfo.name.charAt(0)}
                </div>
                
                <h1 className="text-2xl font-black tracking-tight uppercase truncate max-w-full leading-tight">
                    {agentInfo.name}
                </h1>
                
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5 mt-1">
                    Espace Personnel
                </p>
                
                <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl border border-white/10 backdrop-blur-md shadow-inner">
                     <Briefcase size={14} className="text-blue-300"/>
                     <span className="text-xs font-bold truncate max-w-[200px] text-slate-200">
                        {agentInfo.role.split('/')[0]}
                     </span>
                </div>
            </div>

            {/* Jauge des 290h */}
            <div className="mt-8 bg-black/20 p-4 rounded-2xl border border-white/5">
                <div className="flex justify-between items-end mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
                        <PieChart size={12}/> Cumul 30 jours
                    </span>
                    <span className="text-sm font-black text-white">
                        {stats.totalHours}h <span className="text-slate-600 font-normal text-xs">/ 290h</span>
                    </span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                        className={`h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,0,0,0.5)] ${
                            stats.totalHours > 280 ? 'bg-red-500' : 'bg-green-400'
                        }`} 
                        style={{ width: `${Math.min((stats.totalHours / 290) * 100, 100)}%` }}
                    />
                </div>
            </div>
        </div>

        {/* =====================================================================================
            2. LISTE DES MISSIONS
           ===================================================================================== */}
        <div>
            <div className="flex items-center justify-between px-4 mb-4">
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">Vos Missions</h2>
                <span className="bg-white shadow-sm text-slate-600 text-xs font-extrabold px-3 py-1 rounded-full border border-slate-100">
                    {myMissions.length}
                </span>
            </div>

            {myMissions.length === 0 ? (
                // --- ÉTAT VIDE ---
                <div className="bg-white rounded-[2.5rem] p-12 text-center shadow-sm border border-white/50">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                        <Calendar size={32} />
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg">Aucune mission</h3>
                    <p className="text-sm text-slate-500 mt-1 font-medium">Votre planning est vide pour le moment.</p>
                </div>
            ) : (
                // --- LISTE DES CARTES ---
                <div className="space-y-5">
                    {myMissions.map((mission: any) => {
                        // Calculs Dates
                        const start = new Date(mission.date).toLocaleDateString('fr-CH', { day: 'numeric', month: 'short' })
                        const end = mission.endDate ? new Date(mission.endDate).toLocaleDateString('fr-CH', { day: 'numeric', month: 'short' }) : start
                        const dateDisplay = start === end ? start : `${start} - ${end}`
                        
                        // Détection Nuit
                        const isNight = mission.shiftType === 'Nuit'
                        
                        // Lien Google Maps Dynamique
                        const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mission.location)}`

                        return (
                            <div key={mission.id} className="group bg-white rounded-[2rem] p-6 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] border border-white relative overflow-hidden transition-all active:scale-[0.98] hover:shadow-lg">
                                
                                {/* --- BARRE SPÉCIALE NUIT (Le bandeau que tu voulais) --- */}
                                {isNight && (
                                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-900 z-20 shadow-sm" />
                                )}

                                {/* En-tête Carte */}
                                <div className="flex justify-between items-start mb-4 pt-2 relative z-10">
                                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg uppercase tracking-wider border border-blue-100">
                                        {mission.clientName || "Interne"}
                                    </span>
                                    
                                    <div className="flex gap-2">
                                        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border border-slate-200">
                                            <Calendar size={12}/> {dateDisplay}
                                        </span>
                                        {/* Badge Nuit */}
                                        {isNight && (
                                            <span className="text-xs font-bold text-indigo-100 bg-indigo-900 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm">
                                                <Moon size={10}/> Nuit
                                            </span>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Titre Mission */}
                                <h3 className="text-lg font-black text-slate-900 leading-tight mb-5 pr-4">
                                    {mission.title}
                                </h3>
                                
                                {/* --- GRILLE DE DÉTAILS --- */}
                                <div className="grid grid-cols-2 gap-2.5 mb-6 relative z-10">
                                    {/* Lieu */}
                                    <div className="bg-slate-50 p-3.5 rounded-2xl flex flex-col gap-1.5 border border-slate-100">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
                                            <MapPin size={12}/> Lieu
                                        </span>
                                        <span className="text-xs font-bold text-slate-800 truncate leading-relaxed">
                                            {mission.location}
                                        </span>
                                    </div>
                                    
                                    {/* Quart (Jour/Nuit) */}
                                    <div className="bg-slate-50 p-3.5 rounded-2xl flex flex-col gap-1.5 border border-slate-100">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
                                            {isNight ? <Moon size={12}/> : <Sun size={12}/>} Type
                                        </span>
                                        <span className="text-xs font-bold text-slate-800">
                                            {mission.shiftType}
                                        </span>
                                    </div>

                                    {/* Durée Totale (Large) */}
                                    <div className="col-span-2 bg-blue-50/50 p-3.5 rounded-2xl flex items-center justify-between border border-blue-100/60">
                                        <span className="text-[10px] font-bold text-blue-400 uppercase flex items-center gap-1.5">
                                            <Hourglass size={12}/> Durée planifiée
                                        </span>
                                        <span className="text-sm font-black text-blue-700">
                                            {mission.duration} Heures
                                        </span>
                                    </div>
                                </div>

                                {/* Boutons Footer */}
                                <div className="flex gap-3 relative z-10">
                                    <button className="flex-1 bg-slate-900 text-white py-4 rounded-2xl text-sm font-bold shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2 active:scale-95 transition-all hover:bg-slate-800">
                                        <CheckCircle2 size={18}/> Pointage
                                    </button>
                                    
                                    {/* BOUTON GPS GOOGLE MAPS */}
                                    <a 
                                        href={googleMapsUrl}
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="w-14 bg-white border-2 border-slate-100 text-blue-500 rounded-2xl flex items-center justify-center hover:bg-blue-50 hover:border-blue-200 transition-colors shadow-sm active:scale-95"
                                    >
                                        <Navigation size={20} />
                                    </a>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
      `}} />
    </div>
  )
}