(function () {
  const euro = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  });

  const PERCENT_GROUPS = {
    globalAllocation: {
      label: "Budget breakdown",
      fields: ["fixedSalaryPct", "fixedOpsPct", "lessonsPct", "extraHoursPct", "reinvestPct"],
      badgeId: "globalAllocationSum",
      active: function () {
        return true;
      },
    },
  };

  const defaults = {
    studentsEast: 7,
    studentsWest: 15,
    priceEast: 500,
    priceWest: 650,
    fixedSalaryPct: 30,
    fixedOpsPct: 10,
    lessonsPct: 25,
    extraHoursPct: 20,
    reinvestPct: 15,
    salaryAreaMode: "students",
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
    avgOnlineLessonCost: 5000,
    avgSeminarCostWest: 4000,
    avgSeminarCostEast: 2000,
    hourlyRateWest: 60,
    hourlyRateEast: 40,
  };

  const STORAGE_KEY = "businessModel.config.v2";
  const EXPORTED_SCHEMA_VERSION = 1;

  const COST_OF_LIVING_SPLIT = {
    east: 35,
    west: 65,
  };

  function $(id) {
    return document.getElementById(id);
  }

  function readForm() {
    const salaryAreaMode = document.querySelector('input[name="salaryAreaMode"]:checked').value;

    const base = {
      salaryAreaMode,
      studentsEast: $("studentsEast").value,
      studentsWest: $("studentsWest").value,
      priceEast: $("priceEast").value,
      priceWest: $("priceWest").value,
      fixedSalaryPct: $("fixedSalaryPct").value,
      fixedOpsPct: $("fixedOpsPct").value,
      lessonsPct: $("lessonsPct").value,
      extraHoursPct: $("extraHoursPct").value,
      reinvestPct: $("reinvestPct").value,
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
      avgOnlineLessonCost: $("avgOnlineLessonCost").value,
      avgSeminarCostWest: $("avgSeminarCostWest").value,
      avgSeminarCostEast: $("avgSeminarCostEast").value,
      hourlyRateWest: $("hourlyRateWest").value,
      hourlyRateEast: $("hourlyRateEast").value,
    };

    return base;
  }

  function normalizeConfig(config) {
    const normalized = {};

    Object.keys(defaults).forEach(function (key) {
      if (key === "salaryAreaMode") {
        normalized[key] = config[key] === "costOfLiving" ? "costOfLiving" : "students";
        return;
      }

      const numericValue = Number(config[key]);
      normalized[key] = Number.isFinite(numericValue) ? numericValue : defaults[key];
    });

    return normalized;
  }

  function setFormFromConfig(config) {
    const normalized = normalizeConfig(config || {});

    Object.keys(defaults).forEach(function (key) {
      const el = $(key);
      if (el) {
        el.value = normalized[key];
      }
    });

    const modeSelector =
      'input[name="salaryAreaMode"][value="' + normalized.salaryAreaMode + '"]';
    const selectedMode = document.querySelector(modeSelector);
    if (selectedMode) {
      selectedMode.checked = true;
    }

    updateAllGroupBadges();
  }

  function buildExportPayload() {
    return {
      schemaVersion: EXPORTED_SCHEMA_VERSION,
      app: "business-model-ewtts",
      exportedAt: new Date().toISOString(),
      config: normalizeConfig(readForm()),
    };
  }

  function saveCurrentConfig() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(buildExportPayload()));
    } catch (error) {
      // Ignore quota/private mode errors to keep the simulator usable.
    }
  }

  function loadSavedConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return false;
      }

      const parsed = JSON.parse(raw);
      const importedConfig = parsed && typeof parsed === "object" ? parsed.config || parsed : null;

      if (!importedConfig || typeof importedConfig !== "object") {
        return false;
      }

      setFormFromConfig(importedConfig);
      return true;
    } catch (error) {
      return false;
    }
  }

  function parseImportedConfigText(text) {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid JSON configuration format.");
    }

    if (parsed.config && typeof parsed.config === "object") {
      return parsed.config;
    }

    return parsed;
  }

  function fmt(value) {
    return euro.format(value || 0);
  }

  var activePeriod = "year";

  function fmtHint(annual) {
    const a = annual || 0;
    const MONTHS_PER_MODULE = 3;
    if (activePeriod === "module") {
      return "Approx. " + fmt(a / (12 / MONTHS_PER_MODULE)) + " / module";
    }
    if (activePeriod === "month") {
      return "Approx. " + fmt(a / 12) + " / month";
    }
    return "Approx. " + fmt(a) + " / year";
  }

  function setActivePeriod(period) {
    activePeriod = period;
    document.querySelectorAll(".period-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.period === period);
    });
    updateAllGroupBadges();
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
      "West " + derived.westPct.toFixed(2) + "% | East " + derived.eastPct.toFixed(2) + "%";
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

    eastBase = asNumber(form.studentsEast) * asNumber(form.priceEast);
    westBase = asNumber(form.studentsWest) * asNumber(form.priceWest);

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
        "Salaries follow school income from each region."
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
      (asNumber(form.studentsEast) * asNumber(form.priceEast) +
        asNumber(form.studentsWest) * asNumber(form.priceWest)) *
      modulesPerYear;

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

    setPercentEuroHint(
      "fixedSalaryPctEuro",
      fmtHint((base.revenueTotalAnnual * asNumber(form.fixedSalaryPct)) / 100)
    );
    setPercentEuroHint(
      "fixedOpsPctEuro",
      fmtHint((base.revenueTotalAnnual * asNumber(form.fixedOpsPct)) / 100)
    );
    setPercentEuroHint(
      "lessonsPctEuro",
      fmtHint((base.revenueTotalAnnual * asNumber(form.lessonsPct)) / 100)
    );
    setPercentEuroHint(
      "extraHoursPctEuro",
      fmtHint((base.revenueTotalAnnual * asNumber(form.extraHoursPct)) / 100)
    );
    setPercentEuroHint(
      "reinvestPctEuro",
      fmtHint((base.revenueTotalAnnual * asNumber(form.reinvestPct)) / 100)
    );

    const eastAreaAnnual = (base.fixedSalaryAnnual * asNumber(form.salaryAreaEastPct)) / 100;
    const westAreaAnnual = (base.fixedSalaryAnnual * asNumber(form.salaryAreaWestPct)) / 100;
    setPercentEuroHint("salaryAreaEastPctEuro", fmtHint(eastAreaAnnual));
    setPercentEuroHint("salaryAreaWestPctEuro", fmtHint(westAreaAnnual));

    const normalEastAnnual = (eastAreaAnnual * asNumber(form.salaryRoleNormalEastPct)) / 100;
    const normalWestAnnual = (westAreaAnnual * asNumber(form.salaryRoleNormalWestPct)) / 100;
    const headEastAnnual = (eastAreaAnnual * asNumber(form.salaryRoleHeadEastPct)) / 100;
    const headWestAnnual = (westAreaAnnual * asNumber(form.salaryRoleHeadWestPct)) / 100;

    setPercentEuroHint("salaryRoleNormalEastPctEuro", fmtHint(normalEastAnnual));
    setPercentEuroHint("salaryRoleHeadEastPctEuro", fmtHint(headEastAnnual));
    setPercentEuroHint("salaryRoleNormalWestPctEuro", fmtHint(normalWestAnnual));
    setPercentEuroHint("salaryRoleHeadWestPctEuro", fmtHint(headWestAnnual));

    updateGroupTotals(form, base);
  }

  function updateGroupTotals(form, base) {
    const eastRevenueAnnual = asNumber(form.studentsEast) * asNumber(form.priceEast) * 4;
    const westRevenueAnnual = asNumber(form.studentsWest) * asNumber(form.priceWest) * 4;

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
    const hourlyRateWest = asNumber(form.hourlyRateWest);
    const hourlyRateEast = asNumber(form.hourlyRateEast);
    const operationsBudgetWestAnnual =
      totalRevenueAnnual > 0
        ? (extraHoursBudgetAnnual * westRevenueAnnual) / totalRevenueAnnual
        : extraHoursBudgetAnnual / 2;
    const operationsBudgetEastAnnual =
      totalRevenueAnnual > 0
        ? (extraHoursBudgetAnnual * eastRevenueAnnual) / totalRevenueAnnual
        : extraHoursBudgetAnnual / 2;
    const fixedOpsWestAnnual =
      totalRevenueAnnual > 0
        ? (fixedOpsAnnual * westRevenueAnnual) / totalRevenueAnnual
        : fixedOpsAnnual / 2;
    const fixedOpsEastAnnual =
      totalRevenueAnnual > 0
        ? (fixedOpsAnnual * eastRevenueAnnual) / totalRevenueAnnual
        : fixedOpsAnnual / 2;
    const availableHoursWest =
      hourlyRateWest > 0 ? operationsBudgetWestAnnual / hourlyRateWest : 0;
    const availableHoursEast =
      hourlyRateEast > 0 ? operationsBudgetEastAnnual / hourlyRateEast : 0;

    setGroupTotalText(
      "group1TotalsText",
      "West " +
        fmt(westRevenueAnnual) +
        " | East " +
        fmt(eastRevenueAnnual) +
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
        " | Growth + Fixed Costs " +
        fmt(reinvestAnnual)
    );

    setGroupTotalText(
      "group3TotalsText",
      "Salary pool " +
        fmt(fixedSalaryAnnual) +
        " | West area " +
        fmt(westAreaAnnual) +
        " | East area " +
        fmt(eastAreaAnnual)
    );

    setGroupTotalText(
      "normalRoleSubtotalText",
      "Normal subtotal: West " +
        fmt(normalWestAnnual) +
        " (" +
        fmt(normalWestPerEmployee) +
        "/employee) | East " +
        fmt(normalEastAnnual) +
        " (" +
        fmt(normalEastPerEmployee) +
        "/employee)"
    );

    setGroupTotalText(
      "headRoleSubtotalText",
      "Headmaster subtotal: West " +
        fmt(headWestAnnual) +
        " (" +
        fmt(headWestPerEmployee) +
        "/employee) | East " +
        fmt(headEastAnnual) +
        " (" +
        fmt(headEastPerEmployee) +
        "/employee)"
    );

    setGroupTotalText(
      "group5TotalsText",
      "Extra budget West " +
        fmt(operationsBudgetWestAnnual) +
        " (" +
        availableHoursWest.toFixed(1) +
        " h) | East " +
        fmt(operationsBudgetEastAnnual) +
        " (" +
        availableHoursEast.toFixed(1) +
        " h)"
    );

    // Per-person income breakdown
    var totalWestEmployees = asNumber(form.normalWestCount) + asNumber(form.headWestCount);
    var totalEastEmployees = asNumber(form.normalEastCount) + asNumber(form.headEastCount);
    var opsPerPersonWest = totalWestEmployees > 0 ? fixedOpsWestAnnual / totalWestEmployees : 0;
    var opsPerPersonEast = totalEastEmployees > 0 ? fixedOpsEastAnnual / totalEastEmployees : 0;
    var extraPerPersonWest = totalWestEmployees > 0 ? operationsBudgetWestAnnual / totalWestEmployees : 0;
    var extraPerPersonEast = totalEastEmployees > 0 ? operationsBudgetEastAnnual / totalEastEmployees : 0;
    var extraHoursPerPersonWest = totalWestEmployees > 0 && hourlyRateWest > 0 ? availableHoursWest / totalWestEmployees : 0;
    var extraHoursPerPersonEast = totalEastEmployees > 0 && hourlyRateEast > 0 ? availableHoursEast / totalEastEmployees : 0;

    function incomeColHtml(normalCount, headCount, normalSalary, headSalary, opsPerPerson, extraPerPerson, hoursPerPerson) {
      var periodDivisor = activePeriod === 'module' ? 4 : activePeriod === 'month' ? 12 : 1;
      var periodLabel = activePeriod === 'module' ? '/ person / module' : activePeriod === 'month' ? '/ person / month' : '/ person / yr';
      function roleBlock(title, count, salary) {
        if (count <= 0) { return ''; }
        var s = salary / periodDivisor;
        var o = opsPerPerson / periodDivisor;
        var e = extraPerPerson / periodDivisor;
        var h = hoursPerPerson / periodDivisor;
        var total = s + o + e;
        var hoursStr = h > 0 ? ' (' + h.toFixed(1) + ' h)' : '';
        return '<p class="income-role">' + title +
          ' <span class="employee-count">(' + count + ' ' + (count === 1 ? 'person' : 'people') + ')</span></p>' +
          '<div class="income-row"><span class="income-label">Fixed salary</span>' +
          '<span class="income-val">' + fmt(s) + ' ' + periodLabel + '</span></div>' +
          '<div class="income-row"><span class="income-label">Office &amp; Operations</span>' +
          '<span class="income-val">' + fmt(o) + ' ' + periodLabel + '</span></div>' +
          '<div class="income-row"><span class="income-label">Extra work share</span>' +
          '<span class="income-val">' + fmt(e) + hoursStr + ' ' + periodLabel + '</span></div>' +
          '<div class="income-row income-total-row"><span class="income-label">Total</span>' +
          '<span class="income-val">' + fmt(total) + ' ' + periodLabel + '</span></div>';
      }
      var nCount = Math.round(normalCount);
      var hCount = Math.round(headCount);
      var html = roleBlock('Regular staff', nCount, normalSalary);
      if (hCount > 0 && nCount > 0) { html += '<div class="income-divider"></div>'; }
      html += roleBlock('Headmasters', hCount, headSalary);
      return html || '<p class="income-empty">No employees</p>';
    }

    var westEl = $("incomeWestContent");
    var eastEl = $("incomeEastContent");
    if (westEl) { westEl.innerHTML = incomeColHtml(
      asNumber(form.normalWestCount), asNumber(form.headWestCount),
      normalWestPerEmployee, headWestPerEmployee, opsPerPersonWest, extraPerPersonWest, extraHoursPerPersonWest); }
    if (eastEl) { eastEl.innerHTML = incomeColHtml(
      asNumber(form.normalEastCount), asNumber(form.headEastCount),
      normalEastPerEmployee, headEastPerEmployee, opsPerPersonEast, extraPerPersonEast, extraHoursPerPersonEast); }
  }

  function updateGroupBadge(groupKey) {
    const group = PERCENT_GROUPS[groupKey];
    const badge = $(group.badgeId);

    if (!group.active()) {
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

  function applyDerivedLessonsPct() {
    var form = readForm();
    var totalTeacherCost = asNumber(form.avgOnlineLessonCost) +
      asNumber(form.avgSeminarCostWest) + asNumber(form.avgSeminarCostEast);
    var totalRevenue = (asNumber(form.studentsEast) * asNumber(form.priceEast) +
      asNumber(form.studentsWest) * asNumber(form.priceWest)) * 4;
    var pct = totalRevenue > 0 ? Math.min(100, (totalTeacherCost / totalRevenue) * 100) : 0;
    $("lessonsPct").value = pct.toFixed(2);
  }

  function updateAllGroupBadges() {
    syncBinarySplits();
    applyDerivedSalaryAreaSplit();
    applyDerivedLessonsPct();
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
    syncBinarySplit("salaryRoleNormalEastPct", "salaryRoleHeadEastPct");
    syncBinarySplit("salaryRoleNormalWestPct", "salaryRoleHeadWestPct");
  }

  function autoBalanceGroup(groupKey) {
    const group = PERCENT_GROUPS[groupKey];
    if (!group || !group.active()) {
      return;
    }

    const lastFieldId = group.fields[group.fields.length - 1];
    const sumOthers = group.fields.slice(0, -1).reduce(function (acc, fieldId) {
      return acc + asNumber($(fieldId).value);
    }, 0);

    const remaining = Math.max(0, Math.min(100, 100 - sumOthers));
    $(lastFieldId).value = remaining.toFixed(2);
    updateAllGroupBadges();
    saveCurrentConfig();
  }

  function validatePercentTotals() {
    const groupsToCheck = Object.keys(PERCENT_GROUPS).filter(function (key) {
      return PERCENT_GROUPS[key].active();
    });

    for (let i = 0; i < groupsToCheck.length; i += 1) {
      const key = groupsToCheck[i];
      const group = PERCENT_GROUPS[key];
      const total = group.fields.reduce(function (acc, fieldId) {
        return acc + asNumber($(fieldId).value);
      }, 0);

      if (Math.abs(total - 100) > 0.0001) {
        var msg = group.label + " must total exactly 100%.";
        if (key === "globalAllocation") {
          msg = "Annual budget allocation must total 100%. " +
            "The '% Teaching + seminars' field is auto-calculated from teacher costs in Section 1. " +
            "Please adjust the other four fields to fill the remaining " +
            (100 - asNumber($("lessonsPct").value)).toFixed(2) + "%.";
        }
        throw new Error(msg);
      }
    }
  }

    var _lastTeachingSplit = null;

    function computeTeachingAutoSplit(form) {
      var onlineTeacherCost = asNumber(form.avgOnlineLessonCost);
      var seminarTeacherCostWest = asNumber(form.avgSeminarCostWest);
      var seminarTeacherCostEast = asNumber(form.avgSeminarCostEast);

      if (onlineTeacherCost < 0 || seminarTeacherCostWest < 0 || seminarTeacherCostEast < 0) {
        throw new Error("Teacher cost values cannot be negative.");
      }

      var totalSeminarTeacherCost = seminarTeacherCostWest + seminarTeacherCostEast;
      var totalTeacherCost = onlineTeacherCost + totalSeminarTeacherCost;

      if (totalTeacherCost <= 0) {
        throw new Error(
          "Teacher cost inputs must be greater than zero to auto-calculate the teaching split. " +
          "Please enter values in Section 1 for online and seminar teacher costs."
        );
      }

      // Teacher costs ARE the lessons budget. Operations for lessons come from the ops budget.
      var lessonsAnnual = totalTeacherCost;
      var onlineBudget = onlineTeacherCost;
      var seminarBudget = totalSeminarTeacherCost;
      var onlineFraction = onlineTeacherCost / totalTeacherCost;
      var seminarFraction = totalSeminarTeacherCost / totalTeacherCost;

      // Regional seminar budget split (same mode as salaries)
      var westRevenue = asNumber(form.studentsWest) * asNumber(form.priceWest) * 4;
      var totalRevenue = westRevenue + asNumber(form.studentsEast) * asNumber(form.priceEast) * 4;
      var westSeminarFraction;
      if (form.salaryAreaMode === "costOfLiving") {
        westSeminarFraction = asNumber(form.costOfLivingWestPct) / 100;
      } else {
        westSeminarFraction = totalRevenue > 0 ? westRevenue / totalRevenue : 0.5;
      }

      var seminarBudgetWest = seminarBudget * westSeminarFraction;
      var seminarBudgetEast = seminarBudget * (1 - westSeminarFraction);

      return {
        onlineLessonsPct: onlineFraction * 100,
        seminarsPct: seminarFraction * 100,
        onlineTeachingPct: 100,
        onlineOrgPct: 0,
        seminarTeachingPct: 100,
        seminarOrgPct: 0,
        onlineBudget: onlineBudget,
        seminarBudget: seminarBudget,
        onlineTeacherCost: onlineTeacherCost,
        totalSeminarTeacherCost: totalSeminarTeacherCost,
        seminarTeacherCostWest: seminarTeacherCostWest,
        seminarTeacherCostEast: seminarTeacherCostEast,
        seminarBudgetWest: seminarBudgetWest,
        seminarBudgetEast: seminarBudgetEast,
        lessonsAnnual: lessonsAnnual,
      };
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

  function renderKpi(data) {}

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
      ["Growth Fund + Fixed Costs", data.periods.reinvest],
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
          fmt(regional.west) +
          "</td>" +
          "<td>" +
          fmt(regional.east) +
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
          fmt(row[2]) +
          "</td>" +
          "<td>" +
          fmt(row[1]) +
          "</td>" +
          "<td>" +
          fmt(row[4]) +
          "</td>" +
          "<td>" +
          fmt(row[3]) +
          "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function renderExtraBreakdown(data) {
    const e = data.extra;
    const rows = [
      ["West operations", e.availableHoursWestAnnual, e.hourlyRateWest, e.operationsBudgetWestAnnual],
      ["East operations", e.availableHoursEastAnnual, e.hourlyRateEast, e.operationsBudgetEastAnnual],
      ["Total", e.availableHoursAnnual, "-", e.schoolOperationsBudgetAnnual],
    ];

    $("extraBreakdownBody").innerHTML = rows
      .map(function (row) {
        const hourlyRateCell = typeof row[2] === "number" ? fmt(row[2]) + "/h" : row[2];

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
          hourlyRateCell +
          "</td>" +
          "<td>" +
          fmt(row[3]) +
          "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  var _budgetChartInstance = null;
  var _salaryOpsRadarChartInstance = null;
  var _module4ChartInstance = null;
  var _regionalCommonChartInstance = null;
  var _teachingBudgetChartInstance = null;

  function renderTeachingBudgetChart(baseForm, data) {
    var MODULES_PER_YEAR = 4;
    var onlineAnnual = asNumber(baseForm.avgOnlineLessonCost) * MODULES_PER_YEAR;
    var westSeminarAnnual = asNumber(baseForm.avgSeminarCostWest) * MODULES_PER_YEAR;
    var eastSeminarAnnual = asNumber(baseForm.avgSeminarCostEast) * MODULES_PER_YEAR;
    var fixedOpsAnnual = data.allocations.fixedOpsAnnual;

    var slices = [
      { label: "Online teacher",      value: onlineAnnual,      color: "#4d9e6d" },
      { label: "West seminar",        value: westSeminarAnnual, color: "#3b82f6" },
      { label: "East seminar",        value: eastSeminarAnnual, color: "#f87171" },
      { label: "Office & Operations", value: fixedOpsAnnual,    color: "#d4a64d" },
    ];
    var total = slices.reduce(function (s, x) { return s + x.value; }, 0);

    if (_teachingBudgetChartInstance) {
      _teachingBudgetChartInstance.destroy();
      _teachingBudgetChartInstance = null;
    }

    var canvas = $("teachingBudgetChart");
    if (!canvas) { return; }

    _teachingBudgetChartInstance = new Chart(canvas.getContext("2d"), {
      type: "doughnut",
      data: {
        labels: slices.map(function (s) { return s.label; }),
        datasets: [{
          data: slices.map(function (s) { return s.value; }),
          backgroundColor: slices.map(function (s) { return s.color; }),
          hoverBackgroundColor: slices.map(function (s) { return s.color + "cc"; }),
          borderColor: "#fff",
          borderWidth: 3,
          hoverOffset: 10,
        }],
      },
      options: {
        responsive: true,
        cutout: "62%",
        animation: { animateScale: true, duration: 700 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (context) {
                var val = context.parsed;
                var pct = total > 0 ? ((val / total) * 100).toFixed(1) : "0.0";
                return " " + context.label + ": " + euro.format(val) + "  (" + pct + "%)";
              },
            },
          },
        },
      },
    });

    var legendEl = $("teachingBudgetLegend");
    if (legendEl) {
      legendEl.innerHTML = slices
        .map(function (s) {
          var pct = total > 0 ? ((s.value / total) * 100).toFixed(1) : "0.0";
          return '<div class="chart-legend-item">' +
            '<span class="chart-legend-dot" style="background:' + s.color + '"></span>' +
            '<span class="chart-legend-label">' + s.label + '</span>' +
            '<span class="chart-legend-pct">' + pct + '%</span>' +
            '<span class="chart-legend-eur">' + euro.format(s.value) + '</span>' +
            '</div>';
        })
        .join("");
    }
  }

  function renderBudgetChart(data) {
    var alloc = data.allocations;
    var total = alloc.fixedSalaryAnnual + alloc.fixedOpsAnnual + alloc.lessonsAnnual +
      alloc.extraHoursBudgetAnnual + alloc.reinvestAnnual;

    var slices = [
      { label: "Staff Salaries",        value: alloc.fixedSalaryAnnual,      color: "#2e6f40" },
      { label: "Office & Operations",   value: alloc.fixedOpsAnnual,         color: "#d4a64d" },
      { label: "Teaching & Seminars",   value: alloc.lessonsAnnual,          color: "#5a9e72" },
      { label: "Extra Work Hours",      value: alloc.extraHoursBudgetAnnual, color: "#829dc0" },
      { label: "Growth Fund + Fixed Costs", value: alloc.reinvestAnnual,      color: "#c4845a" },
    ];

    if (_budgetChartInstance) {
      _budgetChartInstance.destroy();
      _budgetChartInstance = null;
    }

    var ctx = $("budgetChart").getContext("2d");
    _budgetChartInstance = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: slices.map(function (s) { return s.label; }),
        datasets: [{
          data: slices.map(function (s) { return s.value; }),
          backgroundColor: slices.map(function (s) { return s.color; }),
          hoverBackgroundColor: slices.map(function (s) { return s.color + "cc"; }),
          borderColor: "#fff",
          borderWidth: 3,
          hoverOffset: 10,
        }],
      },
      options: {
        responsive: true,
        cutout: "62%",
        animation: { animateScale: true, duration: 700 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (context) {
                var val = context.parsed;
                var pct = total > 0 ? ((val / total) * 100).toFixed(1) : "0.0";
                return " " + context.label + ": " + euro.format(val) + "  (" + pct + "%)";
              },
            },
          },
        },
      },
    });

    var legendEl = $("budgetChartLegend");
    legendEl.innerHTML = slices
      .map(function (s) {
        var pct = total > 0 ? ((s.value / total) * 100).toFixed(1) : "0.0";
        return (
          '<div class="chart-legend-item">' +
          '<span class="chart-legend-dot" style="background:' + s.color + '"></span>' +
          '<span class="chart-legend-label">' + s.label + '</span>' +
          '<span class="chart-legend-pct">' + pct + '%</span>' +
          '<span class="chart-legend-eur">' + euro.format(s.value) + '</span>' +
          '</div>'
        );
      })
      .join("");
  }

  function renderSalaryOpsRadarChart(data) {
    var s = data.salaries;
    var e = data.extra;
    var totalRevenue = data.revenues.revenueTotalAnnual || 1;
    var westRevenue = data.revenues.revenueWestAnnual;
    var eastRevenue = data.revenues.revenueEastAnnual;
    var fixedOpsAnnual = data.allocations.fixedOpsAnnual;
    var fixedOpsWest = (fixedOpsAnnual * westRevenue) / totalRevenue;
    var fixedOpsEast = (fixedOpsAnnual * eastRevenue) / totalRevenue;

    var salaryExtraTotal = Math.max(
      data.allocations.fixedSalaryAnnual + data.allocations.extraHoursBudgetAnnual + fixedOpsAnnual,
      1
    );

    var axis = [
      {
        label: "Regular staff salaries",
        west: s.westNormalTotal,
        east: s.eastNormalTotal,
      },
      {
        label: "Leadership salaries",
        west: s.westHeadTotal,
        east: s.eastHeadTotal,
      },
      {
        label: "Operations",
        west: fixedOpsWest,
        east: fixedOpsEast,
      },
      {
        label: "Extra work budget",
        west: e.operationsBudgetWestAnnual,
        east: e.operationsBudgetEastAnnual,
      },
    ];

    var westNormalized = axis.map(function (a) {
      return (a.west / salaryExtraTotal) * 100;
    });
    var eastNormalized = axis.map(function (a) {
      return (a.east / salaryExtraTotal) * 100;
    });

    var allValues = westNormalized.concat(eastNormalized);
    var maxRadarValue = Math.max.apply(null, allValues.concat([5]));
    var radarMax = Math.ceil(maxRadarValue / 5) * 5;
    var radarStep = radarMax <= 25 ? 5 : 10;

    if (_salaryOpsRadarChartInstance) {
      _salaryOpsRadarChartInstance.destroy();
      _salaryOpsRadarChartInstance = null;
    }

    var ctx = $("salaryOpsRadarChart").getContext("2d");
    _salaryOpsRadarChartInstance = new Chart(ctx, {
      type: "radar",
      data: {
        labels: axis.map(function (a) { return a.label; }),
        datasets: [
          {
            label: "West",
            data: westNormalized,
            fill: true,
            backgroundColor: "rgba(37, 79, 125, 0.18)",
            borderColor: "#254f7d",
            pointBackgroundColor: "#254f7d",
            pointBorderColor: "#ffffff",
            pointRadius: 4,
            borderWidth: 2,
          },
          {
            label: "East",
            data: eastNormalized,
            fill: true,
            backgroundColor: "rgba(139, 31, 31, 0.18)",
            borderColor: "#8b1f1f",
            pointBackgroundColor: "#8b1f1f",
            pointBorderColor: "#ffffff",
            pointRadius: 4,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        animation: { duration: 700 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (context) {
                var point = axis[context.dataIndex];
                var raw = context.dataset.label === "West" ? point.west : point.east;
                var pct = ((raw / salaryExtraTotal) * 100).toFixed(2);
                return " " + context.dataset.label + ": " + euro.format(raw) + " (" + pct + "%)";
              },
            },
          },
        },
        scales: {
          r: {
            beginAtZero: true,
            max: radarMax,
            ticks: {
              stepSize: radarStep,
              backdropColor: "transparent",
              callback: function (val) {
                return val + "%";
              },
            },
            angleLines: { color: "#d9e6d6" },
            grid: { color: "#dfead9" },
            pointLabels: { color: "#304132", font: { size: 12 } },
          },
        },
      },
    });

    var valuesEl = $("salaryOpsRadarValues");
    valuesEl.innerHTML =
      '<p class="chart-radar-values-title">Reference: % of total fixed salaries + extra hours budget</p>' +
      axis
      .map(function (a) {
        var westPct = ((a.west / salaryExtraTotal) * 100).toFixed(2);
        var eastPct = ((a.east / salaryExtraTotal) * 100).toFixed(2);
        return (
          '<div class="chart-radar-value-row">' +
          '<p class="chart-radar-axis">' + a.label + '</p>' +
          '<p class="chart-radar-side chart-radar-side-west">West: ' + euro.format(a.west) + ' (' + westPct + '%)</p>' +
          '<p class="chart-radar-side chart-radar-side-east">East: ' + euro.format(a.east) + ' (' + eastPct + '%)</p>' +
          '</div>' +
          ''
        );
      })
      .join("");
  }

  function renderModule4Chart(data) {
    var ts = _lastTeachingSplit || { onlineBudget: 0 };

    var slices = [
      {
        label: "Online teachers",
        value: ts.onlineBudget,
        color: "#4f8a62",
      },
      {
        label: "Operations (common)",
        value: data.allocations.fixedOpsAnnual,
        color: "#4f7a8a",
      },
      {
        label: "Growth Fund + Fixed Costs",
        value: data.allocations.reinvestAnnual,
        color: "#7ea06c",
      },
    ];

    var total = slices.reduce(function (acc, s) { return acc + s.value; }, 0);

    if (_module4ChartInstance) {
      _module4ChartInstance.destroy();
      _module4ChartInstance = null;
    }

    var ctx = $("module4Chart").getContext("2d");
    _module4ChartInstance = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: slices.map(function (s) { return s.label; }),
        datasets: [{
          data: slices.map(function (s) { return s.value; }),
          backgroundColor: slices.map(function (s) { return s.color; }),
          borderColor: "#fff",
          borderWidth: 3,
          hoverOffset: 9,
        }],
      },
      options: {
        responsive: true,
        cutout: "58%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (context) {
                var v = context.parsed;
                var pct = total > 0 ? ((v / total) * 100).toFixed(1) : "0.0";
                return " " + context.label + ": " + euro.format(v) + " (" + pct + "%)";
              },
            },
          },
        },
      },
    });

    var legendEl = $("module4ChartLegend");
    legendEl.innerHTML = slices
      .map(function (s) {
        var pct = total > 0 ? ((s.value / total) * 100).toFixed(1) : "0.0";
        return (
          '<div class="chart-legend-item">' +
          '<span class="chart-legend-dot" style="background:' + s.color + '"></span>' +
          '<span class="chart-legend-label">' + s.label + '</span>' +
          '<span class="chart-legend-pct">' + pct + '%</span>' +
          '<span class="chart-legend-eur">' + euro.format(s.value) + '</span>' +
          '</div>'
        );
      })
      .join("");
  }

  function renderRegionalCommonExpensesChart(data) {
    var ts = _lastTeachingSplit || { onlineBudget: 0, seminarBudget: 0, seminarBudgetWest: 0, seminarBudgetEast: 0 };
    var onlineLessonsAnnual = ts.onlineBudget;
    var seminarsWestAnnual = ts.seminarTeacherCostWest;
    var seminarsEastAnnual = ts.seminarTeacherCostEast;

    var commonBudgetAnnual =
      data.allocations.fixedOpsAnnual + data.allocations.reinvestAnnual + onlineLessonsAnnual;
    var westDedicatedAnnual =
      data.salaries.westAreaTotal + data.extra.operationsBudgetWestAnnual + seminarsWestAnnual;
    var eastDedicatedAnnual =
      data.salaries.eastAreaTotal + data.extra.operationsBudgetEastAnnual + seminarsEastAnnual;

    var slices = [
      {
        label: "Common budget",
        value: commonBudgetAnnual,
        color: "#6c8f62",
      },
      {
        label: "West dedicated",
        value: westDedicatedAnnual,
        color: "#2c6ea3",
      },
      {
        label: "East dedicated",
        value: eastDedicatedAnnual,
        color: "#b34747",
      },
    ];

    var total = slices.reduce(function (acc, s) { return acc + s.value; }, 0);

    if (_regionalCommonChartInstance) {
      _regionalCommonChartInstance.destroy();
      _regionalCommonChartInstance = null;
    }

    var ctx = $("regionalCommonChart").getContext("2d");
    _regionalCommonChartInstance = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: slices.map(function (s) { return s.label; }),
        datasets: [{
          data: slices.map(function (s) { return s.value; }),
          backgroundColor: slices.map(function (s) { return s.color; }),
          borderColor: "#fff",
          borderWidth: 3,
          hoverOffset: 9,
        }],
      },
      options: {
        responsive: true,
        cutout: "58%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (context) {
                var v = context.parsed;
                var pct = total > 0 ? ((v / total) * 100).toFixed(1) : "0.0";
                return " " + context.label + ": " + euro.format(v) + " (" + pct + "%)";
              },
            },
          },
        },
      },
    });

    var legendEl = $("regionalCommonChartLegend");
    legendEl.innerHTML = slices
      .map(function (s) {
        var pct = total > 0 ? ((s.value / total) * 100).toFixed(1) : "0.0";
        return (
          '<div class="chart-legend-item">' +
          '<span class="chart-legend-dot" style="background:' + s.color + '"></span>' +
          '<span class="chart-legend-label">' + s.label + '</span>' +
          '<span class="chart-legend-pct">' + pct + '%</span>' +
          '<span class="chart-legend-eur">' + euro.format(s.value) + '</span>' +
          '</div>'
        );
      })
      .join("");
  }

  function renderAll(data, baseForm) {
    clearError();
    renderTeachingBudgetChart(baseForm, data);
    renderKpi(data);
    renderBudgetChart(data);
    renderSalaryOpsRadarChart(data);
    renderModule4Chart(data);
    renderRegionalCommonExpensesChart(data);
    renderPeriodTable(data);
    renderSalaryBreakdown(data);
    renderExtraBreakdown(data);
    $("results").classList.remove("hidden");
  }

  function applyDefaults() {
    setFormFromConfig(defaults);
  }

  function exportConfigToFile() {
    const payload = buildExportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });

    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-");

    link.href = url;
    link.download = "business-model-config-" + stamp + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function importConfigFromFile(file) {
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = function (event) {
      try {
        const importedConfig = parseImportedConfigText(String(event.target.result || ""));
        setFormFromConfig(importedConfig);
        saveCurrentConfig();
        clearError();
        $("results").classList.add("hidden");
      } catch (error) {
        showError(error.message || "Unable to import the selected JSON configuration.");
      }
    };

    reader.onerror = function () {
      showError("Unable to read the selected file.");
    };

    reader.readAsText(file);
  }

  function wireEvents() {
    document.querySelectorAll(".period-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setActivePeriod(btn.dataset.period);
      });
    });

    const persistAfterUpdate = function () {
      updateAllGroupBadges();
      saveCurrentConfig();
    };

    document.querySelectorAll('input[type="number"], input[type="range"]').forEach(function (input) {
      input.addEventListener("input", persistAfterUpdate);
    });

    document.querySelectorAll('input[name="salaryAreaMode"]').forEach(function (radio) {
      radio.addEventListener("change", persistAfterUpdate);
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

        applyDerivedLessonsPct();

        var baseForm = readForm();

        var ts = null;
        var teachingError = null;
        try {
          ts = computeTeachingAutoSplit(baseForm);
        } catch (e) {
          teachingError = e.message;
          ts = { onlineLessonsPct: 50, seminarsPct: 50, onlineTeachingPct: 50, onlineOrgPct: 50,
                 seminarTeachingPct: 50, seminarOrgPct: 50 };
        }

        _lastTeachingSplit = ts;

        var enrichedForm = Object.assign({}, baseForm, {
          onlineLessonsPct: ts.onlineLessonsPct,
          seminarsPct: ts.seminarsPct,
          onlineTeachingPct: ts.onlineTeachingPct,
          onlineOrgPct: ts.onlineOrgPct,
          seminarTeachingPct: ts.seminarTeachingPct,
          seminarOrgPct: ts.seminarOrgPct,
        });

        var data = window.BusinessCalc.computeSimulation(enrichedForm);
        renderAll(data, baseForm);
      } catch (error) {
        showError(error.message || "Error while running the simulation");
      }
    });

    $("resetBtn").addEventListener("click", function () {
      applyDefaults();
      saveCurrentConfig();
      clearError();
      $("results").classList.add("hidden");
    });

    $("exportBtn").addEventListener("click", function () {
      exportConfigToFile();
    });

    $("importBtn").addEventListener("click", function () {
      $("importFileInput").click();
    });

    $("importFileInput").addEventListener("change", function (event) {
      const selectedFile = event.target.files && event.target.files[0];
      importConfigFromFile(selectedFile);
      event.target.value = "";
    });
  }

  if (!loadSavedConfig()) {
    applyDefaults();
  }
  wireEvents();
  saveCurrentConfig();
})();
