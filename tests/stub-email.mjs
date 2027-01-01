// Loaded into the test server only: answers for the email provider, so no message leaves the machine.
const real = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith("https://api.resend.com/")) return real(url, init);
  const mail = JSON.parse(init.body);
  return mail.text.includes("FAIL-SEND") || mail.reply_to !== "priya@example.com" ? new Response("", { status: 500 }) : Response.json({ id: "stub" });
};
