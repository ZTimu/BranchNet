const $  = s => document.querySelector(s);
const KEY = 'cv.sidebar.v1';

const defaultWork = () => ({
  company:'Borcelle Studio',
  role:'Marketing Manager & Specialist',
  when:'2030 – Present',
  bullets:`Develop and execute comprehensive marketing strategies and campaigns that align with the company's goals and objectives.
Lead, mentor, and manage a high-performing marketing team.
Monitor brand consistency across channels.`
});

const defaultEdu = () => ({
  degree:'Master of Business Management',
  school:'School of Business | Wardiere University',
  when:'2029 – 2031',
  gpa:'3.8 / 4.0'
});

export function init() {
  const form      = $('#cvForm');
  const workList  = $('#cvWorkList');
  const eduList   = $('#cvEduList');

  // Add one default row so preview isn't empty
  addWorkRow(workList, defaultWork());
  addEduRow(eduList, defaultEdu());
  update();

  // Buttons
  $('#addWork').onclick   = () => { addWorkRow(workList); update(); };
  $('#addEdu').onclick    = () => { addEduRow(eduList);  update(); };
  $('#download').onclick  = () => { update(); window.print(); };
  $('#save').onclick      = () => save(form, workList, eduList);
  $('#load').onclick      = () => load(form, workList, eduList);
  $('#clear').onclick     = () => clearAll(form, workList, eduList);

  // Live preview
  form.addEventListener('input', update);

  function addWorkRow(container, data = {company:'',role:'',when:'',bullets:''}){
    const wrap = document.createElement('div');
    wrap.className = 'cv-subcard';
    wrap.innerHTML = `
      <div class="cv-subhead">
        <strong>Job</strong>
        <button type="button" class="cv-btn ghost">Remove</button>
      </div>
      <label><span>Company</span><input value="${esc(data.company)}" data-f="company"></label>
      <label><span>Role / Title</span><input value="${esc(data.role)}" data-f="role"></label>
      <label><span>When</span><input value="${esc(data.when)}" data-f="when" placeholder="2025 – 2029"></label>
      <label><span>Bullets (one per line)</span><textarea rows="4" data-f="bullets">${esc(data.bullets)}</textarea></label>
    `;
    wrap.querySelector('button').onclick = () => { wrap.remove(); update(); };
    container.appendChild(wrap);
  }

  function addEduRow(container, data = {degree:'',school:'',when:'',gpa:''}){
    const wrap = document.createElement('div');
    wrap.className = 'cv-subcard';
    wrap.innerHTML = `
      <div class="cv-subhead">
        <strong>Education</strong>
        <button type="button" class="cv-btn ghost">Remove</button>
      </div>
      <label><span>Degree</span><input value="${esc(data.degree)}" data-f="degree"></label>
      <label><span>School</span><input value="${esc(data.school)}" data-f="school"></label>
      <div class="cv-grid2">
        <label><span>Years</span><input value="${esc(data.when)}" data-f="when" placeholder="2025 – 2029"></label>
        <label><span>GPA</span><input value="${esc(data.gpa)}" data-f="gpa" placeholder="3.8 / 4.0"></label>
      </div>
    `;
    wrap.querySelector('button').onclick = () => { wrap.remove(); update(); };
    container.appendChild(wrap);
  }

  function update(){
    // Header
    $('#v_name').textContent  = (form.name.value || 'YOUR NAME').toUpperCase();
    $('#v_title').textContent = (form.title.value || '').toUpperCase();

  // Contact
$('#v_phone').textContent   = form.phone.value   || '';
$('#v_email').textContent   = form.email.value   || '';
$('#v_address').textContent = form.address.value || '';
$('#v_website').textContent = form.website.value || '';
// Auto-fit contact lines so they stay in one line
fitContactLine($('#v_phone'));
fitContactLine($('#v_email'));
fitContactLine($('#v_address'));
fitContactLine($('#v_website'));



// Tooltips so users can see the full value even if truncated
$('#v_email').title   = form.email.value   || '';
$('#v_address').title = form.address.value || '';
$('#v_website').title = form.website.value || '';


    // Reference
    const rn = form.ref_name.value, rt=form.ref_title.value, rp = form.ref_phone.value, re = form.ref_email.value;
    if (rn || rt||rp || re) {
      $('#v_ref_wrap').style.display = '';
      $('#v_ref').innerHTML =
        `Name: ${esc(rn || '')}<br/>` +
        `Title: ${esc(rt || '')}<br/>` +
        `Phone: ${esc(rp || '')}<br/>` +
        `Email: ${esc(re || '')}`;
    } else {
      $('#v_ref_wrap').style.display = 'none';
    }

    // Profile
    $('#v_profile').textContent = form.profile.value || '';

    // Skills (CSV)
    $('#v_skills').innerHTML = splitCSV(form.skills.value).map(s=>`<li>${esc(s)}</li>`).join('') || '<li>—</li>';

    // Languages (lines)
    $('#v_langs').innerHTML = splitLines(form.languages.value).map(s=>`<li>${esc(s)}</li>`).join('');

    // Work
    const w = [...workList.children].map(wrap => ({
      company: q(wrap,'company'), role: q(wrap,'role'), when: q(wrap,'when'),
      bullets: splitLines(q(wrap,'bullets', true))
    }));
    $('#v_work').innerHTML = w.map(item => `
      <div class="cv-work-item">
        <div class="cv-work-head">
          <div>
            <div class="cv-company">${esc(item.company)}</div>
            <div class="cv-role-line">${esc(item.role)}</div>
          </div>
          <div class="cv-when">${esc(item.when)}</div>
        </div>
        ${item.bullets.length ? `<ul>${item.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>` : ''}
      </div>
    `).join('');

    // Education
    const e = [...eduList.children].map(wrap => ({
      degree: q(wrap,'degree'), school: q(wrap,'school'),
      when: q(wrap,'when'), gpa: q(wrap,'gpa')
    }));
    $('#v_edu').innerHTML = e.map(item => `
      <div class="cv-edu-item">
        <div class="cv-company">${esc(item.degree)}</div>
        <div class="cv-small">${esc(item.school)}</div>
        <div class="cv-small">${esc(item.when)} · GPA: ${esc(item.gpa)}</div>
      </div>
    `).join('');
  }
// Shrinks text to fit in one line by adjusting --cv-contact-size
function fitContactLine(el, startPx = 13, minPx = 10) {
  if (!el) return;
  el.style.setProperty('--cv-contact-size', startPx + 'px');

  // If no width yet, skip
  if (el.clientWidth === 0) return;

  let size = startPx;
  while (size > minPx && el.scrollWidth > el.clientWidth) {
    size -= 0.5;
    el.style.setProperty('--cv-contact-size', size + 'px');
  }
}

  function save(form, workList, eduList){
    const data = new FormData(form);
    const json = Object.fromEntries(data.entries());
    json.work = [...workList.children].map(w => ({
      company:v(w,'company'), role:v(w,'role'), when:v(w,'when'), bullets:v(w,'bullets', true)
    }));
    json.education = [...eduList.children].map(e => ({
      degree:v(e,'degree'), school:v(e,'school'), when:v(e,'when'), gpa:v(e,'gpa')
    }));
    localStorage.setItem(KEY, JSON.stringify(json));
    alert('Saved in this browser.');
  }

  function load(form, workList, eduList){
    const raw = localStorage.getItem(KEY);
    if (!raw) { alert('Nothing saved yet.'); return; }
    const j = JSON.parse(raw);

    // simple fields
    for (const [k,v] of Object.entries(j)) {
      if (['work','education'].includes(k)) continue;
      const el = form.querySelector(`[name="${k}"]`);
      if (el) el.value = v;
    }
    // lists
    workList.innerHTML=''; (j.work||[]).forEach(row => addWorkRow(workList, row));
    eduList.innerHTML='';  (j.education||[]).forEach(row => addEduRow(eduList, row));
    update();
  }

  function clearAll(form, workList, eduList){
    localStorage.removeItem(KEY);
    form.reset();
    workList.innerHTML=''; eduList.innerHTML='';
    addWorkRow(workList); addEduRow(eduList);
    update();
  }

  // tiny helpers bound to a row
  function q(wrap, key, isArea=false){
    const sel = isArea ? 'textarea' : 'input';
    return wrap.querySelector(`[data-f="${key}"]`).value.trim();
  }
  function v(wrap, key, isArea=false){
    return q(wrap, key, isArea);
  }
}

function splitCSV(s){ return (s||'').split(',').map(x=>x.trim()).filter(Boolean); }
function splitLines(s){ return (s||'').split('\n').map(x=>x.trim()).filter(Boolean); }
function esc(s){ return (s||'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
