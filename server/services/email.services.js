
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendVerificationEmail(email, code) {
  const result = await resend.emails.send({
    from: "Memora <onboarding@resend.dev>",
    to: email,
    subject: "Verify your Memora email address",
    html: `
      <h2>Welcome to Memora!</h2>
      <p>Use this verification code to verify your email address:</p>
      <h1>${code}</h1>
      <p>This code expires in 10 minutes.</p>
      <p>If you didn't create a Memora account, ignore this email.</p>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result;
}

module.exports = { sendVerificationEmail };
