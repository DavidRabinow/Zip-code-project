import { COMMON, HOUSING_CHOICES, OPPORTUNITIES, cloneInitialState, weeklyTime, householdLedger, opportunityCheck, policyCost, withPolicies, formatMoney } from './model.js';

let state = cloneInitialState();
state.horizon = 'now';
let step = 'home';
let prediction = null;
let policyMessage = '';
const $ = selector => document.querySelector(selector);
const homeOrder = ['far', 'current', 'near'];
const homeNames = { far: 'farther away', current: 'in the middle', near: 'closer to school' };
const policyCards = {
  housing: { title: 'More homes', detail: p => `Suppose rent falls ${formatMoney(p.rentReduction)} / month`, note: 'Takes time to build' },
  transit: { title: 'Better bus', detail: p => `Suppose each trip saves ${p.commuteReduction} min`, note: 'Only helps this route' },
  school: { title: 'More school places', detail: () => 'Suppose lab + advisor open', note: 'Needs staff and space' }
};

function shownSam() {
  return step === 'policies' ? withPolicies(state.students.sam, state.selectedPolicies, state.policy, state.horizon) : state.students.sam;
}

function renderHome() {
  const choice = state.housingChoice;
  $('#home-name').textContent = choice ? homeNames[choice] : 'with a custom trip';
  $('#home-range').value = choice ? homeOrder.indexOf(choice) : 1;
  document.querySelectorAll('[data-home]').forEach(button => button.classList.toggle('active', button.dataset.home === choice));
  const sam = state.students.sam;
  const base = HOUSING_CHOICES.current;
  const rentDifference = sam.housing - base.housing;
  const tripDifference = sam.commute - base.commute;
  let message = 'At the middle home, Sam pays $1,450 each month and travels 55 minutes each way.';
  if (choice !== 'current') {
    const rentWord = rentDifference > 0 ? `${formatMoney(rentDifference)} more rent` : `${formatMoney(-rentDifference)} less rent`;
    const tripWord = tripDifference > 0 ? `${tripDifference} more minutes each way` : `${-tripDifference} fewer minutes each way`;
    message = `This place means <strong>${rentWord}</strong> and <strong>${tripWord}</strong> than the middle home. Sam's ability did not change.`;
  }
  $('#home-lesson').innerHTML = message;
  $('#predict-feedback').textContent = prediction ? prediction === 'trip' ? 'Yes. The trip and rent change in this example. Sam’s talent does not.' : 'Look again: moving home changes the trip and rent here, not Sam’s talent.' : 'Choose a guess.';
  document.querySelectorAll('[data-predict]').forEach(button => button.classList.toggle('active', button.dataset.predict === prediction));
}

function renderTime() {
  const sam = state.students.sam;
  $('#commute-range').value = Math.max(10, Math.min(90, sam.commute));
  $('#work-range').value = sam.work;
  $('#commute-value').textContent = `${sam.commute} min`;
  $('#work-value').textContent = `${sam.work} hr / week`;
  const tripHours = weeklyTime(sam).commute;
  $('#time-lesson').innerHTML = `That trip uses <strong>${tripHours.toFixed(1)} hours each week</strong>. Add ${sam.work} hours of paid work, and Sam has <strong>${weeklyTime(sam).flexible.toFixed(1)} free hours</strong> left. This is a simple weekly clock, not a judgment about work.`;
}

function renderActivities() {
  const op = OPPORTUNITIES.find(item => item.id === state.selectedOpportunity);
  const sam = state.students.sam;
  $('#activity-options').innerHTML = OPPORTUNITIES.map(item => `<button type="button" data-activity="${item.id}" class="${item.id === op.id ? 'active' : ''}" aria-pressed="${item.id === op.id}"><span>${item.title}</span><small>${item.hours} hr · $${item.fee} / week</small></button>`).join('');
  $('#support-range').value = sam.support;
  $('#support-value').textContent = `${formatMoney(sam.support)} / week`;
  const switchButton = $('#lab-toggle');
  if (op.resource) {
    const isOpen = sam[op.resource];
    switchButton.hidden = false;
    switchButton.dataset.resource = op.resource;
    switchButton.setAttribute('aria-pressed', String(isOpen));
    switchButton.innerHTML = `${op.resource === 'lab' ? 'School lab' : 'Advisor'}: ${isOpen ? 'open' : 'not available'} <span>Change ↗</span>`;
  } else switchButton.hidden = true;
  const check = opportunityCheck(sam, op);
  const missing = [];
  if (weeklyTime(sam).flexible < op.hours) missing.push('more time');
  if (sam.support < op.fee) missing.push(`${formatMoney(op.fee - sam.support)} more support`);
  if (op.resource && !sam[op.resource]) missing.push(op.resource === 'lab' ? 'a lab place' : 'an advisor');
  $('#access-lesson').innerHTML = check.possible ? `<strong>Sam can try ${op.title.toLowerCase()}</strong> in this small model. Having a place does not guarantee success.` : `<strong>Not yet.</strong> Sam needs ${missing.join(', ')}. Change a control and see what remains.`;
}

