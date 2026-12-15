import { BASE_STUDENTS, COMMON, HOUSING_CHOICES, OPPORTUNITIES, cloneInitialState, weeklyTime, householdLedger, opportunityCheck, policyCost, withPolicies, formatMoney, formatHours } from './model.js';

let state = cloneInitialState();
let openingAnswer = null;
let policyAnswer = null;
const $ = (selector) => document.querySelector(selector);
const oneDecimal = (number) => number.toFixed(1);

function renderHero() {
  for (const id of ['ari', 'sam']) {
    const s = state.students[id];
    $(`.${id}-card .student-facts`).innerHTML = `<span>${s.commute} min <small>one-way commute</small></span><span>${formatMoney(s.support)} <small>weekly support</small></span>`;
  }
  if (!openingAnswer) return;
  const ari = weeklyTime(state.students.ari).flexible;
  const sam = weeklyTime(state.students.sam).flexible;
  const actual = Math.abs(ari - sam) < .05 ? 'same' : ari > sam ? 'ari' : 'sam';
  const label = actual === 'same' ? 'about the same' : actual === 'ari' ? 'Ari' : 'Sam';
  $('#opening-feedback').textContent = `${openingAnswer === actual ? 'Yes.' : 'In this version, no.'} ${label} has more flexible time: ${oneDecimal(ari)} versus ${oneDecimal(sam)} hours. Scroll to see why.`;
  document.querySelectorAll('[data-predict]').forEach(button => button.classList.toggle('selected', button.dataset.predict === openingAnswer));
}

function timeCard(student) {
  const t = weeklyTime(student);
  const fixedWidth = (t.fixed / 168) * 100;
  const demandsWidth = (Math.min(t.demands, 168 - t.fixed) / 168) * 100;
  const freeWidth = (t.flexible / 168) * 100;
  return `<article class="time-card"><div class="time-head"><h3>${student.name}'s week</h3><strong>${oneDecimal(t.flexible)} <small>flexible hr</small></strong></div><div class="time-bar" role="img" aria-label="${student.name}: ${oneDecimal(t.fixed)} fixed hours, ${oneDecimal(t.demands)} hours of commute, work, and responsibilities, and ${oneDecimal(t.flexible)} flexible hours"><span class="fixed" style="width:${fixedWidth}%"></span><span class="demands" style="width:${demandsWidth}%"></span><span class="free" style="width:${freeWidth}%"></span></div><div class="bar-key"><span style="--key-color:#aab8b2">Sleep, school, study, care</span><span style="--key-color:#ca603d">Commute + other demands</span><span style="--key-color:#1c786d">Flexible</span></div><p class="time-detail">Commute: ${oneDecimal(t.commute)} hr · Paid work: ${student.work} hr · Home responsibilities: ${student.responsibilities} hr${t.overflow ? ` · ${oneDecimal(t.overflow)} hr over a 168-hour week` : ''}</p></article>`;
}

function renderTime() {
  $('#time-comparison').innerHTML = timeCard(state.students.ari) + timeCard(state.students.sam);
  document.querySelectorAll('[data-commute]').forEach(button => button.classList.toggle('active', Number(button.dataset.commute) === state.students.sam.commute));
}

function ledgerCard(student) {
  const ledger = householdLedger(student);
  return `<article class="ledger-card"><h3>${student.name}'s household</h3><div class="ledger-row"><span>Monthly income after tax</span><strong>${formatMoney(student.income)}</strong></div><div class="ledger-row"><span>Housing + utilities</span><strong>−${formatMoney(student.housing)}</strong></div><div class="ledger-row"><span>Other essentials</span><strong>−${formatMoney(student.essentials)}</strong></div><div class="ledger-row"><span>Transport</span><strong>−${formatMoney(student.transport)}</strong></div><div class="ledger-total"><span>Monthly cushion</span><strong class="${ledger.cushion < 0 ? 'negative' : ''}">${formatMoney(ledger.cushion)}</strong></div><p class="time-detail">Housing is ${oneDecimal(ledger.housingShare)}% of this household's income.</p></article>`;
}

