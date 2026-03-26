"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react"
import { DEFAULT_FORMULAS, type FormulaConfig } from "./formulas"

// ── Context Types ────────────────────────────────────────────────────────────

interface FormulaContextValue {
  formulas: FormulaConfig
  updateFormula: (key: string, expression: string) => void
  resetFormula: (key: string) => void
  resetAllFormulas: () => void
  isDefault: (key: string) => boolean
}

const FormulaContext = createContext<FormulaContextValue | null>(null)

const STORAGE_KEY = "payroll-formulas"

// ── Helper: deep-clone defaults with overrides ───────────────────────────────

function buildFormulas(
  overrides: Record<string, string> = {}
): FormulaConfig {
  const result: FormulaConfig = {}
  for (const [key, entry] of Object.entries(DEFAULT_FORMULAS)) {
    result[key] = {
      ...entry,
      expression: overrides[key] ?? entry.expression,
    }
  }
  return result
}

function toStorable(formulas: FormulaConfig): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, entry] of Object.entries(formulas)) {
    if (entry.expression !== DEFAULT_FORMULAS[key]?.expression) {
      out[key] = entry.expression
    }
  }
  return out
}

// ── Provider ─────────────────────────────────────────────────────────────────

export function FormulaProvider({ children }: { children: ReactNode }) {
  const [formulas, setFormulas] = useState<FormulaConfig>(() => {
    // SSR-safe: start with defaults, hydrate from localStorage in useEffect
    return buildFormulas()
  })

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const overrides = JSON.parse(stored) as Record<string, string>
        setFormulas(buildFormulas(overrides))
      }
    } catch {
      // ignore corrupted data
    }
  }, [])

  // Persist to localStorage whenever formulas change
  const persist = useCallback((f: FormulaConfig) => {
    try {
      const storable = toStorable(f)
      if (Object.keys(storable).length === 0) {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(storable))
      }
    } catch {
      // storage full or unavailable
    }
  }, [])

  const updateFormula = useCallback(
    (key: string, expression: string) => {
      setFormulas((prev) => {
        const next = { ...prev }
        if (next[key]) {
          next[key] = { ...next[key], expression }
        }
        persist(next)
        return next
      })
    },
    [persist]
  )

  const resetFormula = useCallback(
    (key: string) => {
      setFormulas((prev) => {
        const next = { ...prev }
        if (next[key] && DEFAULT_FORMULAS[key]) {
          next[key] = { ...next[key], expression: DEFAULT_FORMULAS[key].expression }
        }
        persist(next)
        return next
      })
    },
    [persist]
  )

  const resetAllFormulas = useCallback(() => {
    const fresh = buildFormulas()
    setFormulas(fresh)
    persist(fresh)
  }, [persist])

  const isDefault = useCallback(
    (key: string) => {
      return formulas[key]?.expression === DEFAULT_FORMULAS[key]?.expression
    },
    [formulas]
  )

  return (
    <FormulaContext.Provider
      value={{ formulas, updateFormula, resetFormula, resetAllFormulas, isDefault }}
    >
      {children}
    </FormulaContext.Provider>
  )
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useFormulas() {
  const ctx = useContext(FormulaContext)
  if (!ctx) {
    throw new Error("useFormulas must be used within a FormulaProvider")
  }
  return ctx
}
