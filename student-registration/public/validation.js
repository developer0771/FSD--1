// Shared by the browser and server. Only these fields can enter a student record.
export function validate(body) {
  const errors = {};
  function field(key) {
    const value = body?.[key] ?? '';
    if (typeof value === 'string') return value.trim();
    errors[key] = 'Enter text in this field.';
    return '';
  }

  const fullName = field('fullName').replace(/\s+/g, ' ');
  const email = field('email').toLowerCase();
  const contact = field('contact');
  const gender = field('gender');
  const course = field('course');
  const address = field('address');
  const password = body?.password;

  if (!fullName || fullName.length > 100 || !/\p{L}/u.test(fullName))
    errors.fullName = 'Enter your name (up to 100 characters).';
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email))
    errors.email = 'Enter a valid email address.';
  if (!/^\+?[\d ()-]{7,24}$/.test(contact) || !/^\d{7,15}$/.test(contact.replace(/\D/g, '')))
    errors.contact = 'Enter a phone number with 7 to 15 digits.';
  if (!['btech', 'bca', 'bsc', 'mba'].includes(course))
    errors.course = 'Choose a course.';
  if (!['', 'male', 'female', 'other'].includes(gender))
    errors.gender = 'Select a listed option.';
  if (address.length > 500) errors.address = 'Use 500 characters or fewer.';
  if (typeof password !== 'string' || password.length < 10 || password.length > 128 || !password.trim())
    errors.password = 'Use 10 to 128 characters.';
  if (!body?.confirmPassword || body.confirmPassword !== password)
    errors.confirmPassword = 'Enter the same password again.';

  return { errors, student: { fullName, email, contact, course, gender, address } };
}
