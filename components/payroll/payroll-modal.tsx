"use client"

import { useState, useCallback } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { PayrollForm, type PayrollData } from "./payroll-form"
import { RateComputation } from "./rate-computation"
import { useFormulas } from "@/lib/formula-context"
import { computePayroll } from "@/lib/formulas"
import {
  Calculator,
  FileText,
  UserPlus,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

const defaultPayrollData: PayrollData = {
  name: "",
  monthlyRate: 0,
  salary: 0,
  overtimePay: 0,
  allowance: 0,
  taxRefund: 0,
  sssPremium: 0,
  philhealth: 0,
  pagibig: 0,
  sssSalaryLoan: 0,
  sssCalamityLoan: 0,
  withholdingTax: 0,
}

interface PayrollModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: PayrollData) => void
  initialData?: PayrollData
  mode?: "add" | "edit"
  employeeIndex?: number
  totalEmployees?: number
  onNavigate?: (direction: "prev" | "next") => void
}

export function PayrollModal({
  open,
  onOpenChange,
  onSave,
  initialData,
  mode = "add",
  employeeIndex,
  totalEmployees,
  onNavigate,
}: PayrollModalProps) {
  const [data, setData] = useState<PayrollData>(
    initialData ?? { ...defaultPayrollData }
  )
  const [activeTab, setActiveTab] = useState("payroll")
  const { formulas } = useFormulas()

  const handleChange = useCallback((newData: PayrollData) => {
    setData(newData)
  }, [])

  const handleSave = useCallback(() => {
    onSave(data)
    if (mode === "add") {
      setData({ ...defaultPayrollData })
    }
    onOpenChange(false)
  }, [data, onSave, mode, onOpenChange])

  const handleReset = useCallback(() => {
    setData(initialData ?? { ...defaultPayrollData })
  }, [initialData])

  // Sync initialData when it changes (for edit mode navigation)
  const [prevInitial, setPrevInitial] = useState(initialData)
  if (initialData !== prevInitial) {
    setPrevInitial(initialData)
    if (initialData) setData(initialData)
  }

  const fmt = (n: number) =>
    n.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const computed = computePayroll(data, formulas)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-lg font-bold text-foreground">
                {mode === "edit"
                  ? `Edit Payroll - ${data.name || "Employee"}`
                  : "Add Employee Payroll"}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-1">
                {mode === "edit" && employeeIndex !== undefined
                  ? `Employee ${employeeIndex + 1} of ${totalEmployees}`
                  : "Enter employee details and compute payroll with government contributions"}
              </DialogDescription>
            </div>
            {mode === "edit" && onNavigate && totalEmployees && totalEmployees > 1 && (
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => onNavigate("prev")}
                  disabled={employeeIndex === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="sr-only">Previous employee</span>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => onNavigate("next")}
                  disabled={employeeIndex === (totalEmployees ?? 0) - 1}
                >
                  <ChevronRight className="h-4 w-4" />
                  <span className="sr-only">Next employee</span>
                </Button>
              </div>
            )}
          </div>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex-1 flex flex-col mt-4"
        >
          <div className="px-6">
            <TabsList className="w-full">
              <TabsTrigger value="payroll" className="flex-1 gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                Payroll
              </TabsTrigger>
              <TabsTrigger value="rates" className="flex-1 gap-1.5">
                <Calculator className="h-3.5 w-3.5" />
                Rate Computation
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="flex-1 max-h-[calc(90vh-220px)]">
            <div className="px-6 py-4">
              <TabsContent value="payroll" className="mt-0">
                <PayrollForm data={data} onChange={handleChange} />
              </TabsContent>

              <TabsContent value="rates" className="mt-0">
                {data.monthlyRate > 0 ? (
                  <RateComputation monthlyRate={data.monthlyRate} />
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <Calculator className="h-12 w-12 mb-3 opacity-40" />
                    <p className="text-sm font-medium">
                      Enter a monthly rate first
                    </p>
                    <p className="text-xs mt-1">
                      Switch to the Payroll tab and enter the monthly rate to
                      see computed rates
                    </p>
                  </div>
                )}
              </TabsContent>
            </div>
          </ScrollArea>
        </Tabs>

        {/* Quick Summary Bar */}
        <div className="border-t bg-muted/30 px-6 py-3">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                Gross Earnings
              </p>
              <p className="text-sm font-bold font-mono text-success">
                {fmt(computed.grossEarnings)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                Total Deductions
              </p>
              <p className="text-sm font-bold font-mono text-destructive">
                {fmt(computed.totalDeductions)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                Net Amount
              </p>
              <p className="text-sm font-bold font-mono text-primary">
                {fmt(computed.netAmount)}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="px-6 pb-6 pt-3 gap-2">
          <Button variant="outline" size="sm" onClick={handleReset}>
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
            Reset
          </Button>
          <Button onClick={handleSave} size="sm">
            <UserPlus className="h-3.5 w-3.5 mr-1.5" />
            {mode === "edit" ? "Update Employee" : "Add to Payroll"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
