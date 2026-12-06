const choices = document.querySelectorAll('input[name="cuisine"]');
const calendar = document.querySelector('#calendar');
const note = document.querySelector('#note');
let calendarUrl;
const baseEvent = fetch(calendar.href).then(response => {
  if (!response.ok) throw new Error('Calendar unavailable');
  return response.text();
}).catch(() => null);

async function updateChoice() {
  const choice = document.querySelector('input[name="cuisine"]:checked')?.value;
  if (!choice) return;
  note.textContent = choice + ' it is! See you at six. — Lam';
  const template = await baseEvent;
  if (!template || choice !== document.querySelector('input[name="cuisine"]:checked')?.value) return;
  const description = 'DESCRIPTION:Your pick: ' + choice + '. Venue to be confirmed.';
  const event = template.replace(/^DESCRIPTION:[^\r\n]*/m, description);
  const url = URL.createObjectURL(new Blob([event], { type: 'text/calendar;charset=utf-8' }));
  calendar.href = url;
  if (calendarUrl) URL.revokeObjectURL(calendarUrl);
  calendarUrl = url;
}
for (const input of choices) input.addEventListener('change', updateChoice);
window.addEventListener('pageshow', updateChoice);
document.querySelector('.pick').addEventListener('click', () => document.querySelector('#menu-heading').focus({preventScroll:true}));