function renderPolicies() {
  $('#policy-title').textContent = `You have ${state.policy.budget} budget points.`;
  $('#policy-options').innerHTML = Object.entries(policyCards).map(([id, info]) => `<button type="button" data-policy="${id}" class="${state.selectedPolicies.includes(id) ? 'active' : ''}" aria-pressed="${state.selectedPolicies.includes(id)}"><span><strong>${info.title}</strong><small>${info.detail(state.policy[id])} · ${info.note}</small></span><b>${state.policy[id].cost} pts ${state.selectedPolicies.includes(id) ? '✓' : '+'}</b></button>`).join('');
  const used = policyCost(state.selectedPolicies, state.policy);
  $('#budget-used').textContent = `${used} / ${state.policy.budget}`;
  $('#budget-bar-fill').style.width = `${state.policy.budget ? Math.min(100, used / state.policy.budget * 100) : 0}%`;
  document.querySelectorAll('[data-horizon]').forEach(button => button.classList.toggle('active', button.dataset.horizon === state.horizon));
  const defaultMessage = state.selectedPolicies.length ? state.horizon === 'now' ? 'Today, nothing has arrived yet. Try “After changes arrive.”' : 'These are “what if” effects, not promises. Some changes may still leave an activity out of reach.' : 'Choose one or two changes. The points cannot cover all three.';
  $('#policy-lesson').textContent = policyMessage || defaultMessage;
}

function renderResults() {
  const ari = state.students.ari;
  const sam = shownSam();
  const aTime = weeklyTime(ari).flexible;
  const sTime = weeklyTime(sam).flexible;
  const aMoney = householdLedger(ari).cushion;
  const sMoney = householdLedger(sam).cushion;
  const op = OPPORTUNITIES.find(item => item.id === state.selectedOpportunity);
  const aCan = opportunityCheck(ari, op).possible;
  const sCan = opportunityCheck(sam, op).possible;
  $('#ari-trip').textContent = `${ari.commute} min`;
  $('#sam-trip').textContent = `${sam.commute} min`;
  $('#ari-time').textContent = `${aTime.toFixed(1)} hr`;
  $('#sam-time').textContent = `${sTime.toFixed(1)} hr`;
  $('#ari-money').textContent = formatMoney(aMoney);
  $('#sam-money').textContent = formatMoney(sMoney);
  $('#activity-name').textContent = op.title;
  $('#ari-activity').textContent = aCan ? 'Can try' : 'Not yet';
  $('#sam-activity').textContent = sCan ? 'Can try' : 'Not yet';
  $('#ari-bar').style.width = `${Math.min(100, aTime / 40 * 100)}%`;
  $('#sam-bar').style.width = `${Math.min(100, sTime / 40 * 100)}%`;
  $('#mobile-time').textContent = `${sTime.toFixed(1)} free hr`;
  $('#mobile-money').textContent = `${formatMoney(sMoney)} left`;
  $('#mobile-access').textContent = `${op.title}: ${sCan ? 'yes' : 'no'}`;
  const explanations = {
    home: 'The address changes Sam’s rent and school trip here. It does not change Sam’s ability or automatically change family support.',
    time: 'A longer trip or more work uses hours that cannot also go to an activity. The model does not say how Sam chooses to spend free time.',
    access: sCan ? `Sam has enough time, support, and school access to try ${op.title.toLowerCase()}.` : `Sam cannot try ${op.title.toLowerCase()} yet under these example rules. The box on the left shows what is missing.`,
    policies: state.horizon === 'now' ? 'Selected changes have not arrived today.' : 'This shows the assumed effects after rollout. It is not a forecast for a real place.'
  };
  $('#result-why').textContent = explanations[step];
}

