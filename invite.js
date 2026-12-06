function updateTicket() {
  const choices = { '#japanese': 'Japanese', '#italian': 'Italian' };
  const cuisine = choices[location.hash];
  if (!cuisine) {
    location.replace('menu.html');
    return;
  }
  document.querySelector('#cuisine').textContent = cuisine;
  const calendar = document.querySelector('#calendar');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lam//Birthday Dinner//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:lams-birthday-20261209@mikotokuroko.github.io',
    'DTSTAMP:20261207T000000Z',
    'DTSTART:20261209T070000Z',
    'SUMMARY:Lam’s Birthday Dinner',
    'LOCATION:Melbourne\\, venue to be confirmed',
    'DESCRIPTION:Your pick: ' + cuisine + '. Venue to be confirmed.',
    'END:VEVENT',
    'END:VCALENDAR',
    ''
  ];
  const previous = calendar.href;
  calendar.href = URL.createObjectURL(new Blob([lines.join('\r\n')], {type:'text/calendar;charset=utf-8'}));
  if (previous.startsWith('blob:')) URL.revokeObjectURL(previous);
}
updateTicket();
window.addEventListener('hashchange', updateTicket);
