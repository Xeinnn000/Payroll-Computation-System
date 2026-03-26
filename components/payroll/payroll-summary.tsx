"use client"

import { useMemo } from "react"
import type { PayrollData } from "./payroll-form"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useFormulas } from "@/lib/formula-context"
import { computePayroll } from "@/lib/formulas"

interface PayrollSummaryProps {
  entries: PayrollData[]
}

export function PayrollSummary({ entries }: PayrollSummaryProps) {
  const { formulas } = useFormulas()

  const fmt = (n: number) =>
    n.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const totals = useMemo(() => {
    return entries.reduce(
      (acc, e) => {
        const computed = computePayroll(e, formulas)

        return {
          salary: acc.salary + e.salary,
          overtimePay: acc.overtimePay + e.overtimePay,
          allowance: acc.allowance + e.allowance,
          taxRefund: acc.taxRefund + e.taxRefund,
          gross: acc.gross + computed.grossEarnings,
          sssPremium: acc.sssPremium + e.sssPremium,
          philhealth: acc.philhealth + computed.philhealth,
          pagibig: acc.pagibig + e.pagibig,
          sssSalaryLoan: acc.sssSalaryLoan + e.sssSalaryLoan,
          sssCalamityLoan: acc.sssCalamityLoan + e.sssCalamityLoan,
          withholdingTax: acc.withholdingTax + e.withholdingTax,
          deductions: acc.deductions + computed.totalDeductions,
          net: acc.net + computed.netAmount,
        }
      },
      {
        salary: 0,
        overtimePay: 0,
        allowance: 0,
        taxRefund: 0,
        gross: 0,
        sssPremium: 0,
        philhealth: 0,
        pagibig: 0,
        sssSalaryLoan: 0,
        sssCalamityLoan: 0,
        withholdingTax: 0,
        deductions: 0,
        net: 0,
      }
    )
  }, [entries, formulas])

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mb-3 opacity-40"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
        <p className="text-sm font-medium">No payroll entries yet</p>
        <p className="text-xs mt-1">
          Add employees to see the payroll summary
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Table>
        <TableHeader>
          <TableRow className="bg-primary/5">
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide">
              No.
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide">
              Name
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              Salary
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              OT Pay
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              Allowance
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              Tax Refund
            </TableHead>
            <TableHead className="text-xs font-semibold text-success uppercase tracking-wide text-right">
              Gross
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              SSS
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              PhilHealth
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              Pag-IBIG
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              SSS Loan
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              Calamity
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              W/Tax
            </TableHead>
            <TableHead className="text-xs font-semibold text-destructive uppercase tracking-wide text-right">
              Deductions
            </TableHead>
            <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
              Net Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((e, i) => {
            const computed = computePayroll(e, formulas)

            return (
              <TableRow key={i}>
                <TableCell className="text-sm text-foreground">{i + 1}</TableCell>
                <TableCell className="text-sm font-medium text-foreground">
                  {e.name || "---"}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.salary)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.overtimePay)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.allowance)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.taxRefund)}
                </TableCell>
                <TableCell className="text-sm font-mono font-semibold text-success text-right">
                  {fmt(computed.grossEarnings)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.sssPremium)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(computed.philhealth)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.pagibig)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.sssSalaryLoan)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.sssCalamityLoan)}
                </TableCell>
                <TableCell className="text-sm font-mono text-foreground text-right">
                  {fmt(e.withholdingTax)}
                </TableCell>
                <TableCell className="text-sm font-mono font-semibold text-destructive text-right">
                  {fmt(computed.totalDeductions)}
                </TableCell>
                <TableCell className="text-sm font-mono font-bold text-primary text-right">
                  {fmt(computed.netAmount)}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
        <TableFooter>
          <TableRow className="bg-primary/5 font-bold">
            <TableCell colSpan={2} className="text-sm font-bold text-foreground">
              TOTALS
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.salary)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.overtimePay)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.allowance)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.taxRefund)}
            </TableCell>
            <TableCell className="text-sm font-mono font-bold text-success text-right">
              {fmt(totals.gross)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.sssPremium)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.philhealth)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.pagibig)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.sssSalaryLoan)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.sssCalamityLoan)}
            </TableCell>
            <TableCell className="text-sm font-mono text-foreground text-right">
              {fmt(totals.withholdingTax)}
            </TableCell>
            <TableCell className="text-sm font-mono font-bold text-destructive text-right">
              {fmt(totals.deductions)}
            </TableCell>
            <TableCell className="text-sm font-mono font-bold text-primary text-right">
              {fmt(totals.net)}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
