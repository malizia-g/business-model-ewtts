(function () {
  const MODULES_PER_YEAR = 4;
  const MONTHS_PER_YEAR = 12;
  const MONTHS_PER_MODULE = 4;

  function toNumber(value, fieldName) {
    const n = Number(value);
    if (!Number.isFinite(n)) {
      throw new Error("Invalid value for: " + fieldName);
    }
    return n;
  }

  function assertRangePercent(value, fieldName) {
    if (value < 0 || value > 100) {
      throw new Error(fieldName + " must be between 0 and 100");
    }
  }

  function assertNonNegative(value, fieldName) {
    if (value < 0) {
      throw new Error(fieldName + " cannot be negative");
    }
  }

  function annualToPeriods(amountAnnual) {
    return {
      annual: amountAnnual,
      module: amountAnnual / (MONTHS_PER_YEAR / MONTHS_PER_MODULE),
      monthly: amountAnnual / MONTHS_PER_YEAR,
    };
  }

  function computeRevenues(inputs) {
    const studentsEast = toNumber(inputs.studentsEast, "East students");
    const studentsWest = toNumber(inputs.studentsWest, "West students");
    const priceEast = toNumber(inputs.priceEast, "East price");
    const priceWest = toNumber(inputs.priceWest, "West price");

    assertNonNegative(studentsEast, "East students");
    assertNonNegative(studentsWest, "West students");
    assertNonNegative(priceEast, "East price");
    assertNonNegative(priceWest, "West price");

    const revenueEastAnnual = studentsEast * priceEast * MODULES_PER_YEAR;
    const revenueWestAnnual = studentsWest * priceWest * MODULES_PER_YEAR;

    return {
      revenueEastAnnual,
      revenueWestAnnual,
      revenueTotalAnnual: revenueEastAnnual + revenueWestAnnual,
    };
  }

  function computeAllocations(inputs, revenues) {
    const fixedSalaryPct = toNumber(inputs.fixedSalaryPct, "% fixed salaries");
    const fixedOpsPct = toNumber(inputs.fixedOpsPct, "% fixed operating costs");
    const lessonsPct = toNumber(inputs.lessonsPct, "% lessons");
    const extraHoursPct = toNumber(inputs.extraHoursPct, "% extra hours");
    const reinvestPct = toNumber(inputs.reinvestPct, "% reinvestment");

    assertRangePercent(fixedSalaryPct, "% fixed salaries");
    assertRangePercent(fixedOpsPct, "% fixed operating costs");
    assertRangePercent(lessonsPct, "% lessons");
    assertRangePercent(extraHoursPct, "% extra hours");
    assertRangePercent(reinvestPct, "% reinvestment");

    const totalPct = fixedSalaryPct + fixedOpsPct + lessonsPct + extraHoursPct + reinvestPct;
    if (Math.abs(totalPct - 100) > 0.0001) {
      throw new Error("Global allocation percentages must total exactly 100%");
    }

    const total = revenues.revenueTotalAnnual;

    return {
      fixedSalaryAnnual: (total * fixedSalaryPct) / 100,
      fixedOpsAnnual: (total * fixedOpsPct) / 100,
      lessonsAnnual: (total * lessonsPct) / 100,
      extraHoursBudgetAnnual: (total * extraHoursPct) / 100,
      reinvestAnnual: (total * reinvestPct) / 100,
      effectiveReinvestPct: reinvestPct,
      residualPct: 0,
    };
  }

  function computeLessonsBreakdown(inputs, lessonsAnnual) {
    const onlineLessonsPct = toNumber(inputs.onlineLessonsPct, "% online lessons");
    const seminarsPct = toNumber(inputs.seminarsPct, "% seminars");
    const onlineTeachingPct = toNumber(inputs.onlineTeachingPct, "% online teaching");
    const onlineOrgPct = toNumber(inputs.onlineOrgPct, "% online organization");
    const seminarTeachingPct = toNumber(inputs.seminarTeachingPct, "% seminar teaching");
    const seminarOrgPct = toNumber(inputs.seminarOrgPct, "% seminar organization");

    assertRangePercent(onlineLessonsPct, "% online lessons");
    assertRangePercent(seminarsPct, "% seminars");
    assertRangePercent(onlineTeachingPct, "% online teaching");
    assertRangePercent(onlineOrgPct, "% online organization");
    assertRangePercent(seminarTeachingPct, "% seminar teaching");
    assertRangePercent(seminarOrgPct, "% seminar organization");

    if (Math.abs(onlineLessonsPct + seminarsPct - 100) > 0.0001) {
      throw new Error("Online lessons + seminars percentages must total 100%");
    }

    if (Math.abs(onlineTeachingPct + onlineOrgPct - 100) > 0.0001) {
      throw new Error("Online teaching + organization percentages must total 100%");
    }

    if (Math.abs(seminarTeachingPct + seminarOrgPct - 100) > 0.0001) {
      throw new Error("Seminar teaching + organization percentages must total 100%");
    }

    const onlineLessonsAnnual = (lessonsAnnual * onlineLessonsPct) / 100;
    const seminarsAnnual = (lessonsAnnual * seminarsPct) / 100;

    const lessonsTeacherAnnual =
      (onlineLessonsAnnual * onlineTeachingPct) / 100 +
      (seminarsAnnual * seminarTeachingPct) / 100;
    const lessonsOrgAnnual =
      (onlineLessonsAnnual * onlineOrgPct) / 100 +
      (seminarsAnnual * seminarOrgPct) / 100;

    return {
      lessonsTeacherAnnual,
      lessonsOrgAnnual,
    };
  }

  function computeSalaryBreakdown(inputs, fixedSalaryAnnual) {
    const normalEastCount = toNumber(inputs.normalEastCount, "No. normal East");
    const headEastCount = toNumber(inputs.headEastCount, "No. headmaster East");
    const normalWestCount = toNumber(inputs.normalWestCount, "No. normal West");
    const headWestCount = toNumber(inputs.headWestCount, "No. headmaster West");

    const salaryAreaEastPct = toNumber(inputs.salaryAreaEastPct, "% East area");
    const salaryAreaWestPct = toNumber(inputs.salaryAreaWestPct, "% West area");
    const salaryRoleNormalEastPct = toNumber(inputs.salaryRoleNormalEastPct, "% normal role East");
    const salaryRoleHeadEastPct = toNumber(inputs.salaryRoleHeadEastPct, "% headmaster role East");
    const salaryRoleNormalWestPct = toNumber(inputs.salaryRoleNormalWestPct, "% normal role West");
    const salaryRoleHeadWestPct = toNumber(inputs.salaryRoleHeadWestPct, "% headmaster role West");

    [
      [normalEastCount, "No. normal East"],
      [headEastCount, "No. headmaster East"],
      [normalWestCount, "No. normal West"],
      [headWestCount, "No. headmaster West"],
    ].forEach(([value, name]) => assertNonNegative(value, name));

    assertRangePercent(salaryAreaEastPct, "% East area");
    assertRangePercent(salaryAreaWestPct, "% West area");
    assertRangePercent(salaryRoleNormalEastPct, "% normal role East");
    assertRangePercent(salaryRoleHeadEastPct, "% headmaster role East");
    assertRangePercent(salaryRoleNormalWestPct, "% normal role West");
    assertRangePercent(salaryRoleHeadWestPct, "% headmaster role West");

    if (Math.abs(salaryAreaEastPct + salaryAreaWestPct - 100) > 0.0001) {
      throw new Error("Salary area percentages East + West must total 100%");
    }

    if (Math.abs(salaryRoleNormalEastPct + salaryRoleHeadEastPct - 100) > 0.0001) {
      throw new Error("Salary role percentages East normal + headmaster must total 100%");
    }

    if (Math.abs(salaryRoleNormalWestPct + salaryRoleHeadWestPct - 100) > 0.0001) {
      throw new Error("Salary role percentages West normal + headmaster must total 100%");
    }

    const eastAreaTotal = (fixedSalaryAnnual * salaryAreaEastPct) / 100;
    const westAreaTotal = (fixedSalaryAnnual * salaryAreaWestPct) / 100;

    const eastNormalTotal = (eastAreaTotal * salaryRoleNormalEastPct) / 100;
    const eastHeadTotal = (eastAreaTotal * salaryRoleHeadEastPct) / 100;
    const westNormalTotal = (westAreaTotal * salaryRoleNormalWestPct) / 100;
    const westHeadTotal = (westAreaTotal * salaryRoleHeadWestPct) / 100;

    return {
      eastAreaTotal,
      westAreaTotal,
      eastNormalTotal,
      eastHeadTotal,
      westNormalTotal,
      westHeadTotal,
      eastNormalPerPerson: normalEastCount > 0 ? eastNormalTotal / normalEastCount : 0,
      eastHeadPerPerson: headEastCount > 0 ? eastHeadTotal / headEastCount : 0,
      westNormalPerPerson: normalWestCount > 0 ? westNormalTotal / normalWestCount : 0,
      westHeadPerPerson: headWestCount > 0 ? westHeadTotal / headWestCount : 0,
    };
  }

  function computeExtraHours(inputs, extraHoursBudgetAnnual, revenues) {
    const hourlyRateWest = toNumber(inputs.hourlyRateWest, "Hourly rate West");
    const hourlyRateEast = toNumber(inputs.hourlyRateEast, "Hourly rate East");

    assertNonNegative(hourlyRateWest, "Hourly rate West");
    assertNonNegative(hourlyRateEast, "Hourly rate East");

    const totalRevenue = revenues.revenueTotalAnnual;
    const operationsBudgetWestAnnual =
      totalRevenue > 0 ? (extraHoursBudgetAnnual * revenues.revenueWestAnnual) / totalRevenue : extraHoursBudgetAnnual / 2;
    const operationsBudgetEastAnnual =
      totalRevenue > 0 ? (extraHoursBudgetAnnual * revenues.revenueEastAnnual) / totalRevenue : extraHoursBudgetAnnual / 2;

    const availableHoursWestAnnual =
      hourlyRateWest > 0 ? operationsBudgetWestAnnual / hourlyRateWest : 0;
    const availableHoursEastAnnual =
      hourlyRateEast > 0 ? operationsBudgetEastAnnual / hourlyRateEast : 0;

    return {
      hourlyRateWest,
      hourlyRateEast,
      operationsBudgetWestAnnual,
      operationsBudgetEastAnnual,
      availableHoursWestAnnual,
      availableHoursEastAnnual,
      availableHoursAnnual: availableHoursWestAnnual + availableHoursEastAnnual,
      schoolOperationsBudgetAnnual: extraHoursBudgetAnnual,
    };
  }

  function computeSimulation(inputs) {
    const revenues = computeRevenues(inputs);
    const allocations = computeAllocations(inputs, revenues);
    const lessons = computeLessonsBreakdown(inputs, allocations.lessonsAnnual);
    const salaries = computeSalaryBreakdown(inputs, allocations.fixedSalaryAnnual);
    const extra = computeExtraHours(inputs, allocations.extraHoursBudgetAnnual, revenues);

    return {
      revenues,
      allocations,
      lessons,
      salaries,
      extra,
      periods: {
        revenueTotal: annualToPeriods(revenues.revenueTotalAnnual),
        revenueEast: annualToPeriods(revenues.revenueEastAnnual),
        revenueWest: annualToPeriods(revenues.revenueWestAnnual),
        fixedSalary: annualToPeriods(allocations.fixedSalaryAnnual),
        fixedOps: annualToPeriods(allocations.fixedOpsAnnual),
        lessons: annualToPeriods(allocations.lessonsAnnual),
        lessonsTeacher: annualToPeriods(lessons.lessonsTeacherAnnual),
        lessonsOrg: annualToPeriods(lessons.lessonsOrgAnnual),
        extraHoursBudget: annualToPeriods(allocations.extraHoursBudgetAnnual),
        reinvest: annualToPeriods(allocations.reinvestAnnual),
      },
    };
  }

  window.BusinessCalc = {
    computeSimulation,
  };
})();
