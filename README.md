# Business Model Simulator - Transpersonal Psychology School

Simple web app to simulate the financial model of an online transpersonal psychology school with East/West Europe split logic.

## Quick start

1. Open index.html in your browser.
2. Fill in the inputs.
3. Click Calculate simulation.

No dependencies and no build step are required.

## Supported inputs

- Revenue by Region (East/West):
  - number of students per region
  - cost per student per module
  - 4 modules per year
- Annual Budget (how to spend the money):
  - % Staff Salaries
  - % Office & Operations
  - % Teaching
  - % Extra Work Hours
  - % Growth Fund
- Team Structure:
  - Regular staff by region
  - Team leads by region
  - How salaries are distributed (based on income or living costs)
- Teaching Program:
  - Online vs. In-person split
  - Teacher pay vs. Operations costs (for both online and in-person)
- Extra Work Hours:
  - Hourly rate
  - Budget for website, marketing, admin work

## Calculation flow

1. Calculate total annual revenue (East + West + combined).
2. Divide the money:
   - Staff salaries (split between East/West)
   - Office & operations (shared)
   - Teaching budget (shared)
   - Extra work hours (shared)
   - Growth fund
3. Split teaching budget:
   - online: how much to teachers, how much to operations
   - in-person: how much to teachers, how much to operations
4. Distribute salaries by region and job level
4. Build teaching business totals:
  - teaching total
  - East/West lesson pools
  - online lessons shared total
  - seminars split East/West
5. Split fixed salaries by:
   - East/West area
   - normal/headmaster role
   - per-employee value
6. Convert values to:
   - annual
   - per module (4 months)
   - monthly

## 100% rules and UI helpers

The following groups must always total exactly 100%:

- Revenue split (East + West, when percentage mode is active)
- Global allocation
- Lesson split (teacher + organization)
- Salary area split (East + West)
- Salary role split (normal + headmaster)

The UI includes live total badges and an Auto-balance to 100% button for each group.

## Output

- Main KPI cards (total/east/west revenue, available extra-hours capacity)
- Full annual/module/monthly table
- Fixed salary breakdown by area and role
- Extra-hours breakdown as one combined school operations bucket

## Main files

- index.html: UI structure
- styles.css: responsive layout and visual style
- calc.js: calculation engine and validations
- app.js: form state, 100% helpers, and rendering