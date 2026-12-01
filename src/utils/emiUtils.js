export const LIMITS = {
  amount: { min: 10000, max: 10000000, step: 5000 },   // ₹10,000 to ₹1 Cr
  rate: { min: 0, max: 36, step: 0.1 },              // 0% to 36% p.a.
  tenureMonths: { min: 1, max: 360, step: 1 },       // 1 to 360 months
  tenureYears: { min: 1, max: 30, step: 1 },         // 1 to 30 years
};

export function validateInputs({ amount, rate, tenure, tenureUnit }) {
  const errors = {};

  if (amount === '' || amount === null || Number.isNaN(Number(amount))) {
    errors.amount = 'Please enter a valid loan amount.';
  } else if (Number(amount) < LIMITS.amount.min) {
    errors.amount = `Minimum loan amount is ₹${LIMITS.amount.min.toLocaleString('en-IN')}.`;
  } else if (Number(amount) > LIMITS.amount.max) {
    errors.amount = `Maximum loan amount is ₹${LIMITS.amount.max.toLocaleString('en-IN')}.`;
  }

  if (rate === '' || rate === null || Number.isNaN(Number(rate))) {
    errors.rate = 'Please enter an annual interest rate.';
  } else if (Number(rate) < LIMITS.rate.min) {
    errors.rate = 'Interest rate cannot be negative.';
  } else if (Number(rate) > LIMITS.rate.max) {
    errors.rate = `Interest rate cannot exceed ${LIMITS.rate.max}% p.a.`;
  }

  const maxT = tenureUnit === 'years' ? LIMITS.tenureYears.max : LIMITS.tenureMonths.max;
  const minT = tenureUnit === 'years' ? LIMITS.tenureYears.min : LIMITS.tenureMonths.min;

  if (tenure === '' || tenure === null || Number.isNaN(Number(tenure))) {
    errors.tenure = 'Please enter a valid loan tenure.';
  } else if (!Number.isInteger(Number(tenure)) && tenureUnit === 'months') {
    errors.tenure = 'Tenure in months must be a whole number.';
  } else if (Number(tenure) < minT) {
    errors.tenure = `Minimum tenure is ${minT} ${tenureUnit === 'years' ? 'year' : 'month'}.`;
  } else if (Number(tenure) > maxT) {
    errors.tenure = `Maximum tenure is ${maxT} ${tenureUnit}.`;
  }

  return errors;
}

export function calculateEMI(amount, annualRate, tenure, tenureUnit = 'years') {
  const P = Number(amount);
  const n = tenureUnit === 'years' ? Math.round(Number(tenure) * 12) : Math.round(Number(tenure));
  const r = Number(annualRate) / 12 / 100;

  if (P <= 0 || n <= 0) {
    return { monthlyEmi: 0, totalInterest: 0, totalPayment: 0, months: 0, principalRatio: 100 };
  }

  let monthlyEmi = 0;
  if (r === 0) {
    monthlyEmi = P / n;
  } else {
    const factor = Math.pow(1 + r, n);
    monthlyEmi = (P * r * factor) / (factor - 1);
  }

  const totalPayment = monthlyEmi * n;
  const totalInterest = Math.max(0, totalPayment - P);
  const principalRatio = totalPayment > 0 ? (P / totalPayment) * 100 : 100;

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    months: n,
    principalRatio,
  };
}

export function formatINR(value) {
  if (!Number.isFinite(value)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}