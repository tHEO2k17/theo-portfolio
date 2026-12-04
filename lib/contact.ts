/** Contact form rules, shared by the form and its tests. */

export const CONTACT_FORM_NAME = "contact";

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  organisation: 120,
  message: 4000,
} as const;

export const CONTACT_MIN_MESSAGE = 20;

export type ContactField = "name" | "email" | "enquiry" | "message";
export type ContactErrors = Partial<Record<ContactField, string>>;

export type ContactInput = Record<ContactField, string>;

// Deliberately simple: one @, no spaces, a dot in the domain. The real check
// is whether a reply arrives.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (!name) errors.name = "Enter your name.";
  else if (name.length > CONTACT_LIMITS.name)
    errors.name = `Keep your name under ${CONTACT_LIMITS.name} characters.`;

  if (!email) errors.email = "Enter your email address so I can reply.";
  else if (email.length > CONTACT_LIMITS.email || !EMAIL_PATTERN.test(email))
    errors.email = "Enter an email address like name@example.com.";

  if (!input.enquiry) errors.enquiry = "Choose what your message is about.";

  if (!message) errors.message = "Write a short message.";
  else if (message.length < CONTACT_MIN_MESSAGE)
    errors.message = `Add a little more detail: at least ${CONTACT_MIN_MESSAGE} characters.`;
  else if (message.length > CONTACT_LIMITS.message)
    errors.message = `Keep your message under ${CONTACT_LIMITS.message} characters.`;

  return errors;
}
