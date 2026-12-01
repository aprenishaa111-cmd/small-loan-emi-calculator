# Small Loan EMI Calculator

An interactive loan EMI calculator web component built with React.

## Features
- **Inputs:** Loan amount, annual interest rate, and loan tenure (years or months).
- **Input Validation:** Validates loan amount, interest rate, and tenure ranges with clear error messages.
- **Outputs:** Displays monthly EMI, total interest payable, total payable amount, principal vs. interest breakdown, and a monthly amortization schedule.

## How It Works
$$\text{EMI} = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$

- $P$ = Principal loan amount
- $r$ = Monthly interest rate ($\text{annual interest rate} / 12 / 100$)
- $n$ = Tenure in months

## Run Locally
```bash
npm install
npm run dev