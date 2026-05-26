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
    "- Number of students enrolled in the West area (Germany).\n" +
    "- Multiplied by the per-module price to calculate annual West revenue.",

  priceWest:
    "- Tuition fee per student for a single module (≈ 3 months) in the West area.\n" +
    "- The model assumes 4 modules per year.",

  studentsEast:
    "- Number of students enrolled in the East area (Moldova).\n" +
    "- Multiplied by the per-module price to calculate annual East revenue.",

  priceEast:
    "- Tuition fee per student for a single module (≈ 3 months) in the East area.\n" +
    "- The model assumes 4 modules per year.",

  avgOnlineLessonCost:
    "- Total annual cost for hiring online teachers, shared across both areas.\n" +
    "- Automatically sets the '% Teaching + seminars' budget slice — cannot be overridden manually.",

  avgSeminarCostWest:
    "- Total annual cost for in-person seminar teachers in the West area.\n" +
    "- Contributes to the auto-calculated teaching budget.",

  avgSeminarCostEast:
    "- Total annual cost for in-person seminar teachers in the East area.\n" +
    "- Contributes to the auto-calculated teaching budget.",

  // ── Section 2: Annual Budget ──────────────────────────────────────────

  fixedSalaryPct:
    "- Percentage of total annual revenue allocated to fixed staff salaries.\n" +
    "- Covers both regular staff and team leads across all areas.\n" +
    "- Pays meetings, workshops, tutoring and other fixed commitments.",

  fixedOpsPct:
    "- Percentage of revenue for fixed operational overhead.\n" +
    "- Covers: zoom lessons management, seminar organization,\n" +
    "  student support, and other recurring activities not\n" +
    "  directly tied to teaching hours.",

  lessonsPct:
    "- Automatically calculated from teacher costs (Section 1)\n" +
    "  as a percentage of total revenue.\n" +
    "- Read-only — adjust teacher costs or student numbers to change it.",

  extraHoursPct:
    "- Percentage of revenue for extra activities beyond fixed contracts.\n" +
    "- Examples: social media, mailing list, community management,\n" +
    "  website maintenance, find teachers, curriculum coherence, etc.\n" +
    "- Divided by the hourly rate (Section 4) to get each employee's\n" +
    "  available extra hours.",

  reinvestPct:
    "- Percentage of revenue set aside for growth and structural investments.\n" +
    "- Covers fixed costs not in other budget lines:\n" +
    "  legal, accounting, contingency fund, licensing.\n" +
    "  - advertising\n" +
    "  - rewarding for recruiting.",

  // ── Section 3: Team Structure ─────────────────────────────────────────

  normalWestCount:
    "- Number of regular staff (non-leadership roles) in the West area.",

  headWestCount:
    "- Number of team leads or headmasters in the West area.",

  normalEastCount:
    "- Number of regular staff (non-leadership roles) in the East area.",

  headEastCount:
    "- Number of team leads or headmasters in the East area.",

  costOfLivingWestPct:
    "- Sets the share of the salary pool going to the West area\n" +
    "  (only in cost-of-living mode).\n" +
    "- East share is automatically the remainder (100% minus this value).",

  salaryAreaWestPct:
    "- Calculated share of the total salary pool for the West area.\n" +
    "- Student mode: follows revenue proportion.\n" +
    "- Cost-of-living mode: set by the slider above.",

  salaryAreaEastPct:
    "- Calculated share of the total salary pool for the East area.\n" +
    "- Automatically the complement of the West share.",

  salaryRoleNormalWestPct:
    "- Percentage of the West salary pool for regular staff.\n" +
    "- Remaining percentage goes automatically to team leads.",

  salaryRoleHeadWestPct:
    "- Auto-calculated: share of the West salary pool for team leads.\n" +
    "- Equal to 100% minus the regular staff percentage.",

  salaryRoleNormalEastPct:
    "- Percentage of the East salary pool for regular staff.\n" +
    "- Remaining percentage goes automatically to team leads.",

  salaryRoleHeadEastPct:
    "- Auto-calculated: share of the East salary pool for team leads.\n" +
    "- Equal to 100% minus the regular staff percentage.",

  // ── Section 4: Total Income Per Person ───────────────────────────────

  hourlyRateWest:
    "- Hourly rate for staff in the West area.\n" +
    "- Used to convert the extra activities budget into available working hours.",

  hourlyRateEast:
    "- Hourly rate for staff in the East area.\n" +
    "- Used to convert the extra activities budget into available working hours.",

};
