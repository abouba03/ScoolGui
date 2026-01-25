# 🚀 Guide de Configuration WhatsApp pour ScoolGui

## Étapes à suivre

### 1️⃣ Créer un serveur bot séparé (Port 3001)

Créez un nouveau dossier `whatsapp-bot` à côté de votre projet ScoolGui :

```bash
mkdir whatsapp-bot
cd whatsapp-bot
npm init -y
npm install express @prisma/client dotenv
```

### 2️⃣ Choisir votre solution WhatsApp

#### **Option A : Green-API (Recommandé)**

1. Allez sur https://green-api.com
2. Créez un compte gratuit
3. Créez une instance WhatsApp
4. Notez votre `Instance ID` et `API Token`
5. Scannez le QR code avec WhatsApp

Ajoutez à `.env` du bot :
```env
GREEN_API_INSTANCE_ID=7103xxxxxx
GREEN_API_TOKEN=e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
GREEN_API_URL=https://api.green-api.com/waInstance{INSTANCE_ID}/{TOKEN}
```

#### **Option B : Twilio WhatsApp**

1. Compte Twilio : https://www.twilio.com/try-twilio
2. Configuration WhatsApp Business
3. Credentials dans `.env` :
```env
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxx
TWILIO_WHATSAPP_NUMBER=+14155238886
```

### 3️⃣ Créer le serveur bot

Créez `whatsapp-bot/server.js` :

```javascript
const express = require('express');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const PORT = 3001;

app.use(express.json());

// Endpoint principal qui reçoit les demandes d'annonce
app.post('/api/announcements/send', async (req, res) => {
  try {
    // 1. Vérifier l'authentification
    const authHeader = req.headers.authorization;
    if (authHeader !== `Bearer ${process.env.BOT_API_SECRET}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { announcementId } = req.body;

    // 2. Récupérer l'annonce
    const announcement = await prisma.announcementBot.findUnique({
      where: { id: announcementId },
      include: {
        creator: {
          select: { firstName: true, lastName: true }
        }
      }
    });

    if (!announcement) {
      return res.status(404).json({ error: "Announcement not found" });
    }

    // 3. Récupérer les destinataires
    let users = await getTargetUsers(announcement);

    // 4. Mettre à jour le statut
    await prisma.announcementBot.update({
      where: { id: announcementId },
      data: { status: "SENDING" }
    });

    // 5. Envoyer les messages (asynchrone)
    sendMessagesInBackground(announcementId, announcement, users);

    res.json({ 
      success: true, 
      message: "Sending started",
      recipientCount: users.length 
    });

  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Fonction pour récupérer les utilisateurs cibles
async function getTargetUsers(announcement) {
  let users = [];

  switch (announcement.targetType) {
    case "ALL":
      users = await prisma.user.findMany({
        where: { phone: { not: null } },
        select: { id: true, phone: true, firstName: true }
      });
      break;

    case "CLASSROOM":
      users = await prisma.user.findMany({
        where: {
          VirtualClassroomEnrollment: {
            some: {
              classroomId: { in: announcement.targetIds },
              status: "ACTIVE"
            }
          },
          phone: { not: null }
        },
        select: { id: true, phone: true, firstName: true }
      });
      break;

    case "SPECIFIC_USERS":
      users = await prisma.user.findMany({
        where: {
          id: { in: announcement.targetIds },
          phone: { not: null }
        },
        select: { id: true, phone: true, firstName: true }
      });
      break;
  }

  return users;
}

