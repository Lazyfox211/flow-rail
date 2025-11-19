// app/admin/page.tsx
import { getAgents, createAgent, getAllMissions, assignMission, seedDatabase, getPendingCount } from '../actions'
import { Plus, Shield, User, Calendar, MapPin, ArrowRight, HardHat, Bell, Database, RefreshCw, Moon, Sun, Hourglass, CheckCircle2 } from 'lucide-react'
import Image from 'next/image'
import { Toaster } from 'sonner'
import { OrderWatcher } from '../components/OrderWatcher'

export default async function AdminPage() {
  // 1. Récupération des données
  const agents = await getAgents()
  const missions = await getAllMissions()
  const pendingCount = await getPendingCount()

  // 2. Séparation des missions
  const pendingMissions = missions.filter((m: any) => !m.agentId)
  const assignedMissions = missions.filter((m: any) => m.agentId)

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-slate-900 font-sans selection:bg-red-500/20 selection:text-red-900 pb-20">
      
      {/* --- SYSTÈMES D'ALERTE --- */}
      <Toaster position="top-center" richColors />
      <OrderWatcher initialCount={pendingCount} />
      
      {/* --- HEADER --- */}
      <div className="bg-white/70 backdrop-blur-xl border-b border-slate-200/60 sticky top-0 z-50 transition-all duration-500">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-4 group cursor-pointer">
                <div className="relative w-9 h-9 hover:scale-110 transition-transform duration-500">
                    <Image src="/logo.png" alt="Logo" fill className="object-contain" />
                </div>
                <h1 className="text-lg font-bold text-slate-900 tracking-tight group-hover:text-[#E60000] transition-colors duration-300">
                    Console RH
                </h1>
            </div>
            
            <div className="flex items-center gap-6">
                <a href="/admin" className="text-slate-400 hover:text-slate-800 transition-colors" title="Actualiser les données">
                    <RefreshCw size={20} />
                </a>

                <a href="#commandes-en-attente" className="relative group cursor-pointer scroll-smooth">
                    <Bell size={24} className="text-slate-500 group-hover:text-slate-800 transition-colors" />
                    {pendingMissions.length > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#E60000] text-[10px] font-bold text-white border-2 border-white animate-bounce shadow-sm">
                            {pendingMissions.length}
                        </span>
                    )}
                </a>

                <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                    </span>
                    <span className="text-xs font-bold text-slate-500 bg-white/50 px-3 py-1.5 rounded-full border border-slate-200/60 backdrop-blur-sm">
                        Admin Connecté
                    </span>
                </div>
            </div>
        </div>
      </div>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start animate-[fadeIn_0.8s_ease-out_forwards]">
          
          {/* =====================================================================================
              COLONNE GAUCHE : GESTION AGENTS (4/12)
             ===================================================================================== */}
          <div className="xl:col-span-4 space-y-8">
            
            {/* FORMULAIRE CRÉATION AGENT */}
            <div className="bg-white rounded-[2rem] p-1 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white">
                <div className="bg-white/50 p-6 rounded-[1.8rem]">
                    <h2 className="font-bold text-base mb-6 flex items-center gap-3 text-slate-800">
                        <div className="bg-red-100 p-2 rounded-xl text-red-600"><Plus size={18}/></div>
                        Nouveau Recrutement
                    </h2>
                    
                    <form action={createAgent} className="space-y-5">
                        <div className="group">
                            <label className="text-[10px] font-bold text-slate-400 uppercase ml-3 mb-1 block">Identité</label>
                            <input name="name" required placeholder="Nom complet" className="w-full bg-slate-50 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-red-500/10 font-medium text-sm transition-all placeholder:text-slate-400" />
                        </div>
                        <div className="group">
                            <label className="text-[10px] font-bold text-slate-400 uppercase ml-3 mb-1 block">Contact</label>
                            <input name="email" required placeholder="Email pro" className="w-full bg-slate-50 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-red-500/10 font-medium text-sm transition-all placeholder:text-slate-400" />
                        </div>
                        <div className="group">
                            <label className="text-[10px] font-bold text-slate-400 uppercase ml-3 mb-1 block">Qualification</label>
                            <div className="relative">
                                <select name="role" className="w-full appearance-none bg-slate-50 p-4 rounded-2xl outline-none focus:ring-4 focus:ring-red-500/10 font-medium text-sm text-slate-700 cursor-pointer pr-10">
                                    <optgroup label="Sécurité Ferroviaire">
                                        <option value="Chef sécurité / Déclenchement / Mise à terre">Chef sécurité / Déclenchement / Mise à terre</option>
                                        <option value="Coordinateur de chantier">Coordinateur de chantier</option>
                                    </optgroup>
                                    <optgroup label="Ligne de Contact / Mise à terre">
                                        <option value="Fonction d'aide temporaire (FAT)">Fonction d'aide temporaire (FAT)</option>
                                        <option value="Monteur spécialiste">Monteur spécialiste</option>
                                        <option value="Aide monteur">Aide monteur</option>
                                        <option value="Équipe complète mise à terre">Équipe complète mise à terre</option>
                                    </optgroup>
                                </select>
                                <HardHat size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                            </div>
                        </div>
                        <button type="submit" className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-lg active:scale-[0.98] transition-all mt-4 text-sm">
                            Enregistrer l'agent
                        </button>
                    </form>
                </div>
            </div>

            {/* BOUTON SEED (Visible seulement si vide) */}
            {agents.length === 0 && (
                 <form action={seedDatabase}>
                    <button type="submit" className="w-full border border-dashed border-slate-300 text-slate-400 hover:text-slate-600 hover:border-slate-400 hover:bg-slate-50 font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all">
                        <Database size={14} />
                        Générer agents de test
                    </button>
                </form>
            )}

            {/* LISTE AGENTS */}
            <div className="pl-2">
                <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-5 flex justify-between items-center px-1">
                    Effectif Actif <span className="bg-white border border-slate-100 text-slate-600 px-2.5 py-1 rounded-lg">{agents.length}</span>
                </h3>
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 scrollbar-hide">
                    {agents.map((agent: any) => (
                        <div key={agent.id} className="bg-white p-3.5 rounded-2xl border border-transparent hover:border-slate-200 flex items-center gap-4 shadow-sm hover:shadow-md transition-all cursor-default">
                            <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center font-bold text-slate-600 text-xs">
                                {agent.name.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-bold text-sm text-slate-900 truncate">{agent.name}</p>
                                <p className="text-[10px] text-slate-400 truncate font-bold uppercase tracking-wide">{agent.role.split(' ')[0]}...</p>
                            </div>
                            <div className="w-2 h-2 rounded-full bg-green-500 ring-2 ring-green-100"></div>
                        </div>
                    ))}
                </div>
            </div>
          </div>

          {/* =====================================================================================
              COLONNE DROITE : DISPATCH & PLANNING (8/12)
             ===================================================================================== */}
          <div className="xl:col-span-8 space-y-12">
            
            {/* --- SECTION 1 : COMMANDES EN ATTENTE --- */}
            <div id="commandes-en-attente" className="scroll-mt-28">
                <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                    <span className="bg-[#E60000] text-white w-7 h-7 flex items-center justify-center rounded-lg text-xs shadow-lg shadow-red-500/40 animate-pulse">
                        {pendingMissions.length}
                    </span>
                    Commandes en attente
                </h2>

                {pendingMissions.length === 0 ? (
                    <div className="bg-white/60 backdrop-blur-sm rounded-[2rem] p-12 text-center border-2 border-dashed border-slate-200 text-slate-400">
                        <p className="font-medium text-sm">Aucune nouvelle commande pour le moment.</p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {pendingMissions.map((mission: any) => {
                            // Filtrage intelligent
                            const recommendedAgents = agents.filter((a: any) => 
                                a.role.toLowerCase().includes(mission.title.toLowerCase()) || 
                                mission.title.toLowerCase().includes(a.role.toLowerCase())
                            )
                            const otherAgents = agents.filter((a: any) => 
                                !a.role.toLowerCase().includes(mission.title.toLowerCase()) && 
                                !mission.title.toLowerCase().includes(a.role.toLowerCase())
                            )

                            // Calculs d'affichage
                            const isNight = mission.shiftType === 'Nuit'
                            const start = new Date(mission.date).toLocaleDateString('fr-CH', { day: 'numeric', month: 'short' })
                            const end = mission.endDate ? new Date(mission.endDate).toLocaleDateString('fr-CH', { day: 'numeric', month: 'short' }) : start
                            const dateDisplay = start === end ? start : `${start} - ${end}`

                            return (
                                <div key={mission.id} className="bg-white p-6 rounded-[2.5rem] shadow-sm hover:shadow-xl border border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-8 transition-all group relative overflow-hidden">
                                    
                                    {/* BANDEAU NUIT */}
                                    {isNight && <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-900 z-10"></div>}

                                    {/* Info Mission */}
                                    <div className="space-y-4 flex-1 relative z-0">
                                        <div className="flex flex-wrap items-center gap-3 pt-2">
                                            <span className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border border-blue-100">
                                                {mission.clientName}
                                            </span>
                                            <span className="text-slate-500 text-xs font-bold flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                                                <Calendar size={12}/> {dateDisplay}
                                            </span>
                                            {isNight && <span className="text-indigo-100 bg-indigo-900 text-[10px] font-bold flex items-center gap-1 px-3 py-1.5 rounded-full"><Moon size={10}/> NUIT</span>}
                                        </div>
                                        
                                        <div>
                                            <h3 className="text-xl font-black text-slate-900 leading-tight">{mission.title}</h3>
                                            <div className="flex items-center gap-4 mt-2">
                                                <p className="text-slate-500 text-sm flex items-center gap-2 font-medium">
                                                    <MapPin size={16} className="text-red-500"/> {mission.location}
                                                </p>
                                                <p className="text-blue-600 text-sm flex items-center gap-2 font-bold bg-blue-50 px-2 py-1 rounded-lg">
                                                    <Hourglass size={14}/> {mission.duration}h
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Zone Dispatch */}
                                    <div className="bg-slate-50 p-2 rounded-[1.8rem] border border-slate-200 lg:min-w-[380px]">
                                        <form action={assignMission} className="bg-white rounded-[1.5rem] p-5 shadow-sm border border-slate-100 h-full flex flex-col justify-center">
                                            
                                            {/* L'INPUT CACHÉ EST BIEN LÀ */}
                                            <input type="hidden" name="missionId" value={mission.id} />

                                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3 block flex justify-between">
                                                Dispatching
                                                <span className="text-green-600">{recommendedAgents.length} dispos</span>
                                            </label>
                                            
                                            <div className="flex gap-2">
                                                <div className="relative flex-1">
                                                    <select name="agentId" className="w-full appearance-none bg-slate-50 hover:bg-slate-100 border-transparent text-slate-700 text-sm font-bold rounded-xl p-3.5 pr-8 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all cursor-pointer">
                                                        <optgroup label="✅ Recommandés">
                                                            {recommendedAgents.map((a: any) => (
                                                                <option key={a.id} value={a.id}>🟢 {a.name}</option>
                                                            ))}
                                                        </optgroup>
                                                        <optgroup label="⚠️ Autres">
                                                            {otherAgents.map((a: any) => (
                                                                <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
                                                            ))}
                                                        </optgroup>
                                                    </select>
                                                    <User size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                                                </div>
                                                <button type="submit" className="bg-slate-900 hover:bg-blue-600 text-white w-12 rounded-xl transition-all shadow-lg flex items-center justify-center active:scale-90">
                                                    <ArrowRight size={22} />
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
            
            {/* --- SECTION 2 : PLANNING VALIDÉ --- */}
            <div className="pt-10 border-t border-slate-200/60">
                 <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6 pl-1 flex items-center gap-2">
                    <Shield size={14} /> Planning validé ({assignedMissions.length})
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {assignedMissions.map((mission: any) => {
                        const start = new Date(mission.date).toLocaleDateString('fr-CH', { day: 'numeric', month: 'short' })
                        const end = mission.endDate ? new Date(mission.endDate).toLocaleDateString('fr-CH', { day: 'numeric', month: 'short' }) : start
                        const isNight = mission.shiftType === 'Nuit'

                        return (
                            <div key={mission.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex justify-between items-start relative overflow-hidden group hover:border-green-300 transition-colors">
                                {isNight && <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-indigo-900"></div>}
                                
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <p className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md uppercase tracking-wide">
                                            {start === end ? start : `${start} - ${end}`}
                                        </p>
                                        {isNight && <Moon size={12} className="text-indigo-900"/>}
                                    </div>
                                    <p className="font-bold text-slate-900 text-base leading-tight">{mission.title}</p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <p className="text-xs text-slate-500 font-medium flex gap-1 items-center">
                                            <MapPin size={12}/> {mission.location}
                                        </p>
                                        <p className="text-[10px] text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded">
                                            {mission.duration}h
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="bg-green-50 pl-1.5 pr-3 py-1.5 rounded-full text-xs font-bold text-green-800 border border-green-100 inline-flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-[10px] shadow-sm font-extrabold text-slate-800">
                                        {mission.agent?.name.charAt(0)}
                                    </div>
                                    {mission.agent?.name.split(' ')[0]}
                                </div>
                            </div>
                        )
                    })}
                 </div>
            </div>

          </div>
      </main>
      <style dangerouslySetInnerHTML={{__html: `.scrollbar-hide::-webkit-scrollbar { display: none; } .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }`}} />
    </div>
  )
}