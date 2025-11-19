'use client'

import { useEffect, useState, useRef } from 'react'
import { getPendingCount } from '../actions'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export function OrderWatcher({ initialCount }: { initialCount: number }) {
  const [lastCount, setLastCount] = useState(initialCount)
  const router = useRouter()
  
  // On utilise une référence pour l'audio pour ne pas le recharger à chaque fois
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    // On prépare le son (un petit "ding" discret style aéroport)
    // Tu peux changer l'URL par un fichier local dans /public si tu préfères
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3')
  }, [])

  useEffect(() => {
    // La boucle de vérification (toutes les 10 secondes)
    const interval = setInterval(async () => {
      
      const serverCount = await getPendingCount()

      // SI le nouveau compte est supérieur à l'ancien => NOUVELLE COMMANDE !
      if (serverCount > lastCount) {
        
        // 1. Jouer le son
        audioRef.current?.play().catch(e => console.log("Click sur la page requis pour le son"))
        
        // 2. Afficher la Popup (Toast)
        toast.success('Nouvelle commande reçue !', {
          description: 'Un client vient de réserver une mission.',
          duration: 5000, // Reste 5 secondes
          action: {
            label: 'Voir',
            onClick: () => {
                const element = document.getElementById('commandes-en-attente')
                element?.scrollIntoView({ behavior: 'smooth' })
            }
          },
        })

        // 3. Rafraîchir les données de la page sans recharger
        router.refresh()
        
        // 4. Mettre à jour le compteur local
        setLastCount(serverCount)
      } 
      // Si le compte baisse (tu as assigné qqn), on met juste à jour sans bruit
      else if (serverCount < lastCount) {
        setLastCount(serverCount)
        router.refresh()
      }

    }, 10000) // Vérifie toutes les 10 secondes

    return () => clearInterval(interval)
  }, [lastCount, router])

  return null // Ce composant est invisible, il bosse dans l'ombre
}