function renderLedger() {
  $('#ledger-comparison').innerHTML = ledgerCard(state.students.ari) + ledgerCard(state.students.sam);
  document.querySelectorAll('[data-housing]').forEach(button => button.classList.toggle('active', button.dataset.housing === state.housingChoice));
  const sam = state.students.sam;
  const cushion = householdLedger(sam).cushion;
  const hours = weeklyTime(sam).flexible;
  $('#housing-takeaway').textContent = `${sam.name}'s selected home leaves ${formatMoney(cushion)} per month after the listed costs and ${oneDecimal(hours)} flexible hours per week. A different address changes both ledgers in this example.`;
}

function renderOpportunities() {
  $('#opportunity-list').innerHTML = OPPORTUNITIES.map(op => `<button type="button" class="opportunity-card ${state.selectedOpportunity === op.id ? 'active' : ''}" data-opportunity="${op.id}" aria-pressed="${state.selectedOpportunity === op.id}"><span><strong>${op.title}</strong><small>${op.subtitle}</small></span><span class="requirements">${op.hours} hr / week · $${op.fee} / week${op.resource ? `<br />Needs ${op.resourceLabel}` : '<br />Open enrollment in this example'}</span><span class="arrow" aria-hidden="true">↗</span></button>`).join('');
  const op = OPPORTUNITIES.find(item => item.id === state.selectedOpportunity);
  $('#opportunity-result').innerHTML = ['ari', 'sam'].map(id => {
    const s = state.students[id];
    const result = opportunityCheck(s, op);
    const explanation = result.possible ? `The listed requirements fit: ${oneDecimal(result.hoursLeft)} flexible hours and ${formatMoney(result.moneyLeft)} of weekly support remain.` : `In this example, ${s.name} ${result.reasons.join('; ')}.`;
    return `<article class="access-card"><h3>${s.name}</h3><span class="status-pill ${result.possible ? '' : 'blocked'}">${result.possible ? 'Possible in this model' : 'Blocked in this model'}</span><p>${explanation}</p></article>`;
  }).join('');
}

const policyInfo = {
  housing: { title: 'Build more homes', type: 'HOUSING SUPPLY', direct: ['money'], summary: p => `Suppose Sam's rent falls by ${formatMoney(p.rentReduction)} per month after new homes are completed.`, constraint: 'Construction takes time; local rent effects are uncertain.' },
  transit: { title: 'Improve a transit route', type: 'PUBLIC TRANSIT', direct: ['time', 'money'], summary: p => `Suppose Sam saves ${p.commuteReduction} minutes each way and ${formatMoney(p.transportReduction)} per month.`, constraint: 'Only helps riders reached by this route; service needs ongoing support.' },
  school: { title: 'Expand school offerings', type: 'SCHOOL FUNDING', direct: ['access'], summary: () => 'Suppose a lab place and an advisor become available to Sam.', constraint: 'Funding needs staff, space, and time; a place does not guarantee participation.' }
};

function renderPolicies() {
  $('#budget-total').textContent = state.policy.budget;
  $('#policy-list').innerHTML = Object.entries(policyInfo).map(([id, info]) => {
    const p = state.policy[id];
    const selected = state.selectedPolicies.includes(id);
    return `<article class="policy-card ${selected ? 'selected' : ''}"><div><span class="policy-type">${info.type}</span><h3>${info.title}</h3><p>${info.summary(p)}</p><small>${p.months} month illustrative rollout · ${info.constraint}</small></div><div class="policy-actions"><span class="policy-cost">${p.cost} <small>points</small></span><button type="button" data-policy="${id}" aria-pressed="${selected}">${selected ? 'Remove −' : 'Test idea +'}</button></div></article>`;
  }).join('');
  const used = policyCost(state.selectedPolicies, state.policy);
  $('#budget-remaining').textContent = `${used} / ${state.policy.budget} points`;
  $('#budget-fill').style.width = `${state.policy.budget > 0 ? Math.min(100, used / state.policy.budget * 100) : 0}%`;
  $('#policy-prompt').textContent = state.activePolicy ? `What changes directly if you test “${policyInfo[state.activePolicy].title}”?` : 'Choose a policy below, then predict what moves first.';
  document.querySelectorAll('[data-policy-predict]').forEach(button => button.classList.toggle('selected', button.dataset.policyPredict === policyAnswer));
}

