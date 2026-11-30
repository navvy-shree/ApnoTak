import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import { ShieldIcon } from '../components/Icons'
import { getLanguage, LANGUAGE_GROUPS, LANGUAGES, regionsFor, type LanguageId, type RegionId } from '../lib/languages'
import { newCaseId, useCases } from '../store/CaseStore'

export default function NewCase() {
  const { createCase } = useCases()
  const navigate = useNavigate()
  const [caseId] = useState(newCaseId)
  const [ward, setWard] = useState('')
  const [language, setLanguage] = useState<LanguageId>('kn')
  const [region, setRegion] = useState<RegionId>('unknown')
  const [consent, setConsent] = useState(false)

  const lang = getLanguage(language)
  const regions = regionsFor(lang)
  const karnatakaAccents = regions.length > 2

  const chooseLanguage = (id: LanguageId) => {
    setLanguage(id)
    // Drop a Karnataka accent that no longer applies to the new language
    if (!regionsFor(getLanguage(id)).some((r) => r.id === region)) setRegion('unknown')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!consent) return
    createCase({ id: caseId, language, region, ward: ward.trim() || undefined })
    navigate(`/case/${caseId}/interview`)
  }

  return (
    <div className="app-bg min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-on-bg">New patient case</h1>
        <p className="mt-2 text-on-bg/80">The case is anonymous. Only a case ID is used, never a guessed name.</p>

        <form onSubmit={submit} className="mt-8 flex flex-col gap-7 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-end gap-6">
            <div>
              <span className="text-sm font-semibold text-muted">Case ID</span>
              <p className="mt-1 font-display text-2xl font-bold">{caseId}</p>
            </div>
            <label className="flex min-w-[220px] flex-1 flex-col gap-1.5">
              <span className="text-sm font-semibold">Ward or bed (optional)</span>
              <input
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder="e.g. Ward 6B, Bed 12"
                className="h-11 rounded-lg border border-line px-3 outline-none focus:border-sea focus:ring-2 focus:ring-sea/20"
              />
            </label>
          </div>

          <fieldset>
            <legend className="mb-1 text-sm font-semibold">Language the patient speaks</legend>
            <p className="mb-3 text-xs text-muted">Speech is transcribed with Groq Whisper. Typing is available if audio transcription is unavailable.</p>
            {LANGUAGE_GROUPS.map((g) => (
              <div key={g.id} className="mb-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{g.label}</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {LANGUAGES.filter((l) => l.group === g.id).map((l) => (
                    <label
                      key={l.id}
                      className={`cursor-pointer rounded-xl border p-3 ${language === l.id ? 'border-sea bg-sea-50' : 'border-line hover:border-sea/50'}`}
                    >
                      <input
                        type="radio"
                        name="lang"
                        value={l.id}
                        checked={language === l.id}
                        onChange={() => chooseLanguage(l.id)}
                        className="sr-only"
                      />
                      <span className="block text-[15px] font-semibold">{l.native}</span>
                      {l.label !== l.native && <span className="text-xs text-muted">{l.label}</span>}
                      {!l.sttNative && (
                        <span className="mt-1.5 block w-fit rounded bg-warn-bg px-1.5 py-0.5 text-[10px] font-semibold text-warn">
                          closest model
                        </span>
                      )}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            {lang.note && <p className={`text-sm ${lang.sttNative ? 'text-muted' : 'text-warn'}`}>{lang.note}</p>}
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Accent / region (if known)</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {regions.map((r) => (
                <label
                  key={r.id}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 ${region === r.id ? 'border-sea bg-sea-50' : 'border-line hover:border-sea/50'}`}
                >
                  <input
                    type="radio"
                    name="region"
                    value={r.id}
                    checked={region === r.id}
                    onChange={() => setRegion(r.id)}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold">{r.label}</span>
                  <span className="text-xs text-muted">{r.places}</span>
                </label>
              ))}
            </div>
            {!karnatakaAccents && (
              <p className="mt-2 text-xs text-muted">
                Karnataka’s regional accents are listed for Karnataka languages and English.
              </p>
            )}
            <p className="mt-2 text-xs text-muted">
              The accent helps interpret the recording. It is also a clue in itself, and is saved as unverified.
            </p>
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
          <p className="-mt-4 flex items-center gap-2 text-xs text-muted">
            <ShieldIcon size={14} /> Recording cannot start without permission.
          </p>
        </form>
      </main>
    </div>
  )
}
