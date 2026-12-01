import { useMemo, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

const PRESETS = [
  { id: 'personal', label: 'Personal Loan', amount: 500000, rate: 11.5, tenure: 3, unit: 'yr' },
  { id: 'car', label: 'Car Loan', amount: 900000, rate: 9.2, tenure: 5, unit: 'yr' },
  { id: 'home', label: 'Home Loan', amount: 4500000, rate: 8.5, tenure: 20, unit: 'yr' },
];

const formatINR = (num) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(num || 0));

export function EmiCalculator() {
  const [activePreset, setActivePreset] = useState('personal');
  const [amount, setAmount] = useState(500000);
  const [rate, setRate] = useState(9.5);
  const [tenure, setTenure] = useState(5);
  const [tenureUnit, setTenureUnit] = useState('yr');
  const [showSchedule, setShowSchedule] = useState(false);

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setAmount(preset.amount);
    setRate(preset.rate);
    setTenure(preset.tenure);
    setTenureUnit(preset.unit);
  };

  const handleUnitSwitch = (nextUnit) => {
    if (nextUnit === tenureUnit) return;
    if (nextUnit === 'mo') {
      setTenure(Math.min(360, Math.max(1, Math.round(tenure * 12))));
    } else {
      setTenure(Math.min(30, Math.max(1, Math.round(tenure / 12) || 1)));
    }
    setTenureUnit(nextUnit);
  };

  const maxTenure = tenureUnit === 'yr' ? 30 : 360;
  const totalMonths = tenureUnit === 'yr' ? Math.round(tenure * 12) : Math.round(tenure);

  const validationError = useMemo(() => {
    if (!amount || amount < 10000 || amount > 10000000) {
      return 'Loan amount must be between ₹10,000 and ₹1,00,00,000.';
    }
    if (rate < 0 || rate > 36) {
      return 'Interest rate must be between 0% and 36% p.a.';
    }
    if (!totalMonths || totalMonths < 1 || totalMonths > 360) {
      return 'Tenure must be between 1 month and 30 years.';
    }
    return '';
  }, [amount, rate, totalMonths]);

  const { emi, totalInterest, totalPayable, principalPct, schedule } = useMemo(() => {
    if (validationError) {
      return { emi: 0, totalInterest: 0, totalPayable: 0, principalPct: 100, schedule: [] };
    }
    const P = Number(amount);
    const n = totalMonths;
    const r = Number(rate) / 12 / 100;

    const monthlyEmi =
      r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

    const payable = monthlyEmi * n;
    const interest = Math.max(0, payable - P);
    const pPct = payable > 0 ? Math.round((P / payable) * 100) : 100;

    const rows = [];
    let balance = P;
    for (let m = 1; m <= n; m += 1) {
      const interestPart = balance * r;
      const principalPart = Math.min(balance, monthlyEmi - interestPart);
      balance = Math.max(0, balance - principalPart);
      rows.push({
        month: m,
        principal: principalPart,
        interest: interestPart,
        balance,
      });
    }

    return {
      emi: monthlyEmi,
      totalInterest: interest,
      totalPayable: payable,
      principalPct: pPct,
      schedule: rows,
    };
  }, [amount, rate, totalMonths, validationError]);

  const interestPct = Math.max(0, 100 - principalPct);

  return (
    <div className="calc-wrapper anim-fade-up">
      <div className="page-top">
        <div className="preset-row">
          <span className="presets-label">
            <Sparkles size={14} /> Quick Scenarios:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`preset-btn ${activePreset === p.id ? 'active' : ''}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="calc-grid">
        <section className="card">
          <h2 className="card-title">Configure Your Loan</h2>
          <p className="card-sub">
            Adjust sliders or type exact figures for instant EMI recalculation.
          </p>

          <div className="control-block">
            <div className="control-header">
              <label htmlFor="loan-amount" className="control-label">
                Loan Amount
              </label>
              <div className={`number-box ${amount < 10000 || amount > 10000000 ? 'has-error' : ''}`}>
                <span className="unit-prefix">₹</span>
                <input
                  id="loan-amount"
                  type="number"
                  min={10000}
                  max={10000000}
                  step={5000}
                  value={amount}
                  onChange={(e) => {
                    setActivePreset('');
                    setAmount(Number(e.target.value));
                  }}
                  className="number-input"
                />
              </div>
            </div>

            <input
              type="range"
              min={10000}
              max={10000000}
              step={10000}
              value={Math.min(10000000, Math.max(10000, amount || 10000))}
              onChange={(e) => {
                setActivePreset('');
                setAmount(Number(e.target.value));
              }}
              className="range-slider"
            />
            <div className="range-meta">
              <span>₹10K</span>
              <span>₹25L</span>
              <span>₹50L</span>
              <span>₹1 Cr</span>
            </div>
          </div>

          <div className="control-block">
            <div className="control-header">
              <label htmlFor="interest-rate" className="control-label">
                Interest Rate (p.a.)
              </label>
              <div className={`number-box ${rate < 0 || rate > 36 ? 'has-error' : ''}`}>
                <input
                  id="interest-rate"
                  type="number"
                  min={0}
                  max={36}
                  step={0.1}
                  value={rate}
                  onChange={(e) => {
                    setActivePreset('');
                    setRate(Number(e.target.value));
                  }}
                  className="number-input short"
                />
                <span className="unit-suffix">%</span>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={36}
              step={0.1}
              value={Math.min(36, Math.max(0, rate || 0))}
              onChange={(e) => {
                setActivePreset('');
                setRate(Number(e.target.value));
              }}
              className="range-slider"
            />
            <div className="range-meta">
              <span>0%</span>
              <span>12%</span>
              <span>24%</span>
              <span>36%</span>
            </div>
          </div>

          <div className="control-block">
            <div className="control-header">
              <label htmlFor="loan-tenure" className="control-label">
                Loan Tenure
              </label>

              <div className="input-right-controls">
                <div className={`number-box ${tenure < 1 || tenure > maxTenure ? 'has-error' : ''}`}>
                  <Calendar size={14} className="unit-prefix" />
                  <input
                    id="loan-tenure"
                    type="number"
                    min={1}
                    max={maxTenure}
                    value={tenure}
                    onChange={(e) => {
                      setActivePreset('');
                      setTenure(Number(e.target.value));
                    }}
                    className="number-input short"
                  />
                </div>

                <div className="tenure-toggle">
                  <button
                    type="button"
                    onClick={() => handleUnitSwitch('yr')}
                    className={`tenure-tab ${tenureUnit === 'yr' ? 'active' : ''}`}
                  >
                    Yr
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitSwitch('mo')}
                    className={`tenure-tab ${tenureUnit === 'mo' ? 'active' : ''}`}
                  >
                    Mo
                  </button>
                </div>
              </div>
            </div>

            <input
              type="range"
              min={1}
              max={maxTenure}
              step={1}
              value={Math.min(maxTenure, Math.max(1, tenure || 1))}
              onChange={(e) => {
                setActivePreset('');
                setTenure(Number(e.target.value));
              }}
              className="range-slider"
            />
            <div className="range-meta">
              {tenureUnit === 'yr' ? (
                <>
                  <span>1 Yr</span>
                  <span>15 Yrs</span>
                  <span>30 Yrs</span>
                </>
              ) : (
                <>
                  <span>1 Mo</span>
                  <span>180 Mos</span>
                  <span>360 Mos</span>
                </>
              )}
            </div>
          </div>

          {validationError && <div className="validation-banner">{validationError}</div>}
        </section>

        <section className="card">
          <h2 className="card-title">Repayment Summary</h2>
          <p className="card-sub">Monthly outflow and total interest vs. principal split.</p>

          <div className="emi-hero">
            <div className="emi-hero-label">Your Monthly EMI</div>
            <div className="emi-hero-value">{formatINR(emi)}</div>
            <div className="emi-hero-sub">
              For {totalMonths} {totalMonths === 1 ? 'month' : 'months'} @ {rate || 0}% p.a.
            </div>
          </div>

          <div className="breakdown-visual">
            <div
              className="donut-chart"
              style={{
                background: `conic-gradient(#38bdf8 0% ${principalPct}%, #a78bfa ${principalPct}% 100%)`,
              }}
            >
              <div className="donut-hole">
                <span className="donut-hole-pct">{principalPct}%</span>
                <span className="donut-hole-label">Principal</span>
              </div>
            </div>

            <div className="summary-rows">
              <div className="summary-item">
                <span className="summary-left">
                  <span className="dot dot-principal" />
                  Principal ({principalPct}%)
                </span>
                <span className="summary-value">{formatINR(amount)}</span>
              </div>

              <div className="summary-item">
                <span className="summary-left">
                  <span className="dot dot-interest" />
                  Total Interest ({interestPct}%)
                </span>
                <span className="summary-value">{formatINR(totalInterest)}</span>
              </div>
            </div>
          </div>

          <div className="total-payable-box">
            <span className="total-payable-label">Total Amount Payable</span>
            <span className="total-payable-value">{formatINR(totalPayable)}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowSchedule((prev) => !prev)}
            className="schedule-toggle"
          >
            <span>
              {showSchedule ? 'Hide' : 'View'} Monthly Amortization Schedule ({schedule.length} mos)
            </span>
            {showSchedule ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>

          {showSchedule && schedule.length > 0 && (
            <div className="schedule-table-wrap">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Principal</th>
                    <th>Interest</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((row) => (
                    <tr key={row.month}>
                      <td>#{row.month}</td>
                      <td>{formatINR(row.principal)}</td>
                      <td>{formatINR(row.interest)}</td>
                      <td>{formatINR(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default EmiCalculator;