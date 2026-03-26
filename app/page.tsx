"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PayrollModal } from "@/components/payroll/payroll-modal"
import { PayrollSummary } from "@/components/payroll/payroll-summary"
import {
  FormulaSettings,
  FormulaSettingsButton,
} from "@/components/payroll/formula-settings"
import type { PayrollData } from "@/components/payroll/payroll-form"
import { useFormulas } from "@/lib/formula-context"
import { computePayroll } from "@/lib/formulas"
import {
  UserPlus,
  FileSpreadsheet,
  Users,
  TrendingUp,
  TrendingDown,
  Pencil,
  Trash2,
} from "lucide-react"

export default function PayrollPage() {
  const [entries, setEntries] = useState<PayrollData[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [formulaSettingsOpen, setFormulaSettingsOpen] = useState(false)
  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [payrollPeriod] = useState(() => {
    const now = new Date()
    const day = now.getDate()
    const month = now.toLocaleString("en-US", { month: "long" }).toUpperCase()
    const year = now.getFullYear()
    if (day <= 15) {
      return `${month} 1-15, ${year}`
    }
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    return `${month} 16-${lastDay}, ${year}`
  })

  const { formulas } = useFormulas()

  const handleAdd = useCallback(
    (data: PayrollData) => {
      if (editIndex !== null) {
        setEntries((prev) => {
          const next = [...prev]
          next[editIndex] = data
          return next
        })
        setEditIndex(null)
      } else {
        setEntries((prev) => [...prev, data])
      }
    },
    [editIndex]
  )

  const handleEdit = useCallback((index: number) => {
    setEditIndex(index)
    setModalOpen(true)
  }, [])

  const handleDelete = useCallback((index: number) => {
    setEntries((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleNavigate = useCallback(
    (direction: "prev" | "next") => {
      if (editIndex === null) return
      const newIndex =
        direction === "prev" ? editIndex - 1 : editIndex + 1
      if (newIndex >= 0 && newIndex < entries.length) {
        setEditIndex(newIndex)
      }
    },
    [editIndex, entries.length]
  )

  const fmt = (n: number) =>
    n.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const totalGross = entries.reduce(
    (sum, e) => sum + computePayroll(e, formulas).grossEarnings,
    0
  )
  const totalDeductions = entries.reduce(
    (sum, e) => sum + computePayroll(e, formulas).totalDeductions,
    0
  )
  const totalNet = totalGross - totalDeductions

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                  <FileSpreadsheet className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">
                    Payroll Computation System
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    PAYROLL for {payrollPeriod}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <FormulaSettingsButton
                onClick={() => setFormulaSettingsOpen(true)}
              />
              <Button
                onClick={() => {
                  setEditIndex(null)
                  setModalOpen(true)
                }}
                className="gap-1.5"
              >
                <UserPlus className="h-4 w-4" />
                Add Employee
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Total Employees
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-foreground font-mono">
                {entries.length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-success" />
                Total Gross Earnings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-success font-mono">
                {fmt(totalGross)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <TrendingDown className="h-3.5 w-3.5 text-destructive" />
                Total Deductions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-destructive font-mono">
                {fmt(totalDeductions)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-primary uppercase tracking-wide flex items-center gap-1.5">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Total Net Amount
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-primary font-mono">
                {fmt(totalNet)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Employee List Cards */}
        {entries.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
              Employees
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((e, i) => {
                const computed = computePayroll(e, formulas)

                return (
                  <Card key={i} className="relative group">
                    <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleEdit(i)}
                      >
                        <Pencil className="h-3 w-3" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(i)}
                      >
                        <Trash2 className="h-3 w-3" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold text-foreground">
                        {e.name || `Employee ${i + 1}`}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        Monthly Rate: {fmt(e.monthlyRate)}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            Gross
                          </p>
                          <p className="text-xs font-bold font-mono text-success">
                            {fmt(computed.grossEarnings)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            Deductions
                          </p>
                          <p className="text-xs font-bold font-mono text-destructive">
                            {fmt(computed.totalDeductions)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                            Net
                          </p>
                          <p className="text-xs font-bold font-mono text-primary">
                            {fmt(computed.netAmount)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )}

        {/* Payroll Summary Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-foreground uppercase tracking-wide flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-primary" />
              Payroll Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PayrollSummary entries={entries} />
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <PayrollModal
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open)
          if (!open) setEditIndex(null)
        }}
        onSave={handleAdd}
        initialData={editIndex !== null ? entries[editIndex] : undefined}
        mode={editIndex !== null ? "edit" : "add"}
        employeeIndex={editIndex ?? undefined}
        totalEmployees={entries.length}
        onNavigate={handleNavigate}
      />

      <FormulaSettings
        open={formulaSettingsOpen}
        onOpenChange={setFormulaSettingsOpen}
      />
    </main>
  )
}
