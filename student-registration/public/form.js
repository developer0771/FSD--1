import { validate } from './validation.js';

const form = document.querySelector('form');
const message = document.querySelector('#message');
const success = document.querySelector('#success');
const submit = form.querySelector('[type=submit]');
const clear = form.querySelector('[type=reset]');
const help = document.querySelector('dialog');
document.querySelector('#help').onclick = () => help.showModal();
help.querySelector('button').onclick = () => help.close();

function showPassword(button, visible) {
  const input = document.getElementById(button.getAttribute('aria-controls'));
  input.type = visible ? 'text' : 'password';
  button.setAttribute('aria-pressed', String(visible));
}
const toggles = form.querySelectorAll('.toggle');
toggles.forEach(button => {
  button.onclick = () => showPassword(button, button.getAttribute('aria-pressed') !== 'true');
});

function showErrors(errors) {
  for (const field of form.querySelectorAll('.field')) {
    const controls = field.querySelectorAll('input, select, textarea');
    const error = errors[controls[0].name];
    field.querySelector('small').textContent = error || '';
    controls.forEach(input => input.setAttribute('aria-invalid', String(Boolean(error))));
  }
  form.querySelector('[aria-invalid=true]')?.focus();
}

form.addEventListener('input', event => {
  const field = event.target.closest('.field');
  field.querySelector('small').textContent = '';
  field.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  message.textContent = '';
});

form.addEventListener('reset', () => {
  showErrors({});
  toggles.forEach(button => showPassword(button, false));
  message.textContent = '';
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const body = Object.fromEntries(new FormData(form));
  const { errors } = validate(body);
  message.textContent = '';
  showErrors(errors);
  if (Object.keys(errors).length) return;

  form.inert = true;
  submit.disabled = clear.disabled = true;
  submit.querySelector('span').textContent = 'Registering…';
  try {
    const response = await fetch('/api/registrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000)
    });
    const data = await response.json();
    if (response.status === 201 && data.registrationId) {
      form.reset();
      form.hidden = true;
      success.querySelector('code').textContent = data.registrationId;
      success.hidden = false;
      success.querySelector('h2').focus();
    } else if (data.errors) {
      form.inert = false;
      showErrors(data.errors);
    } else {
      message.textContent = data.message || 'Registration failed. Please try again.';
    }
  } catch {
    message.textContent = 'Could not confirm registration. Check your connection and try again.';
  } finally {
    form.inert = false;
    submit.disabled = clear.disabled = false;
    submit.querySelector('span').textContent = 'Register';
  }
});

success.querySelector('button').onclick = () => {
  success.hidden = true;
  success.querySelector('code').textContent = '';
  form.hidden = false;
  form.elements.fullName.focus();
};
