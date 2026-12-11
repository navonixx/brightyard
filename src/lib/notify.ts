import "server-only";

export function telegramEnabled(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

/** Fire-and-forget phone alert. Never throws. */
export async function notify(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Telegram notify failed", error);
  }
}

/**
 * An alert the owner must not miss (someone said yes): an email to the studio's own inbox, plus
 * Telegram when it is set up. Never throws — the prospect's click must succeed either way.
 */
export async function alertOwner(subject: string, text: string): Promise<void> {
  await Promise.all([
    notify(`${subject}\n${text}`),
    (async () => {
      const { mailReady, sendMail } = await import("@/lib/leadengine/mailer");
      if (!mailReady()) return;
      await sendMail({ to: process.env.ALERT_EMAIL || process.env.GMAIL_USER!, subject, text, fromName: "Lead alert" });
    })().catch((error) => console.error("Owner alert email failed", error)),
  ]);
}
