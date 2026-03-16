document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('signupForm');
  const msg = document.getElementById('signupMsg');
  form.businessName.addEventListener('input', () => {
    if (!form.slug.dataset.touched) form.slug.value = MenuFlow.slugify(form.businessName.value);
  });
  form.slug.addEventListener('focus', () => form.slug.dataset.touched = 'true');
  form.slug.addEventListener('input', () => form.slug.value = MenuFlow.slugify(form.slug.value));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const slug = MenuFlow.slugify(form.slug.value.trim());
    if (!slug) return msg.textContent = 'Enter a valid slug.';
    MenuFlow.save({
      ownerName: form.fullName.value.trim(),
      email: form.email.value.trim(),
      password: form.password.value.trim(),
      business: {
        name: form.businessName.value.trim(),
        slug,
        heroTitle: form.businessName.value.trim(),
        heroSubtitle: 'Premium ordering powered by MenuFlow.',
        heroImage: '',
        menuItems: [],
        published: false
      }
    });
    location.href = '/dashboard/index.html';
  });
});
