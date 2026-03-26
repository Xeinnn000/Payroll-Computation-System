// ─── Formula Engine ─────────────────────────────────────────────────────────
// Centralised, configurable payroll formulas with a safe expression evaluator.
// Formulas are simple math strings evaluated against named variables.

import type { PayrollData } from "@/components/payroll/payroll-form"

// ── Types ────────────────────────────────────────────────────────────────────

export interface FormulaEntry {
  label: string
  expression: string
  variables: string[]
  group: "payroll" | "rates"
}

export type FormulaConfig = Record<string, FormulaEntry>

// ── Default Formula Definitions ──────────────────────────────────────────────

export const DEFAULT_FORMULAS: FormulaConfig = {
  // Payroll formulas
  philhealth: {
    label: "PhilHealth Contribution",
    expression: "monthlyRate * 2 * 0.05 / 2",
    variables: ["monthlyRate"],
    group: "payroll",
  },
  grossEarnings: {
    label: "Gross Earnings",
    expression: "salary + overtimePay + allowance + taxRefund",
    variables: ["salary", "overtimePay", "allowance", "taxRefund"],
    group: "payroll",
  },
  totalDeductions: {
    label: "Total Deductions",
    expression:
      "sssPremium + philhealth + pagibig + sssSalaryLoan + sssCalamityLoan + withholdingTax",
    variables: [
      "sssPremium",
      "philhealth",
      "pagibig",
      "sssSalaryLoan",
      "sssCalamityLoan",
      "withholdingTax",
    ],
    group: "payroll",
  },
  netAmount: {
    label: "Net Amount",
    expression: "grossEarnings - totalDeductions",
    variables: ["grossEarnings", "totalDeductions"],
    group: "payroll",
  },

  // Rate computation formulas
  dailyRate: {
    label: "Daily Rate",
    expression: "monthlyRate / 22",
    variables: ["monthlyRate"],
    group: "rates",
  },
  hourlyRate: {
    label: "Hourly Rate",
    expression: "dailyRate / 8",
    variables: ["dailyRate"],
    group: "rates",
  },
  perMinute: {
    label: "Per Minute Rate",
    expression: "hourlyRate / 60",
    variables: ["hourlyRate"],
    group: "rates",
  },
  otRegularDay: {
    label: "1.5x SNWD Regular Day (8hr)",
    expression: "perMinute * 1.5",
    variables: ["perMinute"],
    group: "rates",
  },
  otSMWD_RD: {
    label: "1.95x SMWD RD Excess",
    expression: "perMinute * 1.95",
    variables: ["perMinute"],
    group: "rates",
  },
  otSNWD_30: {
    label: "30% SNWD",
    expression: "perMinute * 0.3",
    variables: ["perMinute"],
    group: "rates",
  },
  otSNWD_Excess: {
    label: "1.69x Excess SNWD",
    expression: "perMinute * 1.3 * 1.3",
    variables: ["perMinute"],
    group: "rates",
  },
  otHourlyRate: {
    label: "O.T. Hourly Rate",
    expression: "hourlyRate * 1.25",
    variables: ["hourlyRate"],
    group: "rates",
  },
  otPerMinute: {
    label: "O.T. Rate Per Minute",
    expression: "otHourlyRate / 60",
    variables: ["otHourlyRate"],
    group: "rates",
  },
  otSatSun: {
    label: "O.T. Rate Sat/Sun",
    expression: "hourlyRate * 1.3",
    variables: ["hourlyRate"],
    group: "rates",
  },
  otSatSunPerMin: {
    label: "O.T. Rate Sat/Sun Per Min",
    expression: "otSatSun / 60",
    variables: ["otSatSun"],
    group: "rates",
  },
  otNationalHoliday: {
    label: "O.T. Rate National Holidays",
    expression: "hourlyRate * 2.6",
    variables: ["hourlyRate"],
    group: "rates",
  },
  otNationalHolidayPerMin: {
    label: "O.T. Rate Nat. Holidays Per Min",
    expression: "otNationalHoliday / 60",
    variables: ["otNationalHoliday"],
    group: "rates",
  },
}

// ── Safe Expression Evaluator ────────────────────────────────────────────────

/**
 * Safely evaluates a math expression with provided variables.
 * Uses `new Function` scoped to only the declared variable names.
 * Returns NaN if evaluation fails.
 */
export function evaluateFormula(
  expression: string,
  variables: Record<string, number>
): number {
  try {
    const varNames = Object.keys(variables)
    const varValues = Object.values(variables)
    // Build: (monthlyRate, salary, ...) => monthlyRate * 2 * 0.05 / 2
    const fn = new Function(...varNames, `"use strict"; return (${expression});`)
    const result = fn(...varValues)
    return typeof result === "number" ? result : NaN
  } catch {
    return NaN
  }
}

