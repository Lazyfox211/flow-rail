// app/components/DateRangePicker.tsx
'use client'

import * as React from "react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { Calendar as CalendarIcon, X } from "lucide-react"
import { DateRange, DayPicker } from "react-day-picker"
import "react-day-picker/dist/style.css"

interface DateRangePickerProps {
  date: DateRange | undefined
  setDate: (date: DateRange | undefined) => void
}

export function DateRangePicker({ date, setDate }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={containerRef}>
      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-3 mb-1.5 block">
        Période d'intervention
      </label>
      
      {/* Le Bouton déclencheur */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`
            w-full bg-white p-4 rounded-2xl cursor-pointer transition-all duration-300 border-2
            flex items-center justify-between group relative
            ${isOpen ? 'border-slate-900 ring-4 ring-slate-100' : 'border-transparent hover:border-slate-200'}
            ${!date?.from ? 'bg-slate-50' : 'bg-white shadow-sm'}
        `}
      >
        <div className="flex items-center gap-3 overflow-hidden">
            <div className={`p-2 rounded-xl transition-colors ${date?.from ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-400'}`}>
                <CalendarIcon size={18} />
            </div>
            
            <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                    {date?.from && date?.to ? "Période sélectionnée" : "Dates"}
                </span>
                <span className={`text-sm font-bold truncate ${date?.from ? 'text-slate-800' : 'text-slate-400'}`}>
                    {date?.from ? (
                        date.to ? (
                            <>
                                {format(date.from, "dd MMM", { locale: fr })} - {format(date.to, "dd MMM yyyy", { locale: fr })}
                            </>
                        ) : (
                            format(date.from, "dd MMMM yyyy", { locale: fr })
                        )
                    ) : (
                        "Choisir les dates"
                    )}
                </span>
            </div>
        </div>

        {/* Bouton reset */}
        {date?.from && (
            <div 
                onClick={(e) => { e.stopPropagation(); setDate(undefined); }}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-300 hover:text-red-500 transition-colors"
            >
                <X size={16} />
            </div>
        )}
      </div>

      {/* Le Calendrier Popup */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-3 p-4 bg-white rounded-[1.5rem] shadow-2xl border border-slate-100 z-50 animate-[fadeIn_0.2s_ease-out]">
            <DayPicker
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={1}
                locale={fr}
                disabled={{ before: new Date() }}
                modifiersClassNames={{
                    selected: "bg-slate-900 text-white hover:bg-slate-800",
                    range_start: "rounded-l-lg bg-slate-900 text-white",
                    range_end: "rounded-r-lg bg-slate-900 text-white",
                    range_middle: "bg-slate-100 text-slate-900 !rounded-none",
                    today: "text-blue-500 font-bold"
                }}
                styles={{
                    caption: { color: '#0f172a', fontWeight: '800', textTransform: 'capitalize' },
                    head_cell: { color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' },
                    day: { borderRadius: '8px', fontSize: '0.9rem', margin: '1px' }
                }}
            />
            <div className="mt-4 pt-3 border-t border-slate-50 flex justify-end">
                <button 
                    onClick={() => setIsOpen(false)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-900 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                >
                    Fermer
                </button>
            </div>
        </div>
      )}
    </div>
  )
}