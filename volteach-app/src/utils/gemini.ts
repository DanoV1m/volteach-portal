/**
 * Requests a concise Hebrew formula explanation via the server-side /api/gemini proxy.
 * Keeps GEMINI_API_KEY strictly on the server and never exposes credentials in browser bundles.
 */
export function setGeminiKey(_key: string): void {
  // Deprecated no-op retained for backward compatibility; keys live on the server.
}

export async function explainFormula(name: string, eq: string): Promise<string> {
  const prompt = `אתה מורה להנדסת חשמל. הסבר את הנוסחה הבאה בעברית בצורה קצרה וברורה לסטודנט.

שם הנוסחה: ${name}
משוואה: ${eq}

פרמט את התשובה כך — בדיוק בפורמט הזה:
💡 אינטואיציה: [משפט קצר מה המשוואה מייצגת]
📐 משתנים: [הסבר קצר של הסמלים]
🔧 שימוש: [מתי ואיך משתמשים בה]
🔢 דוגמה: [מספרים קונקרטיים קצרים]

היה תמציתי — 4 שורות קצרות בסך הכל.`;

  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (res.status === 503 || res.status === 500) {
    const payload = await res.json().catch(() => ({}));
    if (typeof payload?.error === 'string' && payload.error.includes('GEMINI_API_KEY')) {
      throw new Error('NO_KEY');
    }
  }

  if (!res.ok) {
    throw new Error(`Gemini error: ${res.status}`);
  }

  const data = await res.json();
  return data.text ?? 'לא ניתן היה לקבל הסבר.';
}