/**
 * Validates a formula expression against given variable names.
 * Returns null if valid, or an error string if invalid.
 */
export function validateFormula(
  expression: string,
  availableVars: string[]
): string | null {
  if (!expression.trim()) return "Expression is empty"
  try {
    const vars: Record<string, number> = {}
    availableVars.forEach((v) => (vars[v] = 1))
    const result = evaluateFormula(expression, vars)
    if (isNaN(result)) return "Expression returns invalid result"
    return null
  } catch {
    return "Invalid expression syntax"
  }
}

// ── Payroll Computation Helper ───────────────────────────────────────────────

export interface ComputedPayroll {
  philhealth: number
  grossEarnings: number
  totalDeductions: number
  netAmount: number
}

/**
 * Computes payroll derived values using configurable formulas.
 */
export function computePayroll(
  data: PayrollData,
  formulas: FormulaConfig
): ComputedPayroll {
  const philhealth = evaluateFormula(
    formulas.philhealth?.expression ?? DEFAULT_FORMULAS.philhealth.expression,
    { monthlyRate: data.monthlyRate }
  )

  const grossEarnings = evaluateFormula(
    formulas.grossEarnings?.expression ??
      DEFAULT_FORMULAS.grossEarnings.expression,
    {
      salary: data.salary,
      overtimePay: data.overtimePay,
      allowance: data.allowance,
      taxRefund: data.taxRefund,
    }
  )

  const totalDeductions = evaluateFormula(
    formulas.totalDeductions?.expression ??
      DEFAULT_FORMULAS.totalDeductions.expression,
    {
      sssPremium: data.sssPremium,
      philhealth,
      pagibig: data.pagibig,
      sssSalaryLoan: data.sssSalaryLoan,
      sssCalamityLoan: data.sssCalamityLoan,
      withholdingTax: data.withholdingTax,
    }
  )

  const netAmount = evaluateFormula(
    formulas.netAmount?.expression ?? DEFAULT_FORMULAS.netAmount.expression,
    { grossEarnings, totalDeductions }
  )

  return { philhealth, grossEarnings, totalDeductions, netAmount }
}

// ── Rate Computation Helper ──────────────────────────────────────────────────

export interface ComputedRates {
  monthlyRate: number
  dailyRate: number
  hourlyRate: number
  perMinute: number
  otRegularDay: number
  otSMWD_RD: number
  otSNWD_30: number
  otSNWD_Excess: number
  otHourlyRate: number
  otPerMinute: number
  otSatSun: number
  otSatSunPerMin: number
  otNationalHoliday: number
  otNationalHolidayPerMin: number
}

/**
 * Computes all rate breakdowns using configurable formulas.
 */
export function computeRates(
  monthlyRate: number,
  formulas: FormulaConfig
): ComputedRates {
  const expr = (key: string) =>
    formulas[key]?.expression ?? DEFAULT_FORMULAS[key]?.expression ?? "0"

  const dailyRate = evaluateFormula(expr("dailyRate"), { monthlyRate })
  const hourlyRate = evaluateFormula(expr("hourlyRate"), { dailyRate })
  const perMinute = evaluateFormula(expr("perMinute"), { hourlyRate })

  const otRegularDay = evaluateFormula(expr("otRegularDay"), { perMinute })
  const otSMWD_RD = evaluateFormula(expr("otSMWD_RD"), { perMinute })
  const otSNWD_30 = evaluateFormula(expr("otSNWD_30"), { perMinute })
  const otSNWD_Excess = evaluateFormula(expr("otSNWD_Excess"), { perMinute })
  const otHourlyRate = evaluateFormula(expr("otHourlyRate"), { hourlyRate })
  const otPerMinute = evaluateFormula(expr("otPerMinute"), { otHourlyRate })
  const otSatSun = evaluateFormula(expr("otSatSun"), { hourlyRate })
  const otSatSunPerMin = evaluateFormula(expr("otSatSunPerMin"), { otSatSun })
  const otNationalHoliday = evaluateFormula(expr("otNationalHoliday"), {
    hourlyRate,
  })
  const otNationalHolidayPerMin = evaluateFormula(
    expr("otNationalHolidayPerMin"),
    { otNationalHoliday }
  )

  return {
    monthlyRate,
    dailyRate,
    hourlyRate,
    perMinute,
    otRegularDay,
    otSMWD_RD,
    otSNWD_30,
    otSNWD_Excess,
    otHourlyRate,
    otPerMinute,
    otSatSun,
    otSatSunPerMin,
    otNationalHoliday,
    otNationalHolidayPerMin,
  }
}
