/**
 * SkillSync - Landing Page and Job Search Handoff Tests
 *
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

describe('Landing page comparison and job search', () => {
  const indexHtml = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
  const landingHeroJs = fs.readFileSync(path.resolve(__dirname, '../assets/js/landing_hero.js'), 'utf8');

  let originalMatchMedia;

  beforeEach(() => {
    originalMatchMedia = window.matchMedia;
    localStorage.clear();
    document.documentElement.innerHTML = indexHtml;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    document.body.replaceChildren();
    localStorage.clear();
  });

  test('puts the comparison preview and workspace link in the main content', () => {
    const main = document.querySelector('main');
    expect(main.querySelector('h1').textContent).toBe('Compare your resume to the job.');
    expect(main.querySelector('a[href="app.html"]')).not.toBeNull();
    expect(main.querySelector('a[href="app.html?demo=1"]')).not.toBeNull();
    expect(main.querySelector('.sample-report h2').textContent).toBe('Sample comparison');
    expect(indexHtml).not.toMatch(/hero-orb|hero-sculpture|landing_motion|data-landing-motion/);
    expect(document.getElementById('sampleScore').textContent).toBe('75%');
    expect(document.getElementById('sampleRolePicker').hidden).toBe(true);
  });

  test('updates coverage and announces changed requirements with reduced motion', () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    const requirements = document.getElementById('sampleRequirements');
    requirements.animate = jest.fn();

    window.eval(landingHeroJs);
    const picker = document.getElementById('sampleRolePicker');
    const [fullStack, backend] = picker.querySelectorAll('button');
    expect(picker.hidden).toBe(false);
    backend.click();

    expect(backend.getAttribute('aria-pressed')).toBe('true');
    expect(fullStack.getAttribute('aria-pressed')).toBe('false');
    expect(document.getElementById('sampleRoleName').textContent).toBe('Backend engineer');
    expect(document.getElementById('sampleScore').textContent).toBe('50%');
    expect(document.getElementById('sampleScoreSummary').textContent).toBe('2 of 4 required skills found');
    expect(document.getElementById('sampleMeterFill').style.getPropertyValue('--sample-coverage')).toBe('0.5');
    expect(document.getElementById('sampleRoleStatus').textContent).toContain('Missing: Redis and Terraform');
    expect(requirements.querySelectorAll('.sample-missing')).toHaveLength(2);
    expect(requirements.animate).not.toHaveBeenCalled();

    fullStack.click();
    expect(document.getElementById('sampleScore').textContent).toBe('75%');
    expect(requirements.querySelector('.sample-missing th').textContent).toBe('Kubernetes');
  });

  test('replaces the previous row animation when switching roles again', () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    const cancel = jest.fn();
    const requirements = document.getElementById('sampleRequirements');
    requirements.animate = jest.fn().mockReturnValue({ cancel });

    window.eval(landingHeroJs);
    const [fullStack, backend] = document.querySelectorAll('#sampleRolePicker button');
    backend.click();
    expect(requirements.animate).toHaveBeenCalledTimes(1);
    backend.click();
    expect(requirements.animate).toHaveBeenCalledTimes(1);
    fullStack.click();
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(requirements.animate).toHaveBeenCalledTimes(2);
  });

  test('uses a single GET form for job search and the remote filter', () => {
    const form = document.querySelector('form[role="search"]');
    form.elements.q.value = 'Rust Backend';
    form.elements.remote.checked = true;
    const params = new URLSearchParams(new FormData(form));
    expect(form.getAttribute('action')).toBe('jobs.html');
    expect(form.method).toBe('get');
    expect(params.toString()).toBe('q=Rust+Backend&remote=1');
  });
});
