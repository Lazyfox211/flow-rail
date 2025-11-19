// app/agent/login/page.tsx
'use client'

import { loginAgent, registerAgent } from './action' // Il cherche action.ts juste à côté, c'est bon !
import { ArrowRight, UserPlus, Briefcase, User, Mail, AlertTriangle } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { toast, Toaster } from 'sonner'

export default function AgentLoginPage() {
  const [isRegistering, setIsRegistering] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    const action = isRegistering ? registerAgent : loginAgent
    const result = await action(formData)

    if (result?.error) {
        toast.error("Erreur", {
            description: result.error,
            icon: <AlertTriangle className="text-red-500" />,
            duration: 4000,
        })
        setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F2F2F7] flex flex-col items-center justify-center p-6 font-sans selection:bg-slate-200">
      <Toaster position="top-center" richColors />

      <div className="w-full max-w-sm bg-white p-8 rounded-[2.5rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.1)] text-center transition-all duration-500 ease-out">
        
        <div className="relative w-20 h-20 mx-auto mb-6 hover:scale-110 transition-transform duration-500">
            <Image src="/logo.png" alt="Flow Rail" fill className="object-contain" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">
            {isRegistering ? "Créer un compte" : "Espace Agent"}
        </h1>
        <p className="text-slate-400 text-xs mb-8 font-bold uppercase tracking-wide">
          {isRegistering ? "Rejoignez les équipes terrain" : "Connexion sécurisée"}
        </p>

        <form action={handleSubmit} className="space-y-4 text-left">
            
            {isRegistering && (
                <div className="relative group animate-[fadeIn_0.4s_ease-out]">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-500 transition-colors"/>
                    <input name="name" type="text" required placeholder="Nom complet" className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white pl-12 pr-4 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-700 transition-all placeholder:text-slate-400 placeholder:font-normal"/>
                </div>
            )}

            <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-500 transition-colors"/>
                <input name="email" type="email" required placeholder="Email professionnel" className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white pl-12 pr-4 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-700 transition-all placeholder:text-slate-400 placeholder:font-normal"/>
            </div>

            {isRegistering && (
                <div className="relative group animate-[fadeIn_0.4s_ease-out]">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-500 transition-colors pointer-events-none"/>
                    <select name="role" className="w-full appearance-none bg-slate-50 hover:bg-slate-100 focus:bg-white pl-12 pr-8 py-4 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-700 transition-all cursor-pointer text-sm truncate">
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
                </div>
            )}

            <button type="submit" disabled={isLoading} className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 active:scale-95 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70">
                {isLoading ? <span className="animate-pulse">Vérification...</span> : (isRegistering ? <><UserPlus size={18} /> S'inscrire</> : <><ArrowRight size={18} /> Connexion</>)}
            </button>
        </form>

        <div className="mt-8 border-t border-slate-100 pt-6">
            <button onClick={() => { setIsRegistering(!isRegistering); toast.dismiss() }} className="text-xs text-slate-500 hover:text-blue-600 font-bold transition-colors">
                {isRegistering ? "Déjà un compte ? Se connecter" : "Pas encore de compte ? Créer un profil"}
            </button>
        </div>

      </div>
      
      <p className="mt-8 text-xs text-slate-400 font-medium">© Flow Rail Security</p>
      
      <style jsx global>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}