"use client"

import { useState, useMemo } from "react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useFormulas } from "@/lib/formula-context"
import {
  DEFAULT_FORMULAS,
  validateFormula,
  evaluateFormula,
} from "@/lib/formulas"
import {
  Settings,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Calculator,
  FileText,
} from "lucide-react"

interface FormulaSettingsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function FormulaSettings({ open, onOpenChange }: FormulaSettingsProps) {
  const { formulas, updateFormula, resetFormula, resetAllFormulas, isDefault } =
    useFormulas()

  // Local draft state for expressions being edited
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const getDraft = (key: string) =>
    drafts[key] ?? formulas[key]?.expression ?? ""

  const handleDraftChange = (key: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [key]: value }))
  }

  const handleBlur = (key: string) => {
    const draft = drafts[key]
    if (draft !== undefined && draft !== formulas[key]?.expression) {
      const entry = formulas[key]
      const allVars = collectAvailableVars(key)
      const error = validateFormula(draft, allVars)
      if (!error) {
        updateFormula(key, draft)
      }
    }
    // Clear draft
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleKeyDown = (key: string, e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleBlur(key)
    }
  }

  const handleReset = (key: string) => {
    resetFormula(key)
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const handleResetAll = () => {
    resetAllFormulas()
    setDrafts({})
  }

  // Collect all relevant variable names for validation
  function collectAvailableVars(key: string): string[] {
    const entry = DEFAULT_FORMULAS[key]
    if (!entry) return []
    // Include declared variables + common computed variable names
    const allComputedKeys = Object.keys(DEFAULT_FORMULAS)
    return [...new Set([...entry.variables, ...allComputedKeys])]
  }

  // Group formulas
  const payrollFormulas = useMemo(
    () =>
      Object.entries(formulas).filter(([, entry]) => entry.group === "payroll"),
    [formulas]
  )
  const rateFormulas = useMemo(
    () =>
      Object.entries(formulas).filter(([, entry]) => entry.group === "rates"),
    [formulas]
  )

  const customCount = useMemo(
    () => Object.keys(formulas).filter((key) => !isDefault(key)).length,
    [formulas, isDefault]
  )

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg w-full p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 shadow-md">
              <Settings className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <SheetTitle className="text-lg font-bold">
                Formula Settings
              </SheetTitle>
              <SheetDescription className="text-xs">
                Customize payroll computation formulas
              </SheetDescription>
            </div>
            {customCount > 0 && (
              <Badge variant="secondary" className="text-xs gap-1">
                <Sparkles className="h-3 w-3" />
                {customCount} custom
              </Badge>
            )}
          </div>
        </SheetHeader>

        <div className="px-6 pb-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Edit formulas using math expressions. Changes are saved
              automatically.
            </p>
            {customCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetAll}
                className="text-xs gap-1 text-muted-foreground hover:text-destructive h-7"
              >
                <RotateCcw className="h-3 w-3" />
                Reset All
              </Button>
            )}
          </div>
        </div>

        <Separator />

        <ScrollArea className="flex-1">
          <div className="px-6 py-4 flex flex-col gap-6">
            {/* Payroll Formulas */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Payroll Formulas
              </h3>
              <div className="flex flex-col gap-3">
                {payrollFormulas.map(([key, entry]) => (
                  <FormulaField
                    key={key}
                    formulaKey={key}
                    entry={entry}
                    draft={getDraft(key)}
                    isCustom={!isDefault(key)}
                    onDraftChange={handleDraftChange}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    onReset={handleReset}
                    collectVars={collectAvailableVars}
                  />
                ))}
              </div>
            </div>

            <Separator />

            {/* Rate Computation Formulas */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide flex items-center gap-2">
                <Calculator className="h-4 w-4 text-primary" />
                Rate Computation Formulas
              </h3>
              <div className="flex flex-col gap-3">
                {rateFormulas.map(([key, entry]) => (
                  <FormulaField
                    key={key}
                    formulaKey={key}
                    entry={entry}
                    draft={getDraft(key)}
                    isCustom={!isDefault(key)}
                    onDraftChange={handleDraftChange}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    onReset={handleReset}
                    collectVars={collectAvailableVars}
                  />
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* Footer */}
        <Separator />
        <div className="px-6 py-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
            <p>
              Use variable names like <code className="font-mono text-primary">monthlyRate</code>,{" "}
              <code className="font-mono text-primary">salary</code>, etc.
              Standard math operators (+, -, *, /) and parentheses are supported.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ── Individual Formula Field ─────────────────────────────────────────────────

interface FormulaFieldProps {
  formulaKey: string
  entry: { label: string; expression: string; variables: string[] }
  draft: string
  isCustom: boolean
  onDraftChange: (key: string, value: string) => void
  onBlur: (key: string) => void
  onKeyDown: (key: string, e: React.KeyboardEvent) => void
  onReset: (key: string) => void
  collectVars: (key: string) => string[]
}

function FormulaField({
  formulaKey,
  entry,
  draft,
  isCustom,
  onDraftChange,
  onBlur,
  onKeyDown,
  onReset,
  collectVars,
}: FormulaFieldProps) {
  const vars = collectVars(formulaKey)
  const error = validateFormula(draft, vars)
  const isValid = !error

  // Compute a sample result with all vars = 1000 for preview
  const sampleVars: Record<string, number> = {}
  vars.forEach((v) => (sampleVars[v] = 1000))
  const sampleResult = evaluateFormula(draft, sampleVars)

  const defaultExpr = DEFAULT_FORMULAS[formulaKey]?.expression ?? ""

  return (
    <div
      className={`rounded-lg border p-3 transition-colors ${
        isCustom
          ? "border-amber-500/30 bg-amber-500/5"
          : "border-border bg-card"
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
          {entry.label}
          {isCustom && (
            <Badge
              variant="outline"
              className="text-[9px] h-4 px-1 border-amber-500/50 text-amber-600 dark:text-amber-400"
            >
              Modified
            </Badge>
          )}
        </Label>
        <div className="flex items-center gap-1">
          {isValid ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                </TooltipTrigger>
                <TooltipContent side="left" className="text-xs">
                  Valid formula • Sample: {sampleResult.toFixed(2)}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                </TooltipTrigger>
                <TooltipContent side="left" className="text-xs">
                  {error}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          {isCustom && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => onReset(formulaKey)}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span className="sr-only">Reset to default</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left" className="text-xs">
                  Reset to: {defaultExpr}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>
      <Input
        value={draft}
        onChange={(e) => onDraftChange(formulaKey, e.target.value)}
        onBlur={() => onBlur(formulaKey)}
        onKeyDown={(e) => onKeyDown(formulaKey, e)}
        className={`h-8 font-mono text-xs ${
          !isValid ? "border-destructive focus-visible:ring-destructive" : ""
        }`}
        placeholder={defaultExpr}
      />
      <div className="flex items-center justify-between mt-1">
        <span className="text-[10px] text-muted-foreground">
          Variables: {entry.variables.join(", ")}
        </span>
        {isValid && !isNaN(sampleResult) && (
          <span className="text-[10px] text-muted-foreground font-mono">
            f(1000) = {sampleResult.toFixed(2)}
          </span>
        )}
      </div>
    </div>
  )
}

// ── Trigger Button ───────────────────────────────────────────────────────────

export function FormulaSettingsButton({
  onClick,
}: {
  onClick: () => void
}) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="sm" onClick={onClick} className="gap-1.5">
            <Settings className="h-4 w-4" />
            Formulas
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">Customize computation formulas</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
