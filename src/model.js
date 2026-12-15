// Every number here is an illustrative assumption. None is a causal estimate.
export const COMMON = Object.freeze({ sleep: 56, school: 35, study: 10, personal: 21, schoolDays: 5 });

export const BASE_STUDENTS = Object.freeze({
  ari: { name: 'Ari', income: 4500, housing: 1650, essentials: 2150, transport: 250, commute: 20, responsibilities: 8, work: 4, support: 30, lab: true, advisor: true },
  sam: { name: 'Sam', income: 3400, housing: 1450, essentials: 1700, transport: 180, commute: 55, responsibilities: 12, work: 8, support: 5, lab: false, advisor: false }
});

export const HOUSING_CHOICES = Object.freeze({
  current: { housing: 1450, commute: 55 },
  near: { housing: 1750, commute: 25 },
  far: { housing: 1250, commute: 70 }
});

export const OPPORTUNITIES = Object.freeze([
  { id: 'lab', title: 'Design lab', subtitle: 'Build with a team after school', hours: 4, fee: 10, resource: 'lab', resourceLabel: 'an open school lab' },
  { id: 'mentor', title: 'Mentor meeting', subtitle: 'Talk through a project idea', hours: 2, fee: 0, resource: 'advisor', resourceLabel: 'an available advisor' },
  { id: 'workshop', title: 'Weekend workshop', subtitle: 'A community class across town', hours: 6, fee: 25, resource: null, resourceLabel: null }
]);

export const BASE_POLICY = Object.freeze({
  budget: 5,
  housing: { cost: 3, rentReduction: 100, months: 24 },
  transit: { cost: 2, commuteReduction: 15, transportReduction: 40, months: 12 },
  school: { cost: 3, months: 12 }
});

export function cloneInitialState() {
  return {
    students: structuredClone(BASE_STUDENTS),
    policy: structuredClone(BASE_POLICY),
    selectedPolicies: [],
    horizon: 'later',
    housingChoice: 'current',
    selectedOpportunity: 'lab',
    activePolicy: null
  };
}

export function weeklyTime(student, common = COMMON) {
  const fixed = common.sleep + common.school + common.study + common.personal;
  const commute = (student.commute / 60) * 2 * common.schoolDays;
  const demands = student.responsibilities + student.work + commute;
  const raw = 168 - fixed - demands;
  return { fixed, commute, demands, flexible: Math.max(0, raw), overflow: Math.max(0, -raw) };
}

export function householdLedger(student) {
  const cushion = student.income - student.housing - student.essentials - student.transport;
  const housingShare = student.income > 0 ? (student.housing / student.income) * 100 : 0;
  return { cushion, housingShare };
}

export function opportunityCheck(student, opportunity, common = COMMON) {
  const hours = weeklyTime(student, common).flexible;
  const reasons = [];
  if (hours < opportunity.hours) reasons.push(`needs ${opportunity.hours} hours; ${hours.toFixed(1)} are free`);
  if (student.support < opportunity.fee) reasons.push(`needs $${opportunity.fee}; $${student.support} is available`);
  if (opportunity.resource && !student[opportunity.resource]) reasons.push(`needs ${opportunity.resourceLabel}`);
  return { possible: reasons.length === 0, reasons, hoursLeft: hours - opportunity.hours, moneyLeft: student.support - opportunity.fee };
}

export function policyCost(selected, policy = BASE_POLICY) {
  return selected.reduce((sum, id) => sum + policy[id].cost, 0);
}

// Policies affect Sam's scenario only, after the stated rollout. The effect sizes are hypotheses.
export function withPolicies(student, selected, policy = BASE_POLICY, horizon = 'later') {
  const result = { ...student };
  if (horizon !== 'later') return result;
  if (selected.includes('housing')) result.housing = Math.max(0, result.housing - policy.housing.rentReduction);
  if (selected.includes('transit')) {
    result.commute = Math.max(0, result.commute - policy.transit.commuteReduction);
    result.transport = Math.max(0, result.transport - policy.transit.transportReduction);
  }
  if (selected.includes('school')) { result.lab = true; result.advisor = true; }
  return result;
}

export function formatMoney(value) {
  const sign = value < 0 ? '−' : '';
  return `${sign}$${Math.abs(Math.round(value)).toLocaleString('en-US')}`;
}

export function formatHours(value) { return `${value.toFixed(1)} hr`; }
