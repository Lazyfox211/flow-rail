// app/client/page.tsx
'use client'

import { createClientBooking, getAvailableAgentsByRole } from '../actions'
import { Building2, MapPin, CheckCircle2, Sun, Moon, HardHat, UserCheck, Clock, TrainFront, Loader2, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import { useState, useEffect } from 'react'
import { toast, Toaster } from 'sonner'
import { DateRange } from "react-day-picker"
import { format } from "date-fns"
import { DateRangePicker } from '../components/DateRangePicker' // IMPORT CORRIGÉ AVEC {}

export default function ClientPage() {
  const [selectedRole, setSelectedRole] = useState("Chef sécurité / Déclenchement / Mise à terre")
  const [availableAgents, setAvailableAgents] = useState<any[]>([])
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null)
  const [loadingAgents, setLoadingAgents] = useState(false)
  
  const [isLongShift, setIsLongShift] = useState(false)
  const [customHours, setCustomHours] = useState(8.25)
  
  // Calendrier moderne
  const [dateRange, setDateRange] = useState<DateRange | undefined>()

  // Recherche Gare
  const [locationQuery, setLocationQuery] = useState("")
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSearchingStation, setIsSearchingStation] = useState(false)

  // 1. AUTOCOMPLETE GARE API
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (locationQuery.length > 2) {
        setIsSearchingStation(true)
        try {
          const response = await fetch(`https://transport.opendata.ch/v1/locations?query=${encodeURIComponent(locationQuery)}&type=station`)
          const data = await response.json()
          const stations = data.stations.filter((s: any) => s.id !== null).map((s: any) => s.name).slice(0, 5)
          setSuggestions(stations)
          setShowSuggestions(true)
        } catch (error) { console.error(error) } finally { setIsSearchingStation(false) }
      } else { setSuggestions([]); setShowSuggestions(false) }
    }, 300)
    return () => clearTimeout(delayDebounceFn)
  }, [locationQuery])

  // 2. RECHERCHE AGENTS (Filtre 290h)
  useEffect(() => {
    async function fetchAgents() {
      if (!dateRange?.from) return

      setLoadingAgents(true)
      const hoursToBook = isLongShift ? customHours : 8.25
      const startStr = format(dateRange.from, 'yyyy-MM-dd')
      const endStr = dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : startStr

      const agents = await getAvailableAgentsByRole(selectedRole, startStr, hoursToBook)
      setAvailableAgents(agents)
      setLoadingAgents(false)
      setSelectedAgentId(null)
    }
    fetchAgents()
  }, [selectedRole, dateRange, isLongShift, customHours])

  return (
    <div className="min-h-screen bg-[#F5F5F7] font-sans flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-blue-100 selection:text-blue-900">
      <Toaster position="top-center" />
      
      <div className="text-center mb-8 space-y-2">
        <div className="relative w-20 h-20 mx-auto mb-4">
            <Image src="/logo.png" alt="Flow Rail" fill className="object-contain drop-shadow-lg" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Réservation</h1>
        <p className="text-slate-500 text-sm">Base de données CFF/SBB • Disponibilité temps réel</p>
      </div>

      <div className="w-full max-w-2xl bg-white p-8 rounded-[2.5rem] shadow-sm border border-white/60">
        
        <form action={async (formData) => {
            if(selectedAgentId) formData.append('specificAgentId', selectedAgentId.toString())
            formData.append('duration', (isLongShift ? customHours : 8.25).toString())
            formData.set('location', locationQuery)
            
            await createClientBooking(formData)
            toast.success("Commande validée !", { description: "L'agent a reçu l'itinéraire GPS." })
        }} className="space-y-8">
          
          {/* INPUTS CACHÉS POUR LE SERVEUR */}
          <input type="hidden" name="date" value={dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : ''} required />
          <input type="hidden" name="endDate" value={dateRange?.to ? format(dateRange.to, 'yyyy-MM-dd') : (dateRange?.from ? format(dateRange.from, 'yyyy-MM-dd') : '')} />

          {/* ENTREPRISE */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-3">Entreprise</h3>
            <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"><Building2 size={20} /></div>
                <input name="clientName" required placeholder="Société (ex: MOB)" className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border-transparent pl-14 pr-6 py-5 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800 shadow-inner" />
            </div>
          </div>

          {/* MISSION */}
          <div className="space-y-5">
             <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-3">Mission</h3>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative group">
                    <select 
                        name="title" 
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="w-full appearance-none bg-slate-50 hover:bg-slate-100 focus:bg-white border-transparent pl-6 pr-14 py-5 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-700 cursor-pointer shadow-inner text-sm sm:text-base truncate"
                    >
                        <optgroup label="Sécurité Ferroviaire">
                            <option value="Chef sécurité / Déclenchement / Mise à terre">Chef sécurité / Déclenchement / Mise à terre</option>
                            <option value="Coordinateur de chantier">Coordinateur de chantier</option>
                        </optgroup>
                        <optgroup label="Ligne de Contact / Mise à terre">
                            <option value="Fonction d'aide temporaire (FAT)">Fonction d'aide temporaire (FAT)</option>
                            <option value="Monteur spécialiste">Monteur spécialiste</option>
                        </optgroup>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"><HardHat size={20}/></div>
                </div>

                <div className="bg-slate-100 p-1.5 rounded-2xl flex relative shadow-inner h-full">
                    <div className="flex-1 relative">
                        <input type="radio" name="shiftType" value="Jour" id="shift-day" className="peer sr-only" defaultChecked />
                        <label htmlFor="shift-day" className="flex items-center justify-center gap-2 w-full h-full rounded-xl text-sm font-bold text-slate-500 cursor-pointer transition-all peer-checked:bg-white peer-checked:text-orange-500 peer-checked:shadow-md"><Sun size={18} /> Jour</label>
                    </div>
                    <div className="flex-1 relative">
                        <input type="radio" name="shiftType" value="Nuit" id="shift-night" className="peer sr-only" />
                        <label htmlFor="shift-night" className="flex items-center justify-center gap-2 w-full h-full rounded-xl text-sm font-bold text-slate-500 cursor-pointer transition-all peer-checked:bg-slate-800 peer-checked:text-blue-300 peer-checked:shadow-md"><Moon size={18} /> Nuit</label>
                    </div>
                </div>
             </div>

             {/* DATES (CALENDRIER MODERNE) */}
             <div className="z-20 relative">
                <DateRangePicker date={dateRange} setDate={setDateRange} />
             </div>

             {/* DURÉE (DESIGN iOS) */}
             <div className="bg-slate-50 p-1 rounded-2xl border border-slate-100 flex items-center justify-between pr-4 pl-4 py-3">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${isLongShift ? 'bg-blue-100 text-blue-600' : 'bg-slate-200 text-slate-500'} transition-colors`}>
                        <Clock size={20} />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Durée planifiée</span>
                        <span className="text-sm font-bold text-slate-800">
                            {isLongShift ? 'Personnalisée' : 'Standard (8.25h)'}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {isLongShift && (
                        <div className="relative w-20 animate-[fadeIn_0.2s_ease-out]">
                            <input type="number" step="0.25" min="8.25" value={customHours} onChange={(e) => setCustomHours(parseFloat(e.target.value))} className="w-full bg-white border border-blue-200 rounded-lg py-1 px-2 text-center font-bold text-blue-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                        </div>
                    )}
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={isLongShift} onChange={(e) => setIsLongShift(e.target.checked)} />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                    </label>
                </div>
             </div>

             {/* RECHERCHE GARE */}
             <div className="relative group pt-2 z-10">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 z-10">
                    {isSearchingStation ? <Loader2 className="animate-spin" size={20}/> : <TrainFront size={20} />}
                </div>
                <input 
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Gare ou lieu précis (ex: Gare de Genève)" 
                    className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white border-transparent pl-14 pr-6 py-5 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-slate-800 shadow-inner placeholder:text-slate-400" 
                    autoComplete="off"
                />
                {showSuggestions && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50">
                        {suggestions.map((station, index) => (
                            <div key={index} onClick={() => { setLocationQuery(station); setShowSuggestions(false) }} className="px-5 py-3 hover:bg-blue-50 cursor-pointer flex items-center gap-3 transition-colors border-b border-slate-50 last:border-0">
                                <MapPin size={16} className="text-red-500" /><span className="text-sm font-bold text-slate-700">{station}</span>
                            </div>
                        ))}
                    </div>
                )}
                {showSuggestions && <div className="fixed inset-0 z-0" onClick={() => setShowSuggestions(false)}></div>}
             </div>

             {/* AGENTS DISPONIBLES */}
             <div className="animate-[fadeIn_0.4s_ease-out] pt-2">
                <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-3 mb-2 flex items-center justify-between">
                    Agents disponibles
                    {loadingAgents && <span className="text-blue-500 animate-pulse">Vérification 290h...</span>}
                </h3>
                {!dateRange?.from ? (
                    <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center text-slate-400 text-sm">Veuillez choisir une période.</div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                        <div onClick={() => setSelectedAgentId(null)} className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center gap-3 transition-all ${selectedAgentId === null ? 'border-slate-900 bg-slate-900 text-white shadow-md' : 'border-slate-100 bg-slate-50 hover:border-slate-300 text-slate-600'}`}>
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"><HardHat size={18}/></div>
                            <div><p className="font-bold text-sm">Déléguer le choix</p><p className="text-[10px] opacity-70">Flow Rail choisira</p></div>
                        </div>
                        {availableAgents.map(agent => (
                            <div key={agent.id} onClick={() => setSelectedAgentId(agent.id)} className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center gap-3 transition-all ${selectedAgentId === agent.id ? 'border-green-500 bg-green-50 text-green-900 shadow-md' : 'border-slate-100 bg-white hover:border-slate-300 text-slate-900'}`}>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${selectedAgentId === agent.id ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-500'}`}>{agent.name.charAt(0)}</div>
                                <div className="flex-1 min-w-0"><p className="font-bold text-sm truncate">{agent.name}</p><p className="text-[10px] opacity-70 flex items-center gap-1"><UserCheck size={10}/> Disponible</p></div>
                                {selectedAgentId === agent.id && <CheckCircle2 size={18} className="text-green-600"/>}
                            </div>
                        ))}
                    </div>
                )}
             </div>
          </div>

          {/* --- CASE OBLIGATOIRE (VERTE) --- */}
          <div className="bg-green-50/80 p-6 rounded-[1.8rem] border border-green-100/50 group hover:bg-green-100/80 transition-colors">
            <div className="flex items-start gap-4">
                <input id="liability" name="liability" type="checkbox" required className="mt-1 w-5 h-5 accent-green-600 cursor-pointer" />
                <label htmlFor="liability" className="text-sm text-green-900/80 font-medium cursor-pointer leading-relaxed select-none"><span className="font-extrabold flex items-center gap-2 mb-1 text-green-700 text-base"><ShieldCheck size={18}/> Confirmation contractuelle</span> Je confirme la commande ferme pour les dates sélectionnées. J'accepte que toute annulation sera <span className="underline decoration-2 decoration-green-400/50 font-bold">facturée à 100%</span>.</label>
            </div>
          </div>

          <button type="submit" className="w-full bg-slate-900 hover:bg-black text-white font-bold py-5 rounded-2xl shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-lg"><CheckCircle2 size={22}/> Confirmer la commande</button>

        </form>
      </div>
      <div className="mt-12 text-center"><p className="text-xs font-bold text-slate-400">© Flow Rail Suisse</p></div>
    </div>
  )
}