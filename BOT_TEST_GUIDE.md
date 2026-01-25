# 🧪 Guide Complet: Test d'Intégration ScoolGui → Bot WhatsApp

## 📋 Table des Matières

1. [Préparation](#préparation)
2. [Test du Système](#test-du-système)
3. [Envoi d'une Annonce](#envoi-dune-annonce)
4. [Vérification](#vérification)
5. [Troubleshooting](#troubleshooting)

---

## 🚀 Préparation

### Étape 1: Vérifier les Ports

Assurez-vous que:
- **ScoolGui tourne sur port 3000**: `npm run dev`
- **Bot tourne sur port 3001**: `npm start` (dans votre projet bot)

```bash
# Terminal 1 - ScoolGui
cd C:\Users\Abouba\Desktop\ScoolGui
npm run dev
# → http://localhost:3000

# Terminal 2 - Bot
cd chemin\vers\votre\bot
npm start
# → http://localhost:3001
```

### Étape 2: Vérifier la Configuration

**Variables dans `.env` de ScoolGui:**

```env
BOT_WEBHOOK_URL=http://localhost:3001/api/announcements/send
BOT_API_SECRET=scoolgui_bot_secret_2026_ultra_secure_key_xyz789
GREEN_API_INSTANCE_ID=1103474390
GREEN_API_TOKEN=4c0d1c5109fe4e09bd97c76023730e4ed18b7ba4f83b416482
GREEN_API_URL=https://api.green-api.com/waInstance1103474390/4c0d1c5109fe4e09bd97c76023730e4ed18b7ba4f83b416482
```

**⚠️ IMPORTANT:** Le token `BOT_API_SECRET` DOIT être le même dans:
- `.env` de ScoolGui
- `.env` du bot Node.js

Si ce token ne correspond pas, vous verrez: **"Unauthorized (401)"**

### Étape 3: Ajouter un Utilisateur avec Téléphone

**Vous avez 2 options:**

#### Option A: Prisma Studio (Facile)

```bash
cd C:\Users\Abouba\Desktop\ScoolGui
npx prisma studio
# → http://localhost:5555
```

Puis:
1. Allez sur `User` table
2. Choisissez un utilisateur existant
3. Cliquez sur le champ `phone`
4. Entrez un numéro: `+79966596566` (format international)
5. Cliquez "Save"

#### Option B: Via l'interface ScoolGui

1. Allez sur votre profil utilisateur
2. Ajoutez votre numéro de téléphone WhatsApp
3. Sauvegardez

**Format correct:** `+<code_pays><numéro>`
- France: `+33612345678`
- Côte d'Ivoire: `+2250700000000`
- Russie: `+79966596566`

---

## 🧪 Test du Système

### Accéder au Panneau de Test

**URL:** `http://localhost:3000/scoolgui/admin/announcements/test`

Vous verrez un panneau avec:
- ✅ État du système
- ✅ Checklist de prérequis
- ✅ Formulaire d'envoi de test

### Vérifier les Prérequis

Le panneau affiche automatiquement:

```
🔐 Token du bot        ✅ Configuré
📱 Green-API Instance  ✅ Configuré
🔑 Green-API Token     ✅ Configuré
👤 Utilisateurs phone  ✅ 1 user(s)
📢 Annonces créées     ⚠️ Aucune (créez-en une)
🤖 Bot en ligne        ✅ Accessible
```

**Si vous voyez du rouge ❌:**

| Problème | Solution |
|----------|----------|
| Token du bot ❌ | Vérifiez `.env` → `BOT_API_SECRET` |
| Green-API Instance ❌ | Vérifiez `.env` → `GREEN_API_INSTANCE_ID` |
| Green-API Token ❌ | Vérifiez `.env` → `GREEN_API_TOKEN` |
| Utilisateurs phone ❌ | Ajoutez un numéro de téléphone à un utilisateur |
| Bot en ligne ❌ | Vérifiez que le bot tourne sur port 3001 |

### Tester la Connexion au Bot

Cliquez sur **"Actualiser"** pour faire un test de ping au bot.

Si le statut affiche **"OFFLINE"**, c'est que:
1. Le bot ne tourne pas
2. Le port 3001 n'est pas accessible
3. L'URL est incorrecte

---

## 📢 Envoi d'une Annonce

### Créer et Envoyer un Message de Test

1. **Allez sur le panneau:** `http://localhost:3000/scoolgui/admin/announcements/test`

2. **Remplissez le formulaire:**
   - **Titre:** "Test WhatsApp - 25 Jan 2026"
   - **Message:** "Ceci est un test d'envoi WhatsApp depuis ScoolGui"

3. **Cliquez:** 📤 **Envoyer l'Annonce de Test**

4. **Attendez 2-3 secondes**

### Que se Passe-t-il?

```
ScoolGui Admin Panel
        ↓
[Clic sur "Envoyer"]
        ↓
POST /api/announcements/test
        ↓
Crée un record dans DB (status: PENDING)
        ↓
Appelle le bot: POST http://localhost:3001/api/announcements/send
        ↓
Bot reçoit l'annonce ID
        ↓
Bot récupère les détails dans DB
        ↓
Bot récupère les utilisateurs avec téléphone
        ↓
Bot envoie via Green-API → WhatsApp
        ↓
✅ Message reçu sur WhatsApp
```

---

## ✅ Vérification

### 1. Vérifier dans les Logs du Bot

**Ouvrez le terminal du bot et cherchez:**

```
[ANNOUNCEMENT_SEND] Calling bot at: http://localhost:3001/api/announcements/send
[ANNOUNCEMENT_SEND] Bot response: { success: true, recipientCount: 1 }
```

Et dans le terminal du bot:

```
✅ Announcement received: cmkpii7zx0005h070zzyfqx6i
📱 Found 1 recipient(s)
📤 Sending to +79966596566...
✅ Message sent successfully
📊 Announcement sent: 1/1
```

### 2. Vérifier sur WhatsApp

Vous devriez avoir reçu le message directement sur WhatsApp.

**Si vous n'avez rien reçu:**
- Vérifiez que votre numéro est correct (avec le code pays)
- Vérifiez que votre numéro WhatsApp est actif
- Consultez les logs du bot pour les erreurs

### 3. Vérifier dans la Base de Données

**Via Prisma Studio:**

```bash
npx prisma studio
# → http://localhost:5555
```

Allez sur `AnnouncementBot` et cherchez votre annonce:

```
Colonne       | Valeur
--------------|---------------
id            | cmkpii7zx0005h070zzyfqx6i
title         | Test ScoolGui → Bot WhatsApp
status        | SENT ✅
sentCount     | 1 ✅
failedCount   | 0 ✅
sentAt        | 2026-01-25 14:30:22
```

---

## 🔧 Troubleshooting

### Problème 1: "Non autorisé (401)"

**Symptôme:** Erreur `Authorization failed`

**Cause:** Le token du bot ne correspond pas

**Solution:**
```bash
# Vérifiez dans .env de ScoolGui
BOT_API_SECRET=scoolgui_bot_secret_2026_ultra_secure_key_xyz789

# Vérifiez dans .env du bot - DOIT être identique
BOT_API_SECRET=scoolgui_bot_secret_2026_ultra_secure_key_xyz789
```

### Problème 2: "Cannot connect to bot"

**Symptôme:** `Error: fetch failed` ou `ECONNREFUSED`

**Cause:** Le bot n'est pas en ligne

**Solution:**
```bash
# Terminal du bot
cd chemin\vers\votre\bot
npm start

# Vérifiez que vous voyez:
# ✅ Server running on port 3001
```

### Problème 3: "0 destinataires trouvés"

**Symptôme:** L'annonce est envoyée mais à personne

**Cause:** Aucun utilisateur n'a de numéro de téléphone

**Solution:**
```bash
# Via Prisma Studio
npx prisma studio

# Allez sur User table
# Modifiez un utilisateur
# Ajoutez un phone: +79966596566
# Sauvegardez
```

### Problème 4: "Annonce introuvable"

**Symptôme:** Le bot dit que l'annonce n'existe pas

**Cause:** L'ID fourni ne correspond à aucun record

**Solution:**
- Allez sur Prisma Studio
- Vérifiez que l'annonce existe dans la table `AnnouncementBot`
- Copiez l'ID exact

### Problème 5: "Message non reçu sur WhatsApp"

**Symptôme:** L'annonce est "SENT" mais pas de message

**Cause Possible:** Green-API quota dépassé, numéro invalide, ou WhatsApp non connecté

**Vérification:**
```bash
# 1. Vérifiez les logs du bot
# 2. Vérifiez le numéro de téléphone (format: +code_pays_numero)
# 3. Connectez-vous à https://console.green-api.com pour vérifier le quota
```

---

## 📚 Références Rapides

### Endpoints API

**Test de Connexion (GET):**
```bash
curl http://localhost:3000/api/announcements/test \
  -H "Authorization: Bearer your_token"
```

**Créer et Envoyer (POST):**
```bash
curl -X POST http://localhost:3000/api/announcements/test \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test",
    "message": "Ceci est un test"
  }'
```

### Prisma Studio

```bash
# Ouvrir Prisma Studio
npx prisma studio

# URL: http://localhost:5555
```

### Ports Importants

| Service | Port | URL |
|---------|------|-----|
| ScoolGui | 3000 | http://localhost:3000 |
| Bot | 3001 | http://localhost:3001 |
| Prisma Studio | 5555 | http://localhost:5555 |
| Green-API | - | https://api.green-api.com |

---

## ✨ Étapes de Succès Complet

```
✅ Étape 1: ScoolGui et Bot en ligne
✅ Étape 2: Configuration (.env correcte)
✅ Étape 3: Utilisateur avec téléphone
✅ Étape 4: Accéder au panneau de test
✅ Étape 5: Vérifier tous les checks
✅ Étape 6: Envoyer l'annonce de test
✅ Étape 7: Message reçu sur WhatsApp
✅ Étape 8: Status "SENT" dans DB
```

**Une fois tout ça fait = INTÉGRATION RÉUSSIE! 🎉**

---

## 📞 Support

Si vous rencontrez un problème:

1. **Vérifiez les logs** du bot et de ScoolGui
2. **Consultez le Troubleshooting** ci-dessus
3. **Utilisez Prisma Studio** pour vérifier les données
4. **Testez avec curl** si l'UI ne marche pas

