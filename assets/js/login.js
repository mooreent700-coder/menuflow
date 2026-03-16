document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const msg = document.getElementById('loginMsg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const session = MenuFlow.load();
    if (!session) return msg.textContent = 'Create an account first.';
    if (form.email.value.trim() !== session.email || form.password.value.trim() !== session.password) {
      return msg.textContent = 'Invalid login.';
    }
    location.href = '/dashboard/index.html';
  });
});