const studentFields = [
  ['income','Monthly income after tax ($)'],['housing','Monthly housing ($)'],['essentials','Other essentials ($)'],['transport','Monthly transport ($)'],['commute','One-way trip (min)'],['responsibilities','Home care (hr/week)'],['work','Paid work (hr/week)'],['support','Activity support ($/week)'],['lab','Lab place available'],['advisor','Advisor available']
];
function numberField(label, path, value) { return `<label class="input-field">${label}<input type="number" min="0" max="10000" step="1" data-path="${path}" value="${value}" /></label>`; }
function renderInputs() {
  $('#student-inputs').innerHTML = ['ari','sam'].map(id => `<div class="input-group"><h4>${state.students[id].name}</h4>${studentFields.map(([key,label]) => typeof state.students[id][key] === 'boolean' ? `<label class="input-field">${label}<input type="checkbox" data-path="students.${id}.${key}" ${state.students[id][key] ? 'checked' : ''} /></label>` : numberField(label, `students.${id}.${key}`, state.students[id][key])).join('')}</div>`).join('');
  $('#policy-inputs').innerHTML = `<div class="input-group"><h4>Budget + housing</h4>${numberField('Budget points','policy.budget',state.policy.budget)}${numberField('Housing points','policy.housing.cost',state.policy.housing.cost)}${numberField('Rent reduction ($/month)','policy.housing.rentReduction',state.policy.housing.rentReduction)}${numberField('Housing rollout (months)','policy.housing.months',state.policy.housing.months)}</div><div class="input-group"><h4>Transit + school</h4>${numberField('Transit points','policy.transit.cost',state.policy.transit.cost)}${numberField('Trip reduction (min/way)','policy.transit.commuteReduction',state.policy.transit.commuteReduction)}${numberField('Transport saving ($/month)','policy.transit.transportReduction',state.policy.transit.transportReduction)}${numberField('Transit rollout (months)','policy.transit.months',state.policy.transit.months)}${numberField('School points','policy.school.cost',state.policy.school.cost)}${numberField('School rollout (months)','policy.school.months',state.policy.school.months)}</div>`;
}
function syncInputs() {
  document.querySelectorAll('[data-path]').forEach(input => {
    const value = input.dataset.path.split('.').reduce((object,key) => object[key], state);
    if (input.type === 'checkbox') input.checked = value;
    else if (input !== document.activeElement) input.value = value;
  });
}
function render() { renderHome(); renderTime(); renderActivities(); renderPolicies(); renderResults(); syncInputs(); }
function chooseStep(next) {
  step = next;
  document.querySelectorAll('[data-step]').forEach(button => button.classList.toggle('active', button.dataset.step === next));
  document.querySelectorAll('[data-panel]').forEach(panel => { const active = panel.dataset.panel === next; panel.hidden = !active; panel.classList.toggle('active',active); });
  policyMessage = '';
  render();
}
function setDeep(path,value) { const parts=path.split('.'); let target=state; for (const part of parts.slice(0,-1)) target=target[part]; target[parts.at(-1)]=value; }
function chooseHome(id) { Object.assign(state.students.sam,HOUSING_CHOICES[id]); state.housingChoice=id; render(); }

$('#start').addEventListener('click', () => {
  $('#landing').classList.add('leaving');
  const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 440;
  setTimeout(() => { $('#landing').hidden=true; $('#play').hidden=false; $('#play').scrollIntoView(); $('[data-step="home"]').focus(); }, delay);
});
$('#open-method').addEventListener('click', () => $('#method-dialog').showModal());
$('#close-method').addEventListener('click', () => $('#method-dialog').close());
$('#method-dialog').addEventListener('click', event => { if (event.target === $('#method-dialog')) $('#method-dialog').close(); });
$('#home-range').addEventListener('input', event => chooseHome(homeOrder[Number(event.target.value)]));
$('#commute-range').addEventListener('input', event => { state.students.sam.commute=Number(event.target.value); state.housingChoice=null; render(); });
$('#work-range').addEventListener('input', event => { state.students.sam.work=Number(event.target.value); render(); });
$('#support-range').addEventListener('input', event => { state.students.sam.support=Number(event.target.value); render(); });
$('#lab-toggle').addEventListener('click', event => { const resource=event.currentTarget.dataset.resource; state.students.sam[resource]=!state.students.sam[resource]; render(); });
$('#reset').addEventListener('click', () => { state=cloneInitialState(); state.horizon='now'; prediction=null; policyMessage=''; renderInputs(); render(); });

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.step) { chooseStep(button.dataset.step); return; }
  if (button.dataset.home) { chooseHome(button.dataset.home); return; }
  if (button.dataset.predict) { prediction=button.dataset.predict; renderHome(); return; }
  if (button.dataset.activity) { state.selectedOpportunity=button.dataset.activity; render(); return; }
  if (button.dataset.policy) {
    const id=button.dataset.policy;
    if (state.selectedPolicies.includes(id)) { state.selectedPolicies=state.selectedPolicies.filter(item=>item!==id); policyMessage=''; }
    else if (policyCost([...state.selectedPolicies,id],state.policy) > state.policy.budget) policyMessage=`That would exceed ${state.policy.budget} points. Remove a change first.`;
    else { state.selectedPolicies.push(id); state.horizon='later'; policyMessage=''; }
    render(); return;
  }
  if (button.dataset.horizon) { state.horizon=button.dataset.horizon; policyMessage=''; render(); }
});
document.addEventListener('input', event => {
  const input=event.target.closest('[data-path]');
  if (!input || input.type==='checkbox') return;
  const value=Number(input.value);
  if (!Number.isFinite(value) || value<0) return;
  setDeep(input.dataset.path,value);
  if (input.dataset.path==='students.sam.housing' || input.dataset.path==='students.sam.commute') state.housingChoice=null;
  while (policyCost(state.selectedPolicies,state.policy)>state.policy.budget && state.selectedPolicies.length) state.selectedPolicies.pop();
  render();
});
document.addEventListener('change', event => {
  const input=event.target.closest('input[type="checkbox"][data-path]');
  if (!input) return;
  setDeep(input.dataset.path,input.checked); render();
});
renderInputs(); render();
