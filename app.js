(function () {
  const euro = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  });

  const PERCENT_GROUPS = {
    revenueSplit: {
      label: "Revenue split",
      fields: ["eastRevenuePct", "westRevenuePct"],
      badgeId: "revenueSplitSum",
      active: function (splitMode) {
        return splitMode === "percentage";
      },
    },
    globalAllocation: {
      label: "Global allocation",
      fields: ["fixedSalaryPct", "fixedOpsPct", "lessonsPct", "extraHoursPct", "reinvestPct"],
      badgeId: "globalAllocationSum",
      active: function () {
        return true;
      },
    },
    lessonsSplit: {
      label: "Lesson split",
      fields: ["teacherPctInLessons", "orgPctInLessons"],
      badgeId: "lessonsSplitSum",
      active: function () {
        return true;
      },
    },
    teachingSplit: {
      label: "Teaching split",
      fields: ["onlineLessonsPct", "seminarsPct"],
      badgeId: "teachingSplitSum",
      active: function () {
        return true;
      },
    },
    onlineLessonAllocation: {
      label: "Online lesson allocation",
      fields: ["onlineTeachingPct", "onlineOrgPct"],
      badgeId: "onlineLessonAllocationSum",
      active: function () {
        return true;
      },
    },
    seminarAllocation: {
      label: "Seminar allocation",
      fields: ["seminarTeachingPct", "seminarOrgPct"],
      badgeId: "seminarAllocationSum",
      active: function () {
        return true;
      },
    },
    salaryAreaSplit: {
      label: "Salary area split",
      fields: ["salaryAreaEastPct", "salaryAreaWestPct"],
      badgeId: "salaryAreaSplitSum",
      active: function () {
        return true;
      },
    },
    salaryRoleEastSplit: {
      label: "Salary role split East",
      fields: ["salaryRoleNormalEastPct", "salaryRoleHeadEastPct"],
      badgeId: "salaryRoleEastSplitSum",
      active: function () {
        return true;
      },
    },
    salaryRoleWestSplit: {
      label: "Salary role split West",
      fields: ["salaryRoleNormalWestPct", "salaryRoleHeadWestPct"],
      badgeId: "salaryRoleWestSplitSum",
      active: function () {
        return true;
      },
    },
  };

  const defaults = {
    splitMode: "students",
    studentsEast: 7,
    studentsWest: 15,
    priceEast: 500,
    priceWest: 500,
    studentsTotal: 22,
    avgPrice: 500,
    eastRevenuePct: 50,
    westRevenuePct: 50,
    fixedSalaryPct: 30,
    fixedOpsPct: 10,
    lessonsPct: 25,
    extraHoursPct: 15,
    reinvestPct: 20,
    teacherPctInLessons: 70,
    orgPctInLessons: 30,
    salaryAreaMode: "costOfLiving",
    costOfLivingWestPct: 65,
    normalEastCount: 2,
    headEastCount: 1,
    normalWestCount: 3,
    headWestCount: 1,
    salaryAreaEastPct: 35,
    salaryAreaWestPct: 65,
    salaryRoleNormalEastPct: 70,
    salaryRoleHeadEastPct: 30,
    salaryRoleNormalWestPct: 70,
    salaryRoleHeadWestPct: 30,
    onlineLessonsPct: 40,
    seminarsPct: 60,
    onlineTeachingPct: 70,
    onlineOrgPct: 30,
    seminarTeachingPct: 70,
    seminarOrgPct: 30,
    hourlyRate: 25,
  };

  const COST_OF_LIVING_SPLIT = {
    east: 35,
    west: 65,
  };

  function $(id) {
    return document.getElementById(id);
  }

  function readForm() {
    const splitMode = document.querySelector('input[name="splitMode"]:checked').value;
    const salaryAreaMode = document.querySelector('input[name="salaryAreaMode"]:checked').value;

    const base = {
      splitMode,
      salaryAreaMode,
      studentsEast: $("studentsEast").value,
      studentsWest: $("studentsWest").value,
      priceEast: $("priceEast").value,
      priceWest: $("priceWest").value,
      studentsTotal: $("studentsTotal").value,
      avgPrice: $("avgPrice").value,
      eastRevenuePct: $("eastRevenuePct").value,
      westRevenuePct: $("westRevenuePct").value,
      fixedSalaryPct: $("fixedSalaryPct").value,
      fixedOpsPct: $("fixedOpsPct").value,
      lessonsPct: $("lessonsPct").value,
      extraHoursPct: $("extraHoursPct").value,
      reinvestPct: $("reinvestPct").value,
      teacherPctInLessons: $("teacherPctInLessons").value,
      orgPctInLessons: $("orgPctInLessons").value,
      costOfLivingWestPct: $("costOfLivingWestPct").value,
      normalEastCount: $("normalEastCount").value,
      headEastCount: $("headEastCount").value,
      normalWestCount: $("normalWestCount").value,
      headWestCount: $("headWestCount").value,
      salaryAreaEastPct: $("salaryAreaEastPct").value,
      salaryAreaWestPct: $("salaryAreaWestPct").value,
      salaryRoleNormalEastPct: $("salaryRoleNormalEastPct").value,
      salaryRoleHeadEastPct: $("salaryRoleHeadEastPct").value,
      salaryRoleNormalWestPct: $("salaryRoleNormalWestPct").value,
      salaryRoleHeadWestPct: $("salaryRoleHeadWestPct").value,
      onlineLessonsPct: $("onlineLessonsPct").value,
      seminarsPct: $("seminarsPct").value,
      onlineTeachingPct: $("onlineTeachingPct").value,
      onlineOrgPct: $("onlineOrgPct").value,
      seminarTeachingPct: $("seminarTeachingPct").value,
      seminarOrgPct: $("seminarOrgPct").value,
      hourlyRate: $("hourlyRate").value,
    };

    return base;
  }

  function fmt(value) {
    return euro.format(value || 0);
  }

  function setPercentEuroHint(id, text) {
    const el = $(id);
    if (el) {
      el.textContent = text;
    }
  }

  function setGroupTotalText(id, text) {
    const el = $(id);
    if (el) {
      el.textContent = text;
    }
  }

  function asNumber(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  function getSalaryAreaMode() {
    return document.querySelector('input[name="salaryAreaMode"]:checked').value;
  }

  function updateCostOfLivingUI(form, derived) {
    const controls = $("costOfLivingControls");
    const label = $("costOfLivingSplitLabel");

    if (form.salaryAreaMode === "costOfLiving") {
      controls.classList.remove("hidden");
    } else {
      controls.classList.add("hidden");
    }

    label.textContent =
      "East " + derived.eastPct.toFixed(2) + "% | West " + derived.westPct.toFixed(2) + "%";
  }

  function deriveSalaryAreaSplit(form) {
    if (form.salaryAreaMode === "costOfLiving") {
      const westPct = asNumber(form.costOfLivingWestPct);
      const eastPct = Math.max(0, 100 - westPct);

      return {
        eastPct,
        westPct,
        note:
          "Cost-of-living mode active: salary split follows the Germany/Moldova slider baseline.",
      };
    }

    let eastBase = 0;
    let westBase = 0;

    if (form.splitMode === "students") {
      eastBase = asNumber(form.studentsEast) * asNumber(form.priceEast);
      westBase = asNumber(form.studentsWest) * asNumber(form.priceWest);
    } else {
      eastBase = asNumber(form.eastRevenuePct);
      westBase = asNumber(form.westRevenuePct);
    }

    const total = eastBase + westBase;
    if (total <= 0) {
      return {
        eastPct: 50,
        westPct: 50,
        note: "Student-based split fallback: no East/West base available, using 50% / 50%.",
      };
    }

    const eastPct = (eastBase / total) * 100;
    const westPct = (westBase / total) * 100;

    return {
      eastPct,
      westPct,
      note:
        form.splitMode === "students"
          ? "Income-contribution split active: fixed salaries follow East/West students multiplied by area price."
          : "Income-contribution split uses the East/West revenue ratio because total-student mode is active.",
    };
  }

  function applyDerivedSalaryAreaSplit() {
    const form = readForm();
    const derived = deriveSalaryAreaSplit(form);

    $("salaryAreaEastPct").value = derived.eastPct.toFixed(2);
    $("salaryAreaWestPct").value = derived.westPct.toFixed(2);
    $("salaryAreaModeNote").textContent = derived.note;
    updateCostOfLivingUI(form, derived);

    return {
      form: Object.assign({}, form, {
        salaryAreaEastPct: derived.eastPct.toFixed(2),
        salaryAreaWestPct: derived.westPct.toFixed(2),
      }),
      derived,
    };
  }

  function computeLiveBaseAmounts(form) {
    const modulesPerYear = 4;

    const revenueTotalAnnual =
      form.splitMode === "students"
        ? (asNumber(form.studentsEast) * asNumber(form.priceEast) +
            asNumber(form.studentsWest) * asNumber(form.priceWest)) *
          modulesPerYear
        : asNumber(form.studentsTotal) * asNumber(form.avgPrice) * modulesPerYear;

    const fixedSalaryAnnual = (revenueTotalAnnual * asNumber(form.fixedSalaryPct)) / 100;
    const lessonsAnnual = (revenueTotalAnnual * asNumber(form.lessonsPct)) / 100;

    return {
      revenueTotalAnnual,
      fixedSalaryAnnual,
      lessonsAnnual,
    };
  }

  function updatePercentEuroHints() {
    const prepared = applyDerivedSalaryAreaSplit();
    const form = prepared.form;
    const base = computeLiveBaseAmounts(form);

    const eastRevenueAnnual = (base.revenueTotalAnnual * asNumber(form.eastRevenuePct)) / 100;
    const westRevenueAnnual = (base.revenueTotalAnnual * asNumber(form.westRevenuePct)) / 100;

    setPercentEuroHint("eastRevenuePctEuro", "Approx. " + fmt(eastRevenueAnnual) + " / year");
    setPercentEuroHint("westRevenuePctEuro", "Approx. " + fmt(westRevenueAnnual) + " / year");

    setPercentEuroHint(
      "fixedSalaryPctEuro",
      "Approx. " + fmt((base.revenueTotalAnnual * asNumber(form.fixedSalaryPct)) / 100) + " / year"
    );
    setPercentEuroHint(
      "fixedOpsPctEuro",
      "Approx. " + fmt((base.revenueTotalAnnual * asNumber(form.fixedOpsPct)) / 100) + " / year"
    );
    setPercentEuroHint(
      "lessonsPctEuro",
      "Approx. " + fmt((base.revenueTotalAnnual * asNumber(form.lessonsPct)) / 100) + " / year"
    );
    setPercentEuroHint(
      "extraHoursPctEuro",
      "Approx. " + fmt((base.revenueTotalAnnual * asNumber(form.extraHoursPct)) / 100) + " / year"
    );
    setPercentEuroHint(
      "reinvestPctEuro",
      "Approx. " + fmt((base.revenueTotalAnnual * asNumber(form.reinvestPct)) / 100) + " / year"
    );

    const teacherAnnual = (base.lessonsAnnual * asNumber(form.teacherPctInLessons)) / 100;
    const orgAnnual = (base.lessonsAnnual * asNumber(form.orgPctInLessons)) / 100;
    setPercentEuroHint("teacherPctInLessonsEuro", "Approx. " + fmt(teacherAnnual) + " / year");
    setPercentEuroHint("orgPctInLessonsEuro", "Approx. " + fmt(orgAnnual) + " / year");
    setPercentEuroHint(
      "onlineLessonsPctEuro",
      "Approx. " + fmt((base.lessonsAnnual * asNumber(form.onlineLessonsPct)) / 100) + " / year"
    );
    setPercentEuroHint(
      "seminarsPctEuro",
      "Approx. " + fmt((base.lessonsAnnual * asNumber(form.seminarsPct)) / 100) + " / year"
    );

    const onlineLessonsAnnual = (base.lessonsAnnual * asNumber(form.onlineLessonsPct)) / 100;
    const seminarsAnnual = (base.lessonsAnnual * asNumber(form.seminarsPct)) / 100;
    setPercentEuroHint(
      "onlineTeachingPctEuro",
      "Approx. " + fmt((onlineLessonsAnnual * asNumber(form.onlineTeachingPct)) / 100) + " / year"
    );
    setPercentEuroHint(
      "onlineOrgPctEuro",
      "Approx. " + fmt((onlineLessonsAnnual * asNumber(form.onlineOrgPct)) / 100) + " / year"
    );
    setPercentEuroHint(
      "seminarTeachingPctEuro",
      "Approx. " + fmt((seminarsAnnual * asNumber(form.seminarTeachingPct)) / 100) + " / year"
    );
    setPercentEuroHint(
      "seminarOrgPctEuro",
      "Approx. " + fmt((seminarsAnnual * asNumber(form.seminarOrgPct)) / 100) + " / year"
    );

    const eastAreaAnnual = (base.fixedSalaryAnnual * asNumber(form.salaryAreaEastPct)) / 100;
    const westAreaAnnual = (base.fixedSalaryAnnual * asNumber(form.salaryAreaWestPct)) / 100;
    setPercentEuroHint("salaryAreaEastPctEuro", "Approx. " + fmt(eastAreaAnnual) + " / year");
    setPercentEuroHint("salaryAreaWestPctEuro", "Approx. " + fmt(westAreaAnnual) + " / year");

    const normalEastAnnual = (eastAreaAnnual * asNumber(form.salaryRoleNormalEastPct)) / 100;
    const normalWestAnnual = (westAreaAnnual * asNumber(form.salaryRoleNormalWestPct)) / 100;
    const headEastAnnual = (eastAreaAnnual * asNumber(form.salaryRoleHeadEastPct)) / 100;
    const headWestAnnual = (westAreaAnnual * asNumber(form.salaryRoleHeadWestPct)) / 100;

    setPercentEuroHint(
      "salaryRoleNormalEastPctEuro",
      "Approx. " + fmt(normalEastAnnual) + " / year"
    );
    setPercentEuroHint(
      "salaryRoleHeadEastPctEuro",
      "Approx. " + fmt(headEastAnnual) + " / year"
    );
    setPercentEuroHint(
      "salaryRoleNormalWestPctEuro",
      "Approx. " + fmt(normalWestAnnual) + " / year"
    );
    setPercentEuroHint(
      "salaryRoleHeadWestPctEuro",
      "Approx. " + fmt(headWestAnnual) + " / year"
    );

    updateGroupTotals(form, base);
  }

  function updateGroupTotals(form, base) {
    const eastRevenueAnnual =
      form.splitMode === "students"
        ? asNumber(form.studentsEast) * asNumber(form.priceEast) * 4
        : (base.revenueTotalAnnual * asNumber(form.eastRevenuePct)) / 100;
    const westRevenueAnnual =
      form.splitMode === "students"
        ? asNumber(form.studentsWest) * asNumber(form.priceWest) * 4
        : (base.revenueTotalAnnual * asNumber(form.westRevenuePct)) / 100;

    const fixedSalaryAnnual = (base.revenueTotalAnnual * asNumber(form.fixedSalaryPct)) / 100;
    const fixedOpsAnnual = (base.revenueTotalAnnual * asNumber(form.fixedOpsPct)) / 100;
    const lessonsAnnual = (base.revenueTotalAnnual * asNumber(form.lessonsPct)) / 100;
    const extraHoursBudgetAnnual = (base.revenueTotalAnnual * asNumber(form.extraHoursPct)) / 100;
    const reinvestAnnual = (base.revenueTotalAnnual * asNumber(form.reinvestPct)) / 100;

    const eastAreaAnnual = (fixedSalaryAnnual * asNumber(form.salaryAreaEastPct)) / 100;
    const westAreaAnnual = (fixedSalaryAnnual * asNumber(form.salaryAreaWestPct)) / 100;
    const normalEastAnnual = (eastAreaAnnual * asNumber(form.salaryRoleNormalEastPct)) / 100;
    const normalWestAnnual = (westAreaAnnual * asNumber(form.salaryRoleNormalWestPct)) / 100;
    const headEastAnnual = (eastAreaAnnual * asNumber(form.salaryRoleHeadEastPct)) / 100;
    const headWestAnnual = (westAreaAnnual * asNumber(form.salaryRoleHeadWestPct)) / 100;
    const normalEastPerEmployee =
      asNumber(form.normalEastCount) > 0 ? normalEastAnnual / asNumber(form.normalEastCount) : 0;
    const normalWestPerEmployee =
      asNumber(form.normalWestCount) > 0 ? normalWestAnnual / asNumber(form.normalWestCount) : 0;
    const headEastPerEmployee =
      asNumber(form.headEastCount) > 0 ? headEastAnnual / asNumber(form.headEastCount) : 0;
    const headWestPerEmployee =
      asNumber(form.headWestCount) > 0 ? headWestAnnual / asNumber(form.headWestCount) : 0;

    const totalRevenueAnnual = eastRevenueAnnual + westRevenueAnnual;
    const teachingEastAnnual =
      totalRevenueAnnual > 0 ? (lessonsAnnual * eastRevenueAnnual) / totalRevenueAnnual : lessonsAnnual / 2;
    const teachingWestAnnual =
      totalRevenueAnnual > 0 ? (lessonsAnnual * westRevenueAnnual) / totalRevenueAnnual : lessonsAnnual / 2;
    const onlineLessonsAnnual = (lessonsAnnual * asNumber(form.onlineLessonsPct)) / 100;
    const seminarsAnnual = (lessonsAnnual * asNumber(form.seminarsPct)) / 100;
    const onlineTeachingAnnual = (onlineLessonsAnnual * asNumber(form.onlineTeachingPct)) / 100;
    const onlineOrgAnnual = (onlineLessonsAnnual * asNumber(form.onlineOrgPct)) / 100;
    const seminarTeachingAnnual = (seminarsAnnual * asNumber(form.seminarTeachingPct)) / 100;
    const seminarOrgAnnual = (seminarsAnnual * asNumber(form.seminarOrgPct)) / 100;
    const seminarsEastAnnual =
      totalRevenueAnnual > 0 ? (seminarsAnnual * eastRevenueAnnual) / totalRevenueAnnual : seminarsAnnual / 2;
    const seminarsWestAnnual =
      totalRevenueAnnual > 0 ? (seminarsAnnual * westRevenueAnnual) / totalRevenueAnnual : seminarsAnnual / 2;

    const hourlyRate = asNumber(form.hourlyRate);
    const availableExtraHours = hourlyRate > 0 ? extraHoursBudgetAnnual / hourlyRate : 0;

    setGroupTotalText(
      "group1TotalsText",
      "East " +
        fmt(eastRevenueAnnual) +
        " | West " +
        fmt(westRevenueAnnual) +
        " | Total " +
        fmt(base.revenueTotalAnnual)
    );

    setGroupTotalText(
      "group2TotalsText",
      "Salaries " +
        fmt(fixedSalaryAnnual) +
        " | Ops " +
        fmt(fixedOpsAnnual) +
        " | Lessons " +
        fmt(lessonsAnnual) +
        " | Extra hours " +
        fmt(extraHoursBudgetAnnual) +
        " | Reinvestment " +
        fmt(reinvestAnnual)
    );

    setGroupTotalText(
      "group3TotalsText",
      "Salary pool " +
        fmt(fixedSalaryAnnual) +
        " | East area " +
        fmt(eastAreaAnnual) +
        " | West area " +
        fmt(westAreaAnnual)
    );

    setGroupTotalText(
      "normalRoleSubtotalText",
      "Normal subtotal: East " +
        fmt(normalEastAnnual) +
        " (" +
        fmt(normalEastPerEmployee) +
        "/employee) | West " +
        fmt(normalWestAnnual) +
        " (" +
        fmt(normalWestPerEmployee) +
        "/employee)"
    );

    setGroupTotalText(
      "headRoleSubtotalText",
      "Headmaster subtotal: East " +
        fmt(headEastAnnual) +
        " (" +
        fmt(headEastPerEmployee) +
        "/employee) | West " +
        fmt(headWestAnnual) +
        " (" +
        fmt(headWestPerEmployee) +
        "/employee)"
    );

    setGroupTotalText(
      "group4TotalsText",
      "Teaching total " +
        fmt(lessonsAnnual) +
        " | East lesson pool " +
        fmt(teachingEastAnnual) +
        " | West lesson pool " +
        fmt(teachingWestAnnual)
    );

    setGroupTotalText(
      "group4SubtotalsText",
      "Online lessons (shared) " +
        fmt(onlineLessonsAnnual) +
        " | Seminars East " +
        fmt(seminarsEastAnnual) +
        " | Seminars West " +
        fmt(seminarsWestAnnual)
    );

    setGroupTotalText(
      "group4DetailText",
      "Online teaching " +
        fmt(onlineTeachingAnnual) +
        " | Online organization " +
        fmt(onlineOrgAnnual) +
        " | Seminar teaching " +
        fmt(seminarTeachingAnnual) +
        " | Seminar organization " +
        fmt(seminarOrgAnnual)
    );

    setGroupTotalText(
      "group5TotalsText",
      "School operations budget " +
        fmt(extraHoursBudgetAnnual) +
        " | Available hours " +
        availableExtraHours.toFixed(2) +
        " h"
    );
  }

  function setModeUI(mode) {
    const studentsFields = $("studentsModeFields");
    const percentageFields = $("percentageModeFields");

    if (mode === "students") {
      studentsFields.classList.remove("hidden");
      percentageFields.classList.add("hidden");
      return;
    }

    studentsFields.classList.add("hidden");
    percentageFields.classList.remove("hidden");
  }

  function getSplitMode() {
    return document.querySelector('input[name="splitMode"]:checked').value;
  }

  function updateGroupBadge(groupKey) {
    const group = PERCENT_GROUPS[groupKey];
    const splitMode = getSplitMode();
    const badge = $(group.badgeId);

    if (!group.active(splitMode)) {
      badge.textContent = group.label + " total: inactive";
      badge.classList.remove("sum-ok", "sum-error");
      return;
    }

    const total = group.fields.reduce(function (acc, fieldId) {
      return acc + asNumber($(fieldId).value);
    }, 0);

    badge.textContent = group.label + " total: " + total.toFixed(2) + "%";
    if (Math.abs(total - 100) <= 0.0001) {
      badge.classList.add("sum-ok");
      badge.classList.remove("sum-error");
    } else {
      badge.classList.add("sum-error");
      badge.classList.remove("sum-ok");
    }
  }

  function updateAllGroupBadges() {
    syncBinarySplits();
    applyDerivedSalaryAreaSplit();
    Object.keys(PERCENT_GROUPS).forEach(updateGroupBadge);
    updatePercentEuroHints();
  }

  function syncBinarySplit(primaryId, secondaryId) {
    const primary = $(primaryId);
    const secondary = $(secondaryId);
    const primaryValue = Math.max(0, Math.min(100, asNumber(primary.value)));
    const secondaryValue = 100 - primaryValue;

    primary.value = primaryValue.toFixed(2);
    secondary.value = secondaryValue.toFixed(2);
  }

  function syncBinarySplits() {
    syncBinarySplit("onlineLessonsPct", "seminarsPct");
    syncBinarySplit("onlineTeachingPct", "onlineOrgPct");
    syncBinarySplit("seminarTeachingPct", "seminarOrgPct");
  }

  function autoBalanceGroup(groupKey) {
    const group = PERCENT_GROUPS[groupKey];
    const splitMode = getSplitMode();
    if (!group || !group.active(splitMode)) {
      return;
    }

    const lastFieldId = group.fields[group.fields.length - 1];
    const sumOthers = group.fields.slice(0, -1).reduce(function (acc, fieldId) {
      return acc + asNumber($(fieldId).value);
    }, 0);

    const remaining = Math.max(0, Math.min(100, 100 - sumOthers));
    $(lastFieldId).value = remaining.toFixed(2);
    updateAllGroupBadges();
  }

  function validatePercentTotals() {
    const splitMode = getSplitMode();
    const groupsToCheck = Object.keys(PERCENT_GROUPS).filter(function (key) {
      return PERCENT_GROUPS[key].active(splitMode);
    });

    for (let i = 0; i < groupsToCheck.length; i += 1) {
      const key = groupsToCheck[i];
      const group = PERCENT_GROUPS[key];
      const total = group.fields.reduce(function (acc, fieldId) {
        return acc + asNumber($(fieldId).value);
      }, 0);

      if (Math.abs(total - 100) > 0.0001) {
        throw new Error(group.label + " must total exactly 100%.");
      }
    }
  }

  function showError(message) {
    const errorBox = $("errorBox");
    const results = $("results");

    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
    results.classList.add("hidden");
  }

  function clearError() {
    const errorBox = $("errorBox");
    errorBox.textContent = "";
    errorBox.classList.add("hidden");
  }

  function renderKpi(data) {
    const kpiGrid = $("kpiGrid");
    const availableHours = data.extra.availableHoursAnnual;

    const cards = [
      ["Total annual revenue", fmt(data.revenues.revenueTotalAnnual)],
      ["Fixed salary pool", fmt(data.allocations.fixedSalaryAnnual)],
      ["Growth reinvestment", fmt(data.allocations.reinvestAnnual)],
      ["School operations available hours", availableHours.toFixed(2) + " h"],
    ];

    kpiGrid.innerHTML = cards
      .map(function (pair) {
        return (
          '<div class="kpi"><span class="label">' +
          pair[0] +
          '</span><span class="value">' +
          pair[1] +
          "</span></div>"
        );
      })
      .join("");
  }

  function splitCommonAnnualByRevenueMix(data, annualTotal) {
    const eastRevenue = data.revenues.revenueEastAnnual;
    const westRevenue = data.revenues.revenueWestAnnual;
    const totalRevenue = data.revenues.revenueTotalAnnual;

    if (totalRevenue <= 0) {
      return {
        east: annualTotal / 2,
        west: annualTotal / 2,
      };
    }

    return {
      east: (annualTotal * eastRevenue) / totalRevenue,
      west: (annualTotal * westRevenue) / totalRevenue,
    };
  }

  function getRegionalAnnuals(label, periodData, data) {
    if (label === "Total revenue") {
      return {
        east: data.revenues.revenueEastAnnual,
        west: data.revenues.revenueWestAnnual,
      };
    }

    if (label === "Fixed salaries") {
      return {
        east: data.salaries.eastAreaTotal,
        west: data.salaries.westAreaTotal,
      };
    }

    return splitCommonAnnualByRevenueMix(data, periodData.annual);
  }

  function renderPeriodTable(data) {
    const rows = [
      ["Total revenue", data.periods.revenueTotal],
      ["Fixed salaries", data.periods.fixedSalary],
      ["Fixed operating costs", data.periods.fixedOps],
      ["Lessons (total)", data.periods.lessons],
      ["Lessons - teacher share", data.periods.lessonsTeacher],
      ["Lessons - organization share", data.periods.lessonsOrg],
      ["Extra hours (budget)", data.periods.extraHoursBudget],
      ["Growth reinvestment", data.periods.reinvest],
    ];

    $("resultsTableBody").innerHTML = rows
      .map(function (row) {
        const regional = getRegionalAnnuals(row[0], row[1], data);

        return (
          "<tr>" +
          "<td>" +
          row[0] +
          "</td>" +
          "<td>" +
          fmt(row[1].annual) +
          "</td>" +
          "<td>" +
          fmt(regional.east) +
          "</td>" +
          "<td>" +
          fmt(regional.west) +
          "</td>" +
          "<td>" +
          fmt(row[1].module) +
          "</td>" +
          "<td>" +
          fmt(row[1].monthly) +
          "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function renderSalaryBreakdown(data) {
    const s = data.salaries;
    const rows = [
      ["Normal", s.eastNormalTotal, s.westNormalTotal, s.eastNormalPerPerson, s.westNormalPerPerson],
      ["Headmaster", s.eastHeadTotal, s.westHeadTotal, s.eastHeadPerPerson, s.westHeadPerPerson],
    ];

    $("salaryBreakdownBody").innerHTML = rows
      .map(function (row) {
        return (
          "<tr>" +
          "<td>" +
          row[0] +
          "</td>" +
          "<td>" +
          fmt(row[1]) +
          "</td>" +
          "<td>" +
          fmt(row[2]) +
          "</td>" +
          "<td>" +
          fmt(row[3]) +
          "</td>" +
          "<td>" +
          fmt(row[4]) +
          "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function renderExtraBreakdown(data) {
    const e = data.extra;
    const rows = [["Web + Marketing + Management", e.availableHoursAnnual, e.hourlyRate, e.schoolOperationsBudgetAnnual]];

    $("extraBreakdownBody").innerHTML = rows
      .map(function (row) {
        return (
          "<tr>" +
          "<td>" +
          row[0] +
          "</td>" +
          "<td>" +
          row[1].toLocaleString("en-IE", { maximumFractionDigits: 2 }) +
          " h" +
          "</td>" +
          "<td>" +
          fmt(row[2]) + "/h" +
          "</td>" +
          "<td>" +
          fmt(row[3]) +
          "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function renderAll(data) {
    clearError();
    renderKpi(data);
    renderPeriodTable(data);
    renderSalaryBreakdown(data);
    renderExtraBreakdown(data);
    $("results").classList.remove("hidden");
  }

  function applyDefaults() {
    Object.keys(defaults).forEach(function (key) {
      const el = $(key);
      if (el) {
        el.value = defaults[key];
      }
    });

    document.querySelector('input[name="splitMode"][value="students"]').checked = true;
    document.querySelector('input[name="salaryAreaMode"][value="costOfLiving"]').checked = true;
    $("costOfLivingWestPct").value = defaults.costOfLivingWestPct;
    setModeUI("students");
    updateAllGroupBadges();
  }

  function wireEvents() {
    document.querySelectorAll('input[name="splitMode"]').forEach(function (radio) {
      radio.addEventListener("change", function (e) {
        setModeUI(e.target.value);
        updateAllGroupBadges();
      });
    });

    document.querySelectorAll('input[name="salaryAreaMode"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        updateAllGroupBadges();
      });
    });

    $("costOfLivingWestPct").addEventListener("input", function () {
      if (getSalaryAreaMode() === "costOfLiving") {
        updateAllGroupBadges();
      }
    });

    ["onlineLessonsPct", "onlineTeachingPct", "seminarTeachingPct"].forEach(function (fieldId) {
      $(fieldId).addEventListener("input", updateAllGroupBadges);
    });

    Object.keys(PERCENT_GROUPS).forEach(function (groupKey) {
      const group = PERCENT_GROUPS[groupKey];
      group.fields.forEach(function (fieldId) {
        $(fieldId).addEventListener("input", updateAllGroupBadges);
      });
    });

    [
      "studentsEast",
      "studentsWest",
      "priceEast",
      "priceWest",
      "studentsTotal",
      "avgPrice",
      "normalEastCount",
      "headEastCount",
      "normalWestCount",
      "headWestCount",
      "hourlyRate",
    ].forEach(function (fieldId) {
      $(fieldId).addEventListener("input", updateAllGroupBadges);
    });

    document.querySelectorAll("[data-balance-target]").forEach(function (button) {
      button.addEventListener("click", function () {
        autoBalanceGroup(button.dataset.balanceTarget);
      });
    });

    $("calculateBtn").addEventListener("click", function () {
      try {
        applyDerivedSalaryAreaSplit();
        validatePercentTotals();
        const data = window.BusinessCalc.computeSimulation(readForm());
        renderAll(data);
      } catch (error) {
        showError(error.message || "Error while running the simulation");
      }
    });

    $("resetBtn").addEventListener("click", function () {
      applyDefaults();
      clearError();
      $("results").classList.add("hidden");
    });
  }

  applyDefaults();
  wireEvents();
})();
