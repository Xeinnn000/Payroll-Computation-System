"use client"

import { useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { useFormulas } from "@/lib/formula-context"
import { computePayroll } from "@/lib/formulas"

export interface PayrollData {
  name: string
  monthlyRate: number
  salary: number
  overtimePay: number
  allowance: number
  taxRefund: number
  sssPremium: number
  philhealth: number
  pagibig: number
  sssSalaryLoan: number
  sssCalamityLoan: number
  withholdingTax: number
}

interface PayrollFormProps {
  data: PayrollData
  onChange: (data: PayrollData) => void
}

export function PayrollForm({ data, onChange }: PayrollFormProps) {
  const { formulas } = useFormulas()

  const handleChange = (field: keyof PayrollData, value: string) => {
    const numVal = field === "name" ? value : parseFloat(value) || 0
    onChange({ ...data, [field]: numVal })
  }

  const computed = useMemo(
    () => computePayroll(data, formulas),
    [data, formulas]
  )

  const philhealthExpr = formulas.philhealth?.expression ?? "monthlyRate * 2 * 0.05 / 2"

  const fmt = (n: number) =>
    n.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  return (
    <div className="flex flex-col gap-6">
      {/* Employee Info */}
      <div>
        <h3 className="text-sm font-semibold text-primary mb-3 uppercase tracking-wide">
          Employee Information
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="emp-name" className="text-xs text-muted-foreground">
              Employee Name
            </Label>
            <Input
              id="emp-name"
              value={data.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="Enter employee name"
              className="h-9"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="monthly-rate"
              className="text-xs text-muted-foreground"
            >
              Monthly Rate
            </Label>
            <Input
              id="monthly-rate"
              type="number"
              value={data.monthlyRate || ""}
              onChange={(e) => handleChange("monthlyRate", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Earnings */}
      <div>
        <h3 className="text-sm font-semibold text-success mb-3 uppercase tracking-wide flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-success" />
          Earnings
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="salary" className="text-xs text-muted-foreground">
              Salary
            </Label>
            <Input
              id="salary"
              type="number"
              value={data.salary || ""}
              onChange={(e) => handleChange("salary", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ot-pay" className="text-xs text-muted-foreground">
              Overtime Pay
            </Label>
            <Input
              id="ot-pay"
              type="number"
              value={data.overtimePay || ""}
              onChange={(e) => handleChange("overtimePay", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="allowance"
              className="text-xs text-muted-foreground"
            >
              Allowance
            </Label>
            <Input
              id="allowance"
              type="number"
              value={data.allowance || ""}
              onChange={(e) => handleChange("allowance", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="tax-refund"
              className="text-xs text-muted-foreground"
            >
              Tax Refund
            </Label>
            <Input
              id="tax-refund"
              type="number"
              value={data.taxRefund || ""}
              onChange={(e) => handleChange("taxRefund", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-md bg-success/10 px-4 py-2.5">
          <span className="text-sm font-semibold text-foreground">
            Gross Earnings
          </span>
          <span className="text-base font-bold font-mono text-success">
            {fmt(computed.grossEarnings)}
          </span>
        </div>
      </div>

      <Separator />

      {/* Deductions */}
      <div>
        <h3 className="text-sm font-semibold text-destructive mb-3 uppercase tracking-wide flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-destructive" />
          Deductions
        </h3>

        {/* Government Contributions */}
        <p className="text-xs text-muted-foreground mb-2 font-medium">
          Government Contributions
        </p>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="sss-premium"
              className="text-xs text-muted-foreground"
            >
              SSS Premium
            </Label>
            <Input
              id="sss-premium"
              type="number"
              value={data.sssPremium || ""}
              onChange={(e) => handleChange("sssPremium", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">
              PhilHealth Contribution
            </Label>
            <div className="flex h-9 items-center rounded-md border bg-muted/50 px-3">
              <span className="text-sm font-mono text-foreground">
                {fmt(computed.philhealth)}
              </span>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">
              Auto: {philhealthExpr}
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pagibig" className="text-xs text-muted-foreground">
              Pag-IBIG Contribution
            </Label>
            <Input
              id="pagibig"
              type="number"
              value={data.pagibig || ""}
              onChange={(e) => handleChange("pagibig", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
        </div>

        {/* Loans */}
        <p className="text-xs text-muted-foreground mb-2 font-medium">Loans</p>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="sss-salary-loan"
              className="text-xs text-muted-foreground"
            >
              SSS Salary Loan
            </Label>
            <Input
              id="sss-salary-loan"
              type="number"
              value={data.sssSalaryLoan || ""}
              onChange={(e) => handleChange("sssSalaryLoan", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="sss-calamity-loan"
              className="text-xs text-muted-foreground"
            >
              SSS Calamity Loan
            </Label>
            <Input
              id="sss-calamity-loan"
              type="number"
              value={data.sssCalamityLoan || ""}
              onChange={(e) => handleChange("sssCalamityLoan", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
        </div>

        {/* Tax */}
        <p className="text-xs text-muted-foreground mb-2 font-medium">Tax</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="w-tax" className="text-xs text-muted-foreground">
              Withholding Tax (Manual Input)
            </Label>
            <Input
              id="w-tax"
              type="number"
              value={data.withholdingTax || ""}
              onChange={(e) => handleChange("withholdingTax", e.target.value)}
              placeholder="0.00"
              className="h-9 font-mono"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-md bg-destructive/10 px-4 py-2.5">
          <span className="text-sm font-semibold text-foreground">
            Total Deductions
          </span>
          <span className="text-base font-bold font-mono text-destructive">
            {fmt(computed.totalDeductions)}
          </span>
        </div>
      </div>

      <Separator />

      {/* Net Amount */}
      <div className="flex items-center justify-between rounded-lg bg-primary px-5 py-4">
        <span className="text-sm font-bold text-primary-foreground uppercase tracking-wide">
          Net Amount
        </span>
        <span className="text-xl font-bold font-mono text-primary-foreground">
          {fmt(computed.netAmount)}
        </span>
      </div>
    </div>
  )
}
