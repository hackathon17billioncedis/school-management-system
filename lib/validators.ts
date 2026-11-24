export function validateEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  if (!email) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email address";
  return email;
}

export function validatePassword(input: string): string | null {
  if (input.length < 8) return "Password must be at least 8 characters";
  return input;
}

export function validateName(input: string): string | null {
  const name = input.trim();
  if (!name) return "Name is required";
  if (name.length > 50) return "Name must be 50 characters or fewer";
  return name;
}

export function validateNonEmpty(input: string, label: string): string | null {
  const value = input.trim();
  if (!value) return `${label} is required`;
  return value;
}

export function isDateString(input: string): boolean {
  return !Number.isNaN(Date.parse(input));
}
