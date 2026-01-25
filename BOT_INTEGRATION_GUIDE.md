# 🤖 Intégration Bot WhatsApp - Guide Développeur

## 📋 Vue d'ensemble

Le système d'annonces ScoolGui communique avec votre bot WhatsApp via deux endpoints :

1. **ScoolGui → Bot** : `/api/announcements/send` (sur le serveur bot)
2. **Bot → ScoolGui** : `/api/webhook/bot` (sur le serveur Next.js)

---

## 🔄 Flow Complet

```
┌─────────────┐                  ┌──────────────┐                  ┌─────────────┐
│  Admin UI   │                  │  Bot Server  │                  │  WhatsApp   │
│  (Next.js)  │                  │ (port 3001)  │                  │             │
└──────┬──────┘                  └──────┬───────┘                  └──────┬──────┘
       │                                │                                 │
       │ 1. POST /announcements/[id]/send                                │
       │────────────────────────────────>│                                │
       │                                │                                 │
       │ 2. Récupère annonce depuis DB  │                                │
       │<───────────────────────────────│                                │
       │                                │                                 │
       │                                │ 3. Envoie messages WhatsApp     │
       │                                │─────────────────────────────────>│
       │                                │                                 │
       │                                │ 4. Continue pour tous les users │
       │                                │─────────────────────────────────>│
       │                                │                                 │
       │ 5. POST /webhook/bot (résultats)                                │
       │<───────────────────────────────│                                │
       │                                │                                 │
```

---

## 🚀 Endpoint à créer sur le Bot (Port 3001)

### **POST /api/announcements/send**

**Description** : Reçoit une demande d'envoi d'annonce depuis ScoolGui

**Headers requis** :
```
Authorization: Bearer {BOT_API_SECRET}
Content-Type: application/json
```

**Body reçu** :
```json
{
  "announcementId": "cmkpii7zx0005h070zzyfqx6i"
}
```

**Tâches à effectuer** :

1. **Vérifier le token** : 
```javascript
const authHeader = req.headers.authorization;
if (authHeader !== `Bearer ${process.env.BOT_API_SECRET}`) {
  return res.status(401).json({ error: "Unauthorized" });
}
```

2. **Récupérer l'annonce depuis Supabase** :
```javascript
const { announcementId } = req.body;

const announcement = await prisma.announcementBot.findUnique({
  where: { id: announcementId },
  include: {
    creator: {
      select: { firstName: true, lastName: true }
    }
  }
});
```

3. **Récupérer les destinataires selon le ciblage** :
```javascript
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
          classroomId: { in: announcement.targetIds },
          status: "ACTIVE"
        },
        phone: { not: null }
      },
      select: { id: true, phone: true, firstName: true }
    });
    break;

  case "SUBSCRIPTION":
    const isActive = announcement.targetIds.includes("ACTIVE");
    const isExpired = announcement.targetIds.includes("EXPIRED");
    const conditions = [];
    
    if (isActive) {
      conditions.push({
        VirtualClassroomEnrollment: {
          endDate: { gt: new Date() },
          status: "ACTIVE"
        }
      });
    }
    if (isExpired) {
      conditions.push({
        VirtualClassroomEnrollment: {
          endDate: { lt: new Date() }
        }
      });
    }
    
    users = await prisma.user.findMany({
      where: {
        OR: conditions,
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
```

4. **Mettre à jour le statut à "SENDING"** :
```javascript
await prisma.announcementBot.update({
  where: { id: announcementId },
  data: { status: "SENDING" }
});
```

