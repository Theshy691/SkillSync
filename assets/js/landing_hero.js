(() => {
  const picker = document.getElementById('sampleRolePicker');
  if (!picker) return;

  const role = document.getElementById('sampleRoleName');
  const score = document.getElementById('sampleScore');
  const scoreSummary = document.getElementById('sampleScoreSummary');
  const meterFill = document.getElementById('sampleMeterFill');
  const requirements = document.getElementById('sampleRequirements');
  const rows = Array.from(requirements.rows);
  const status = document.getElementById('sampleRoleStatus');
  const samples = {
    fullStack: {
      name: role.textContent,
      skills: rows.map(row => [row.cells[0].textContent, !row.classList.contains('sample-missing')])
    },
    backend: {
      name: 'Backend engineer',
      skills: [['Node.js', true], ['PostgreSQL', true], ['Redis', false], ['Terraform', false]]
    }
  };

  const motion = window.matchMedia?.('(prefers-reduced-motion: no-preference)');
  let rowAnimation;
  const buttons = [...picker.querySelectorAll('button')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;

      const sample = samples[button.dataset.sampleRole];
      const found = sample.skills.filter(([, present]) => present).length;
      const missing = sample.skills.filter(([, present]) => !present).map(([skill]) => skill);
      const total = sample.skills.length;
      const coverage = found / total;
      role.textContent = sample.name;
      score.textContent = `${Math.round(coverage * 100)}%`;
      scoreSummary.textContent = `${found} of ${total} required skills found`;
      meterFill.style.setProperty('--sample-coverage', coverage);
      sample.skills.forEach(([skill, present], index) => {
        const row = rows[index];
        row.cells[0].textContent = skill;
        row.cells[1].textContent = present ? 'Found' : 'Missing';
        row.classList.toggle('sample-missing', !present);
      });
      for (const option of buttons) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      status.textContent = `${sample.name}. ${scoreSummary.textContent}. Missing: ${missing.join(' and ')}.`;

      rowAnimation?.cancel();
      if (motion?.matches && typeof requirements.animate === 'function') {
        rowAnimation = requirements.animate(
          [{ opacity: 0.65, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 230, easing: 'ease-out' }
        );
      }
    });
  }
  picker.hidden = false;
})();
