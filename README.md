# Business Model Simulator - Transpersonal Psychology School

Simple web app to simulate the financial model of an online transpersonal psychology school with East/West Europe split logic.

## Quick start

1. Open index.html in your browser.
2. Fill in the inputs.
3. Click Calculate simulation.

No dependencies and no build step are required.

## Supported inputs

- East/West split mode:
  - by students and price per area
  - by percentage of total revenue
- Revenue parameters:
  - number of students
  - cost per module per student
  - 4 modules per year
- Global percentages on annual revenue:
  - fixed employee salaries
  - fixed operating costs
  - lessons (with teacher/organization split)
  - extra employee hours
  - growth reinvestment
- Teaching business split:
  - online lessons (shared total)
  - seminars (split East/West)
- Employees:
  - roles: normal and headmaster
  - number of people by area (East/West)
  - percentage split by area and role
- Extra hours:
  - single hourly rate
  - available total hours for school operations (web + marketing + management)

## Calculation flow

1. Compute annual revenue (East + West + total).
2. Allocate annual revenue by percentages:
   - fixed salaries (split East/West)
   - fixed operating costs (shared)
   - lessons (shared)
   - extra hours (shared)
   - growth reinvestment
3. Split lesson budget into:
   - teacher share
   - organization share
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