5. **Envoyer les messages WhatsApp** :
```javascript
let sentCount = 0;
let failedCount = 0;

for (const user of users) {
  try {
    // Construire le message
    const message = `*${announcement.title}*\n\n${announcement.message}`;
    
    // Envoyer via Green-API (exemple)
    const response = await fetch(`${GREEN_API_URL}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chatId: `${user.phone}@c.us`,
        message: message
      })
    });

    if (response.ok) {
      sentCount++;
      
      // Envoyer l'image si présente
      if (announcement.imageUrl) {
        await fetch(`${GREEN_API_URL}/sendFileByUrl`, {
          method: "POST",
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
  
  // Pause entre envois (éviter spam)
  await new Promise(resolve => setTimeout(resolve, 1000));
}
```

6. **Notifier ScoolGui du résultat** :
```javascript
await fetch("http://localhost:3000/api/webhook/bot", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${process.env.BOT_API_SECRET}`
  },
  body: JSON.stringify({
    announcementId,
    sentCount,
    failedCount,
    status: failedCount === users.length ? "FAILED" : "SENT"
  })
});
```

7. **Répondre à ScoolGui** :
```javascript
return res.json({
  success: true,
  sentCount,
  failedCount,
  totalRecipients: users.length
});
```

---

## 📥 Endpoint ScoolGui (Webhook)

### **POST http://localhost:3000/api/webhook/bot**

**Description** : Reçoit les mises à jour du bot après envoi

**Headers à envoyer** :
```
Authorization: Bearer {BOT_API_SECRET}
Content-Type: application/json
```

**Body à envoyer** :
```json
{
  "announcementId": "cmkpii7zx0005h070zzyfqx6i",
  "sentCount": 47,
  "failedCount": 3,
  "status": "SENT"
}
```

**Champs** :
- `announcementId` (required) : ID de l'annonce
- `sentCount` (optional) : Nombre de messages envoyés avec succès
- `failedCount` (optional) : Nombre d'échecs
- `status` (optional) : "SENDING" | "SENT" | "FAILED"

---

## 🔧 Configuration

### **Variables d'environnement Bot** :

```env
# Base de données (même que ScoolGui)
DATABASE_URL="postgresql://..."

# Token partagé avec ScoolGui
BOT_API_SECRET=votre_token_secret_ultra_securise_ici_123456

# URL du webhook ScoolGui
SCOOL_GUI_WEBHOOK_URL=http://localhost:3000/api/webhook/bot

# Green-API (ou autre service WhatsApp)
GREEN_API_URL=https://...
GREEN_API_INSTANCE=...
GREEN_API_TOKEN=...
```

### **Variables d'environnement ScoolGui** :

```env
# URL du bot WhatsApp (changez le port si nécessaire)
BOT_WEBHOOK_URL=http://localhost:3001/api/announcements/send

# Token partagé avec le bot
BOT_API_SECRET=votre_token_secret_ultra_securise_ici_123456
```

---

## 🧪 Tests

### **1. Tester manuellement le webhook bot** :

```bash
curl -X POST http://localhost:3000/api/webhook/bot \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer votre_token_secret_ultra_securise_ici_123456" \
  -d '{
    "announcementId": "cmkpii7zx0005h070zzyfqx6i",
    "sentCount": 10,
    "failedCount": 0,
    "status": "SENT"
  }'
```

### **2. Tester l'endpoint bot** :

```bash
curl -X POST http://localhost:3001/api/announcements/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer votre_token_secret_ultra_securise_ici_123456" \
  -d '{
    "announcementId": "cmkpii7zx0005h070zzyfqx6i"
  }'
```

---

## 📝 Exemple complet (Express.js)

```javascript
// bot-server/routes/announcements.js
import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

router.post('/send', async (req, res) => {
  try {
    // 1. Vérifier auth
    const authHeader = req.headers.authorization;
    if (authHeader !== `Bearer ${process.env.BOT_API_SECRET}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { announcementId } = req.body;

    // 2. Récupérer l'annonce
    const announcement = await prisma.announcementBot.findUnique({
      where: { id: announcementId }
    });

    if (!announcement) {
      return res.status(404).json({ error: "Announcement not found" });
    }

    // 3. Récupérer les destinataires (exemple pour ALL)
    const users = await prisma.user.findMany({
      where: { phone: { not: null } },
      select: { phone: true, firstName: true }
    });

    // 4. Mettre à jour statut
    await prisma.announcementBot.update({
      where: { id: announcementId },
      data: { status: "SENDING" }
    });

    // 5. Envoyer (en background)
    sendMessagesInBackground(announcement, users, announcementId);

    // 6. Répondre immédiatement
    return res.json({
      success: true,
      totalRecipients: users.length,
      message: "Sending initiated"
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

async function sendMessagesInBackground(announcement, users, announcementId) {
  let sentCount = 0;
  let failedCount = 0;

  for (const user of users) {
    try {
      // Logique d'envoi WhatsApp ici
      await sendWhatsAppMessage(user.phone, announcement.title, announcement.message);
      sentCount++;
    } catch (error) {
      failedCount++;
    }
  }

  // Notifier ScoolGui
  await fetch(process.env.SCOOL_GUI_WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.BOT_API_SECRET}`
    },
    body: JSON.stringify({
      announcementId,
      sentCount,
      failedCount,
      status: "SENT"
    })
  });
}

export default router;
```

---

## ⚠️ Points importants

1. **Sécurité** : Toujours vérifier le token `BOT_API_SECRET`
2. **Async** : Les envois peuvent prendre du temps, traiter en background
3. **Logs** : Logger chaque envoi pour déboguer
4. **Rate limiting** : Ajouter des pauses entre envois WhatsApp
5. **Erreurs** : Bien gérer les échecs et mettre à jour les stats

---

## 🐛 Dépannage

**Problème** : 401 Unauthorized
- Vérifier que `BOT_API_SECRET` est identique des deux côtés
- Vérifier le format du header : `Bearer <token>`

**Problème** : Webhook ne fonctionne pas
- Vérifier que `/api/webhook/bot` est dans `publicRoutes` du middleware
- Vérifier que l'URL est correcte (http://localhost:3000)

**Problème** : Messages non envoyés
- Vérifier les logs du bot
- Tester Green-API/service WhatsApp indépendamment

---

**Date de création** : 22 Janvier 2026  
**Version** : 1.0
