import emailjs from '@emailjs/nodejs';

let initialized = false;

function ensureInitialized() {
  if (initialized) return;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();
  const privateKey = process.env.EMAILJS_PRIVATE_KEY?.trim();
  if (!publicKey || !privateKey) {
    throw new Error('EMAILJS_PUBLIC_KEY and EMAILJS_PRIVATE_KEY must be configured.');
  }
  emailjs.init({ publicKey, privateKey });
  initialized = true;
}

export async function sendVerificationEmail({
  email,
  name,
  url,
}: {
  email: string;
  name?: string | null;
  url: string;
}): Promise<void> {
  const serviceId = process.env.EMAILJS_SERVICE_ID?.trim();
  const templateId = process.env.EMAILJS_TEMPLATE_ID?.trim();

  if (!serviceId || !templateId) {
    throw new Error('EMAILJS_SERVICE_ID and EMAILJS_TEMPLATE_ID must be configured.');
  }

  ensureInitialized();

  await emailjs.send(serviceId, templateId, {
    name: name || 'User',
    email,
    to_email: email,
    subject: 'Verify your email address — Voice Assistant',
    message: `Hello ${name || 'there'}!\n\nPlease verify your email address to unlock your Gemini Voice Assistant:\n${url}\n\nIf you did not create this account, you can safely ignore this email.`,
  });
}
