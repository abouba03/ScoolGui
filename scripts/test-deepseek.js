// Simple test script to call DeepSeek API and print response
// Usage (PowerShell):
// $env:DEEPSEEK_API_KEY="sk-..."; node scripts/test-deepseek.js

const prompt = `
Génère un quiz pédagogique de 6 questions sur le chapitre suivant d'un cours.
Cours : "Histoire"
Classe : "5ème"
Chapitre : "La Révolution industrielle en Angleterre"
Description du chapitre : ""

Le quiz doit contenir un mélange de :
- QCM (questions à choix multiples, 4 options, 1 bonne réponse)
- Vrai/Faux
- Questions à réponse texte courte

Format de réponse JSON :
[
  { "type": "qcm", "text": "...", "options": ["A", "B", "C", "D"], "answer": "A" },
  { "type": "vrai-faux", "text": "...", "answer": "Vrai" },
  { "type": "texte", "text": "...", "answer": "..." }
]
`;

const key = process.env.DEEPSEEK_API_KEY;
if (!key) {
  console.error('DEEPSEEK_API_KEY not set in env.');
  process.exit(1);
}

(async () => {
  try {
    const url = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/chat/completions';
    const body = {
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
      temperature: 0.7,
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
      },
      body: JSON.stringify(body),
    });

    const text = await res.text();
    console.log('STATUS:', res.status);
    console.log('HEADERS:', Object.fromEntries(res.headers));
    console.log('BODY:', text);
  } catch (err) {
    console.error('ERROR', err);
  }
})();
