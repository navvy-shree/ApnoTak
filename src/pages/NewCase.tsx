import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import { ShieldIcon } from '../components/Icons'
import { newCaseId, useCases } from '../store/CaseStore'
import type { CaseLanguage } from '../types'

const LANGS: { value: CaseLanguage; label: string; hint: string }[] = [
  { value: 'ta', label: 'தமிழ் Tamil', hint: 'Questions read aloud in Tamil' },
  { value: 'mixed', label: 'Tamil + English', hint: 'For mixed speech' },
  { value: 'en', label: 'English', hint: 'Questions read aloud in English' },
]

export default function NewCase() {
  const { createCase } = useCases()
  const navigate = useNavigate()
  const [caseId] = useState(newCaseId)
  const [ward, setWard] = useState('')
  const [language, setLanguage] = useState<CaseLanguage>('ta')
  const [consent, setConsent] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!consent) return
    createCase({ id: caseId, language, ward: ward.trim() || undefined })
    navigate(`/case/${caseId}/interview`)
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-bold">New patient case</h1>
        <p className="mt-2 text-muted">The case is anonymous. Only a case ID is used, never a guessed name.</p>

        <form onSubmit={submit} className="mt-8 flex flex-col gap-6 rounded-2xl border border-line bg-white p-6">
          <div>
            <span className="text-sm font-semibold text-muted">Case ID</span>
            <p className="mt-1 font-display text-2xl font-bold">{caseId}</p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Ward or bed (optional)</span>
            <input
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              placeholder="e.g. Ward 6B, Bed 12"
              className="h-11 rounded-lg border border-line px-3 outline-none focus:border-sea focus:ring-2 focus:ring-sea/20"
            />
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-sm font-semibold">Patient’s preferred language</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {LANGS.map((l) => (
                <label
                  key={l.value}
                  className={`cursor-pointer rounded-xl border p-3 ${language === l.value ? 'border-sea bg-sea-50' : 'border-line'}`}
                >
                  <input
                    type="radio"
                    name="lang"
                    value={l.value}
                    checked={language === l.value}
                    onChange={() => setLanguage(l.value)}
                    className="sr-only"
                  />
                  <span className="block font-semibold">{l.label}</span>
                  <span className="text-xs text-muted">{l.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex items-start gap-3 rounded-xl bg-mint-50 p-4">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1 h-5 w-5 accent-sea"
            />
            <span className="text-sm leading-relaxed">
              <b>Permission to record.</b> I have explained that this conversation will be recorded and transcribed to
              help find the patient’s family, and the patient (or an authorised person) has agreed.
            </span>
          </label>

          <button
            type="submit"
            disabled={!consent}
            className="h-12 cursor-pointer rounded-xl bg-sea font-semibold text-white hover:bg-sea-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            Start interview
          </button>
          <p className="-mt-2 flex items-center gap-2 text-xs text-muted">
            <ShieldIcon size={14} /> Recording cannot start without permission.
          </p>
        </form>
      </main>
    </div>
  )
}
