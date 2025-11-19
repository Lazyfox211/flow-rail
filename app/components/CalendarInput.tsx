'use client'

import { useState, useRef, useEffect } from 'react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { DayPicker } from 'react-day-picker'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import 'react-day-picker/dist/style.css'

interface CalendarInputProps {
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export default function CalendarInput({ name, label, placeholder, required }: CalendarInputProps) {
  const [date, setDate] = useState<Date | undefined>()
  const [isOpen, setIsOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Fermer le calendrier si on clique ailleurs
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate)
    setIsOpen(false) // Ferme après sélection
  }

  return (
    <div className="space-y-1.5 relative" ref={wrapperRef}>
      <label className="text-[10px] font-bold text-slate-400 uppercase ml-3">{label}</label>
      
      {/* Zone cliquable (Faux Input) */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full bg-slate-50 hover:bg-slate-100 cursor-pointer
          px-5 py-5 rounded-2xl transition-all duration-300 
          font-bold text-sm sm:text-base shadow-inner flex items-center justify-between
          ${isOpen ? 'ring-4 ring-blue-500/10 bg-white' : 'border-transparent'}
          ${!date ? 'text-slate-400' : 'text-slate-700'}
        `}
      >
        <div className="flex items-center gap-3">
            {date ? format(date, 'dd MMMM yyyy', { locale: fr }) : (placeholder || "Sélectionner")}
        </div>
        <CalendarIcon size={18} className="text-blue-500/70" />
      </div>

      {/* L'input caché pour le formulaire (C'est lui qui envoie la data au serveur) */}
      <input 
        type="hidden" 
        name={name} 
        value={date ? format(date, 'yyyy-MM-dd') : ''} 
        required={required}
      />

      {/* Le Calendrier Popup (Absolu) */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 z-50 bg-white p-4 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.2)] border border-slate-100 animate-[fadeIn_0.2s_ease-out]">
          <DayPicker
            mode="single"
            selected={date}
            onSelect={handleSelect}
            locale={fr}
            modifiersClassNames={{
              selected: 'bg-slate-900 text-white hover:bg-slate-800 rounded-full',
              today: 'text-blue-500 font-bold'
            }}
            styles={{
                head_cell: { textTransform: 'capitalize', fontSize: '0.8rem', color: '#94a3b8' },
                caption: { color: '#0f172a', fontWeight: 'bold' },
                day: { borderRadius: '10px' }
            }}
          />
        </div>
      )}
    </div>
  )
}