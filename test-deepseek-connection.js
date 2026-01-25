// Test simple de connexion DeepSeek
console.log('🧪 Test de connexion DeepSeek...\n');

const apiKey = process.env.DEEPSEEK_API_KEY || 'sk-516e04106f7d4a0b8e3b78f267516f75';
const url = 'https://api.deepseek.com/chat/completions';

const body = {
  model: 'deepseek-chat',
  messages: [{ role: 'user', content: 'Dis bonjour en français en une phrase.' }],
  max_tokens: 100,
  temperature: 0.7,
};

fetch(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`,
  },
  body: JSON.stringify(body),
})
  .then(res => {
    console.log('📡 Status HTTP:', res.status, res.statusText);
    return res.json();
  })
  .then(data => {
    console.log('✅ Connexion réussie!\n');
    console.log('📦 Réponse complète:', JSON.stringify(data, null, 2));
    
    if (data.choices && data.choices[0]?.message?.content) {
      console.log('\n💬 Message DeepSeek:', data.choices[0].message.content);
    }
  })
  .catch(error => {
    console.error('❌ Erreur:', error.message);
    console.error('📋 Détails:', error);
  });