function renderSandbox() {
  document.querySelectorAll('[data-horizon]').forEach(button => button.classList.toggle('active', button.dataset.horizon === state.horizon));
  const baseSam = state.students.sam;
  const sam = withPolicies(baseSam, state.selectedPolicies, state.policy, state.horizon);
  const op = OPPORTUNITIES.find(item => item.id === state.selectedOpportunity);
  const cards = [state.students.ari, sam].map(student => {
    const t = weeklyTime(student);
    const ledger = householdLedger(student);
    const check = opportunityCheck(student, op);
    const isSam = student.name === 'Sam';
    const baseTime = weeklyTime(baseSam).flexible;
    const baseCushion = householdLedger(baseSam).cushion;
    const timeChange = isSam && state.horizon === 'later' ? t.flexible - baseTime : 0;
    const moneyChange = isSam && state.horizon === 'later' ? ledger.cushion - baseCushion : 0;
    const delta = value => value > .05 ? `<small>+${oneDecimal(value)}</small>` : '';
    return `<article class="sandbox-card"><h3>${student.name}</h3><div class="metric"><span>Flexible time / week</span><strong>${formatHours(t.flexible)} ${delta(timeChange)}</strong></div><div class="metric"><span>Household cushion / month</span><strong class="${ledger.cushion < 0 ? 'negative' : ''}">${formatMoney(ledger.cushion)} ${moneyChange > 0 ? `<small>+${formatMoney(moneyChange)}</small>` : ''}</strong></div><div class="metric"><span>School lab + advisor</span><strong>${student.lab && student.advisor ? 'Both available' : student.lab || student.advisor ? 'One available' : 'Neither available'}</strong></div><p class="opportunity-summary"><strong>${op.title}:</strong> ${check.possible ? 'possible under these requirements' : `blocked — ${check.reasons.join('; ')}`}</p></article>`;
  });
  const timing = state.horizon === 'now' ? 'The policies have not rolled out today, so your current student inputs still apply.' : state.selectedPolicies.length ? 'Only the chosen, assumed policy effects are applied to Sam. Other people and neighborhood-wide effects are outside this model.' : 'No policy selected yet. Add an experiment above or edit the assumptions below.';
  $('#sandbox-result').innerHTML = cards.join('') + `<div class="sandbox-note">${timing}</div>`;
}

const studentFields = [
  ['income','Monthly income after tax ($)'],['housing','Monthly housing ($)'],['essentials','Other essentials ($)'],['transport','Monthly transport ($)'],['commute','One-way commute (min)'],['responsibilities','Home responsibilities (hr/week)'],['work','Paid work (hr/week)'],['support','Activity support ($/week)'],['lab','School lab available'],['advisor','Advisor available']
];
function numberField(label, path, value, max = 10000) { return `<label class="input-field"><span>${label}</span><input type="number" min="0" max="${max}" step="1" value="${value}" data-path="${path}" /></label>`; }
function renderNotebook() {
  $('#student-inputs').innerHTML = ['ari','sam'].map(id => `<div class="input-group"><h3>${state.students[id].name}</h3>${studentFields.map(([key,label]) => typeof state.students[id][key] === 'boolean' ? `<label class="input-field"><span>${label}</span><input type="checkbox" data-path="students.${id}.${key}" ${state.students[id][key] ? 'checked' : ''} /></label>` : numberField(label, `students.${id}.${key}`, state.students[id][key], key === 'commute' ? 180 : 10000)).join('')}</div>`).join('');
  $('#policy-inputs').innerHTML = `<div class="input-group"><h3>Shared budget + housing</h3>${numberField('Budget points','policy.budget',state.policy.budget,30)}${numberField('Housing points','policy.housing.cost',state.policy.housing.cost,30)}${numberField('Assumed rent reduction ($/month)','policy.housing.rentReduction',state.policy.housing.rentReduction,5000)}${numberField('Rollout (months)','policy.housing.months',state.policy.housing.months,120)}</div><div class="input-group"><h3>Transit + school</h3>${numberField('Transit points','policy.transit.cost',state.policy.transit.cost,30)}${numberField('Commute reduction (min/way)','policy.transit.commuteReduction',state.policy.transit.commuteReduction,180)}${numberField('Transport reduction ($/month)','policy.transit.transportReduction',state.policy.transit.transportReduction,5000)}${numberField('Rollout (months)','policy.transit.months',state.policy.transit.months,120)}${numberField('School points','policy.school.cost',state.policy.school.cost,30)}${numberField('School rollout (months)','policy.school.months',state.policy.school.months,120)}</div>`;
}

