const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
const wsUrl = `${protocol}//${location.host}`;
let ws;
let queue = [];
let username = localStorage.getItem('jazz-user') || '';

function connect() {
  ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    addStatus('Connected');
    flush();
    if (username) sendJS({ type: 'join', user: username });
  };

  ws.onmessage = (e) => {
    const data = JSON.parse(e.data);
    switch (data.type) {
      case 'msg':
        addMessage(data.user, data.text, data.time, data.user === username);
        break;
      case 'join':
      case 'leave':
        addStatus(data.text);
        break;
    }
  };

  ws.onerror = () => addStatus('Connection error');

  ws.onclose = () => {
    addStatus('Disconnected. Reconnecting...');
    setTimeout(connect, 2000);
  };
}

function sendJS(obj) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(obj));
  } else {
    queue.push(obj);
  }
}

function flush() {
  while (queue.length) ws.send(JSON.stringify(queue.shift()));
}

function send(text) {
  if (!username) {
    username = text.trim();
    localStorage.setItem('jazz-user', username);
    sendJS({ type: 'join', user: username });
    document.getElementById('input').placeholder = 'Type a message...';
    document.getElementById('sendBtn').textContent = 'Send';
    return;
  }
  sendJS({
    type: 'msg',
    user: username,
    text: text.trim(),
    time: Date.now()
  });
}

function addMessage(user, text, time, isSelf) {
  const div = document.createElement('div');
  div.className = `msg ${isSelf ? 'self' : 'other'}`;
  const t = new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  div.innerHTML = user !== username ? `<strong>${esc(user)}</strong><br>` : '';
  div.innerHTML += `${esc(text)}<div class="time">${t}</div>`;
  document.getElementById('messages').appendChild(div);
  scrollBottom();
}

function addStatus(text) {
  const div = document.createElement('div');
  div.className = 'status';
  div.textContent = text;
  document.getElementById('messages').appendChild(div);
  scrollBottom();
}

function scrollBottom() {
  const m = document.getElementById('messages');
  m.scrollTop = m.scrollHeight;
}

function esc(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

document.getElementById('chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('input');
  const val = input.value.trim();
  if (!val) return;
  send(val);
  input.value = '';
});

document.getElementById('themeToggle').addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next === 'dark' ? '' : 'light');
  document.getElementById('themeToggle').textContent = next === 'dark' ? '🌙' : '☀️';
});

if (!username) {
  document.getElementById('input').placeholder = 'Enter your name...';
  document.getElementById('sendBtn').textContent = 'Join';
}

connect();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/service-worker.js');
}
