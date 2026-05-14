/**
 * tooltips.js
 *
 * Tooltip descriptions shown when hovering the "?" icon next to each form field.
 * Edit the text values below to update the explanations in the app.
 *
 * Each key matches the id of a form field.
 */
var FIELD_TOOLTIPS = {

  // ── Section 1: Revenue by Region ─────────────────────────────────────

  studentsWest:
    "Number of students enrolled in the West area (Germany). " +
    "Multiplied by the per-module price to calculate annual West revenue.",

  priceWest:
    "Tuition fee per student for a single module (≈ 3 months) in the West area. " +
    "The model assumes 4 modules per year.",

  studentsEast:
    "Number of students enrolled in the East area (Moldova). " +
    "Multiplied by the per-module price to calculate annual East revenue.",

  priceEast:
    "Tuition fee per student for a single module (≈ 3 months) in the East area. " +
    "The model assumes 4 modules per year.",

  avgOnlineLessonCost:
    "Total annual cost for hiring online teachers, shared across both areas. " +
    "This value automatically sets the '% Teaching + seminars' budget slice — it cannot be overridden manually.",

  avgSeminarCostWest:
    "Total annual cost for in-person seminar teachers in the West area. " +
    "Contributes to the auto-calculated teaching budget.",

  avgSeminarCostEast:
    "Total annual cost for in-person seminar teachers in the East area. " +
    "Contributes to the auto-calculated teaching budget.",

  // ── Section 2: Annual Budget ──────────────────────────────────────────

  fixedSalaryPct:
    "Percentage of total annual revenue allocated to fixed staff salaries. " +
    "Covers both regular staff and team leads across all areas.",

  fixedOpsPct:
    "Percentage of revenue for fixed operational overhead: office rent, equipment, " +
    "software licences, and other non-personnel costs.",

  lessonsPct:
    "Automatically calculated from teacher costs (Section 1) as a percentage of total revenue. " +
    "Read-only — adjust teacher costs or student numbers to change it.",

  extraHoursPct:
    "Percentage of revenue pooled for extra activities carried out by staff beyond their fixed contract " +
    "(e.g. tutoring, events, workshops). Divided by the hourly rate (Section 4) to give each employee " +
    "their available extra hours.",

  reinvestPct:
    "Percentage of revenue set aside for growth, structural investments, and fixed costs not covered " +
    "by other budget lines (e.g. legal, accounting, contingency fund).",

  // ── Section 3: Team Structure ─────────────────────────────────────────

  normalWestCount:
    "Number of regular staff (non-leadership roles) based in the West area.",

  headWestCount:
    "Number of team leads or headmasters based in the West area.",

  normalEastCount:
    "Number of regular staff (non-leadership roles) based in the East area.",

  headEastCount:
    "Number of team leads or headmasters based in the East area.",

  costOfLivingWestPct:
    "When using cost-of-living mode, sets the share of the salary pool going to the West area. " +
    "The East share is automatically the remainder (100% minus this value).",

  salaryAreaWestPct:
    "Calculated share of the total salary pool assigned to the West area. " +
    "In student mode it follows revenue proportion; in cost-of-living mode it is set by the slider above.",

  salaryAreaEastPct:
    "Calculated share of the total salary pool assigned to the East area. " +
    "Automatically the complement of the West share.",

  salaryRoleNormalWestPct:
    "Percentage of the West salary pool allocated to regular staff. " +
    "The remaining percentage goes automatically to team leads.",

  salaryRoleHeadWestPct:
    "Auto-calculated: share of the West salary pool going to team leads " +
    "(100% minus the regular staff percentage).",

  salaryRoleNormalEastPct:
    "Percentage of the East salary pool allocated to regular staff. " +
    "The remaining percentage goes automatically to team leads.",

  salaryRoleHeadEastPct:
    "Auto-calculated: share of the East salary pool going to team leads " +
    "(100% minus the regular staff percentage).",

  // ── Section 4: Total Income Per Person ───────────────────────────────

  hourlyRateWest:
    "Hourly rate used to convert the extra activities budget into available working hours " +
    "for staff in the West area.",

  hourlyRateEast:
    "Hourly rate used to convert the extra activities budget into available working hours " +
    "for staff in the East area.",

};