function syncNotebook() {
  document.querySelectorAll('#model-notebook [data-path]').forEach(input => {
    const value = input.dataset.path.split('.').reduce((object, key) => object[key], state);
    if (input.type === 'checkbox') input.checked = value;
    else if (input !== document.activeElement) input.value = value;
  });
}

function renderAll({ notebook = false } = {}) {
  renderHero(); renderTime(); renderLedger(); renderOpportunities(); renderPolicies(); renderSandbox();
  if (notebook) renderNotebook();
  else syncNotebook();
}

function setDeep(path, value) { const parts = path.split('.'); let target = state; for (const part of parts.slice(0,-1)) target = target[part]; target[parts.at(-1)] = value; }

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.predict) { openingAnswer = button.dataset.predict; renderHero(); return; }
  if (button.dataset.commute) { state.students.sam.commute = Number(button.dataset.commute); state.housingChoice = null; renderAll(); return; }
  if (button.dataset.housing) { Object.assign(state.students.sam, HOUSING_CHOICES[button.dataset.housing]); state.housingChoice = button.dataset.housing; renderAll(); return; }
  if (button.dataset.opportunity) { state.selectedOpportunity = button.dataset.opportunity; renderAll(); return; }
  if (button.dataset.policyPredict) {
    policyAnswer = button.dataset.policyPredict;
    const active = state.activePolicy;
    const good = active && policyInfo[active].direct.includes(policyAnswer);
    $('#policy-feedback').textContent = !active ? 'Choose a policy first.' : `${good ? 'Yes.' : 'Look again.'} ${policyInfo[active].direct.map(x => x === 'access' ? 'school access' : x).join(' and ')} change${policyInfo[active].direct.length > 1 ? '' : 's'} directly in this model. Other outcomes can change only if their requirements are met.`;
    renderPolicies(); return;
  }
  if (button.dataset.policy) {
    const id = button.dataset.policy;
    state.activePolicy = id; policyAnswer = null;
    const selected = state.selectedPolicies.includes(id);
    if (selected) state.selectedPolicies = state.selectedPolicies.filter(item => item !== id);
    else if (policyCost([...state.selectedPolicies,id], state.policy) <= state.policy.budget) state.selectedPolicies.push(id);
    else $('#policy-feedback').textContent = `That combination costs more than ${state.policy.budget} points. Remove an idea or edit the budget.`;
    renderAll();
    if (selected || state.selectedPolicies.includes(id)) $('#policy-feedback').textContent = `Now predict what “${policyInfo[id].title}” changes directly.`;
    return;
  }
  if (button.dataset.horizon) { state.horizon = button.dataset.horizon; renderSandbox(); document.querySelectorAll('[data-horizon]').forEach(item => item.classList.toggle('active', item.dataset.horizon === state.horizon)); return; }
  if (button.id === 'reset-all') { state = cloneInitialState(); openingAnswer = null; policyAnswer = null; $('#opening-feedback').textContent = 'Choose an answer to reveal the calendars.'; $('#policy-feedback').textContent = 'Choose a policy to begin.'; document.querySelectorAll('[data-predict],[data-policy-predict]').forEach(item => item.classList.remove('selected')); renderAll({ notebook: true }); }
});

document.addEventListener('input', event => {
  const input = event.target.closest('[data-path]');
  if (!input || input.type === 'checkbox') return;
  const value = Number(input.value);
  if (!Number.isFinite(value) || value < 0) return;
  setDeep(input.dataset.path, value);
  if (input.dataset.path.startsWith('students.sam.')) state.housingChoice = null;
  // If a cost edit would exceed the budget, remove the last selected policy.
  while (policyCost(state.selectedPolicies, state.policy) > state.policy.budget && state.selectedPolicies.length) state.selectedPolicies.pop();
  renderAll();
});
document.addEventListener('change', event => {
  const input = event.target.closest('input[type="checkbox"][data-path]');
  if (!input) return;
  setDeep(input.dataset.path, input.checked);
  renderAll();
});

renderAll({ notebook: true });
