"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useFormulas } from "@/lib/formula-context"
import { computeRates } from "@/lib/formulas"

interface RateComputationProps {
  monthlyRate: number
}

export function RateComputation({ monthlyRate }: RateComputationProps) {
  const { formulas } = useFormulas()
  const rates = computeRates(monthlyRate, formulas)

  const baseRates = [
    { label: "Monthly Rate", value: rates.monthlyRate },
    {
      label: `Daily Rate (${formulas.dailyRate?.expression ?? "monthlyRate / 22"})`,
      value: rates.dailyRate,
    },
    {
      label: `Hourly Rate (${formulas.hourlyRate?.expression ?? "dailyRate / 8"})`,
      value: rates.hourlyRate,
    },
    {
      label: `Per Minute (${formulas.perMinute?.expression ?? "hourlyRate / 60"})`,
      value: rates.perMinute,
    },
  ]

  const otRates = [
    {
      label: formulas.otRegularDay?.label ?? "1.5x SNWD Regular Day (8hr)",
      formula: formulas.otRegularDay?.expression ?? "perMinute * 1.5",
      value: rates.otRegularDay,
    },
    {
      label: formulas.otSMWD_RD?.label ?? "1.95x SMWD RD Excess",
      formula: formulas.otSMWD_RD?.expression ?? "perMinute * 1.95",
      value: rates.otSMWD_RD,
    },
    {
      label: formulas.otSNWD_30?.label ?? "30% SNWD",
      formula: formulas.otSNWD_30?.expression ?? "perMinute * 0.3",
      value: rates.otSNWD_30,
    },
    {
      label: formulas.otSNWD_Excess?.label ?? "1.69x Excess SNWD",
      formula: formulas.otSNWD_Excess?.expression ?? "perMinute * 1.3 * 1.3",
      value: rates.otSNWD_Excess,
    },
    {
      label: formulas.otHourlyRate?.label ?? "O.T. Hourly Rate",
      formula: formulas.otHourlyRate?.expression ?? "hourlyRate * 1.25",
      value: rates.otHourlyRate,
    },
    {
      label: formulas.otPerMinute?.label ?? "O.T. Rate Per Minute",
      formula: formulas.otPerMinute?.expression ?? "otHourlyRate / 60",
      value: rates.otPerMinute,
    },
    {
      label: formulas.otSatSun?.label ?? "O.T. Rate Sat/Sun",
      formula: formulas.otSatSun?.expression ?? "hourlyRate * 1.3",
      value: rates.otSatSun,
    },
    {
      label: formulas.otSatSunPerMin?.label ?? "O.T. Rate Sat/Sun Per Min",
      formula: formulas.otSatSunPerMin?.expression ?? "otSatSun / 60",
      value: rates.otSatSunPerMin,
    },
    {
      label: formulas.otNationalHoliday?.label ?? "O.T. Rate National Holidays",
      formula: formulas.otNationalHoliday?.expression ?? "hourlyRate * 2.6",
      value: rates.otNationalHoliday,
    },
    {
      label:
        formulas.otNationalHolidayPerMin?.label ??
        "O.T. Rate Nat. Holidays Per Min",
      formula:
        formulas.otNationalHolidayPerMin?.expression ??
        "otNationalHoliday / 60",
      value: rates.otNationalHolidayPerMin,
    },
  ]

  const fmt = (n: number) =>
    n.toLocaleString("en-PH", {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    })

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-2">
          Base Rate Breakdown
        </h3>
        <Table>
          <TableHeader>
            <TableRow className="bg-primary/5">
              <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide">
                Description
              </TableHead>
              <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
                Amount
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {baseRates.map((r) => (
              <TableRow key={r.label}>
                <TableCell className="text-sm text-foreground font-medium">
                  {r.label}
                </TableCell>
                <TableCell className="text-sm text-foreground text-right font-mono">
                  {fmt(r.value)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-foreground mb-2">
          Overtime & Holiday Rates
        </h3>
        <Table>
          <TableHeader>
            <TableRow className="bg-primary/5">
              <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide">
                Rate Type
              </TableHead>
              <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide">
                Formula
              </TableHead>
              <TableHead className="text-xs font-semibold text-primary uppercase tracking-wide text-right">
                Amount
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {otRates.map((r) => (
              <TableRow key={r.label}>
                <TableCell className="text-sm text-foreground font-medium">
                  {r.label}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground font-mono">
                  {r.formula}
                </TableCell>
                <TableCell className="text-sm text-foreground text-right font-mono">
                  {fmt(r.value)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