// Fonction pour envoyer les messages en arrière-plan
async function sendMessagesInBackground(announcementId, announcement, users) {
  let sentCount = 0;
  let failedCount = 0;

  for (const user of users) {
    try {
      // Construire le message
      const message = `*${announcement.title}*\n\n${announcement.message}`;

      // OPTION A : Green-API
      const response = await fetch(
        `${process.env.GREEN_API_URL}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chatId: `${user.phone}@c.us`,
            message: message
          })
        }
      );

      if (response.ok) {
        sentCount++;
        
        // Envoyer l'image si présente
        if (announcement.imageUrl) {
          await fetch(`${process.env.GREEN_API_URL}/sendFileByUrl`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chatId: `${user.phone}@c.us`,
              urlFile: announcement.imageUrl,
              fileName: "annonce.jpg"
            })
          });
        }
      } else {
        failedCount++;
      }

    } catch (error) {
      console.error(`Failed to send to ${user.phone}:`, error);
      failedCount++;
    }

    // Pause entre envois (éviter le spam)
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Mettre à jour le statut final
  await prisma.announcementBot.update({
    where: { id: announcementId },
    data: {
      status: "SENT",
      sentCount: sentCount,
      failedCount: failedCount,
      sentAt: new Date()
    }
  });

  // Notifier ScoolGui (optionnel)
  try {
    await fetch(`${process.env.SCOOLGUI_WEBHOOK_URL}/api/webhook/bot`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.BOT_API_SECRET}`
      },
      body: JSON.stringify({
        announcementId,
        status: "SENT",
        sentCount,
        failedCount
      })
    });
  } catch (error) {
    console.error("Failed to notify ScoolGui:", error);
  }
}

app.listen(PORT, () => {
  console.log(`✅ WhatsApp Bot running on port ${PORT}`);
});
```

### 4️⃣ Créer `.env` pour le bot

`whatsapp-bot/.env` :
```env
# Base de données (même que ScoolGui)
DATABASE_URL="postgresql://postgres.qxsztiqgvqskakacsmti:scoolgui2025@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"

# Sécurité
BOT_API_SECRET=votre_token_secret_ultra_securise_ici_123456

# Green-API (si vous utilisez cette option)
GREEN_API_INSTANCE_ID=votre_instance_id
GREEN_API_TOKEN=votre_token
GREEN_API_URL=https://api.green-api.com/waInstance{INSTANCE_ID}/{TOKEN}

# Webhook ScoolGui (optionnel)
SCOOLGUI_WEBHOOK_URL=http://localhost:3000
```

### 5️⃣ Copier le schéma Prisma

```bash
cd whatsapp-bot
cp ../ScoolGui/prisma/schema.prisma ./prisma/
npx prisma generate
```

### 6️⃣ Lancer le bot

```bash
cd whatsapp-bot
node server.js
```

### 7️⃣ Tester l'envoi

1. Allez sur ScoolGui admin : http://localhost:3000/scoolgui/admin/announcements
2. Créez une annonce
3. Cliquez sur "Envoyer"
4. Vérifiez les logs du bot

---

## 🧪 Tests recommandés

1. **Test avec un seul utilisateur** : Créez une annonce ciblant votre propre numéro
2. **Vérifiez les logs** : `console.log` dans le bot
3. **Testez avec image** : Ajoutez une image à l'annonce
4. **Test de masse** : Envoyez à plusieurs utilisateurs

---

## 🔧 Configuration production

### Déploiement du bot

**Option 1 : Serveur VPS**
```bash
# Installer PM2
npm install -g pm2

# Lancer le bot en production
pm2 start server.js --name whatsapp-bot
pm2 save
pm2 startup
```

**Option 2 : Docker**
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3001
CMD ["node", "server.js"]
```

### Variables d'environnement production

Mettez à jour `ScoolGui/.env` :
```env
BOT_WEBHOOK_URL=https://votre-bot.com/api/announcements/send
```

---

## 📞 Support

Si vous rencontrez des problèmes :

1. Vérifiez que le bot tourne : `curl http://localhost:3001/api/announcements/send`
2. Vérifiez les logs du bot
3. Testez Green-API séparément : https://green-api.com/docs/api/
4. Vérifiez que les numéros de téléphone sont au format international (+225...)

---

## 🎯 Checklist finale

- [ ] Bot serveur créé (port 3001)
- [ ] Green-API configuré
- [ ] QR code scanné
- [ ] Variables d'environnement définies
- [ ] Test d'envoi réussi
- [ ] Bot déployé en production
