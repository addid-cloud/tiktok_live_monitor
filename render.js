document.getElementById('startBtn').addEventListener('click', () => {
  window.api.runServer();
});

document.getElementById('stopBtn').addEventListener('click', () => {
  window.api.stopServer();
});

window.api.onStatusChange((status) => {
  const statusEl = document.getElementById('status');
  if (status === 'running') {
    statusEl.textContent = 'Running';
    statusEl.className = 'running';
  } else {
    statusEl.textContent = 'Stopped';
    statusEl.className = 'stopped';
  }
});
