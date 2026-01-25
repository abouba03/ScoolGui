# 🎯 Réponses aux Questions du Bot WhatsApp

## ❓ Question 1: Comment créer l'annonce depuis ScoolGui?

### ✅ OUI, vous avez un formulaire complet!

**Page:** `/scoolgui/admin/announcements/new`
**Fichier:** `NewAnnouncementForm.tsx` (522 lignes)

Le formulaire supporte:
- ✅ Titre et message
- ✅ Image optionnelle (upload)
- ✅ 4 types de ciblage:
  - `ALL` - Tous les utilisateurs
  - `CLASSROOM` - Classes spécifiques
  - `SUBSCRIPTION` - Par statut d'abonnement
  - `SPECIFIC_USERS` - Utilisateurs spécifiques
- ✅ Sauvegarde en brouillon
- ✅ Envoi immédiat

---

## ❓ Question 2: Comment appelle-t-il l'API du bot?

### **Flux d'envoi:**

```
1. Admin crée une annonce
   ↓
2. POST /api/announcements
   {
     "title": "...",
     "message": "...",
     "imageUrl": "...",
     "targetType": "ALL",
     "targetIds": []
   }
   ↓
3. Annonce sauvegardée en DB (status: "DRAFT")
   ↓
4. Admin clique "Envoyer maintenant"
   ↓
5. POST /api/announcements/{id}/send
   ↓
6. ScoolGui appelle le bot:
   POST http://localhost:3001/api/announcements/send
   {
     "announcementId": "cmkpii7zx0005h070zzyfqx6i"
   }
   ↓
7. Bot reçoit, récupère l'annonce dans DB
   ↓
8. Bot récupère les destinataires (WHERE phone NOT NULL)
   ↓
9. Bot envoie via Green-API → WhatsApp
   ↓
10. ✅ Messages reçus sur WhatsApp
```

---

## 🚨 Question 3: Le VRAI problème - AUCUN TÉLÉPHONE!

### **Diagnostic:**

Dans `NewAnnouncementForm.tsx` ligne 70:

```typescript
const res = await fetch("/api/announcements/preview", {
  body: JSON.stringify({ targetType, targetIds }),
});
// Retourne: count = 0
```

**POURQUOI?** Parce que:

```sql
SELECT COUNT(*) FROM "User" WHERE phone IS NOT NULL
-- Résultat: 0
-- ❌ Aucun utilisateur n'a de téléphone!
```

Le bot cherche:

```typescript
// Dans le bot (Node.js)
let users = await prisma.user.findMany({
  where: { phone: { not: null } },
  select: { id: true, phone: true, firstName: true }
});
// Retourne: [] (tableau vide!)
```

**Résultat:** `sentCount = 0`, `failedCount = 0`

---

## ✅ Solution: Ajouter des Téléphones aux Utilisateurs

### **3 Options (du plus facile au plus complet):**

### **Option 1: Prisma Studio (Plus facile - 2 min)**

```bash
cd C:\Users\Abouba\Desktop\ScoolGui
npx prisma studio
# → http://localhost:5555
```

Actions:
1. Cliquez sur `User` table
2. Sélectionnez un utilisateur existant
3. Modifiez le champ `phone`
4. Entrez: `+79966596566` (ou votre numéro)
5. Cliquez "Save 1 change"

**Format accepté:** `+<code_pays><numéro>`
- ✅ +33612345678 (France)
- ✅ +2250700000000 (Côte d'Ivoire)
- ✅ +79966596566 (Russie)

### **Option 2: SQL dans Prisma Studio**

1. Prisma Studio → click `SQL Editor` en bas
2. Exécutez:

```sql
-- Ajouter un numéro à un utilisateur spécifique
UPDATE "User" 
SET phone = '+79966596566' 
WHERE email = 'abouba1703@gmail.com';

-- Ou ajouter à TOUS les utilisateurs
UPDATE "User" 
SET phone = '+79966596566' 
WHERE phone IS NULL;
```

### **Option 3: Page Web (Notre nouvelle création)**

Je viens de créer une page pour que les utilisateurs ajoutent leur téléphone:

**URL:** `http://localhost:3000/add-phone`

**Fichiers créés:**
- `components/add-phone-number.tsx` - Composant UI
- `app/api/user/phone/route.ts` - Endpoint pour sauvegarder
- `app/add-phone/page.tsx` - Page

**Comment ça fonctionne:**
1. Utilisateur va sur `/add-phone`
2. Entre son numéro WhatsApp: `+79966596566`
3. Clique "Ajouter le Numéro"
4. POST `/api/user/phone` sauvegarde dans DB

---

## 🧪 Test Complet Après Ajout de Téléphone

### **Étape 1: Ajouter un téléphone à un utilisateur**

Via Prisma Studio → User → Modifiez phone

### **Étape 2: Vérifier que c'est sauvegardé**

```bash
npx prisma studio
# Allez dans User table
# Vérifiez que le phone est ≠ null
```

### **Étape 3: Créer une annonce**

1. Allez sur `/scoolgui/admin/announcements/new`
2. Remplissez:
   - Titre: "Test"
   - Message: "Ceci est un test"
   - Ciblage: "ALL"
3. Cliquez "Envoyer maintenant"

### **Étape 4: Vérifier l'envoi**

**Vous verrez:**

```
previewCount: 1 (au lieu de 0)
↓
Annonce créée
↓
Bot reçoit l'ID
↓
Bot trouve 1 utilisateur avec téléphone
↓
Bot envoie via Green-API
↓
✅ Message reçu sur WhatsApp!
```

---

## 📝 Résumé du Flux Complet

```
1. Admin: /add-phone
   ↓ Ajoute numéro WhatsApp
   ↓
2. Admin: /scoolgui/admin/announcements/new
   ↓ Crée une annonce
   ↓
3. FormAPI: POST /api/announcements
   ↓ Sauvegarde en DB (DRAFT)
   ↓
4. FormAPI: POST /api/announcements/{id}/send
   ↓ Statut → PENDING
   ↓
5. ScoolGui: POST http://localhost:3001/api/announcements/send
   ↓ Appelle le bot
   ↓
6. Bot: Récupère annonce + utilisateurs
   ↓
7. Bot: POST Green-API/sendMessage
   ↓ Envoie via WhatsApp
   ↓
8. ✅ Message reçu!
   ↓ Statut → SENT
```

---

## 🎯 Checklist Finale

- [ ] Au moins 1 utilisateur a un `phone` (format: +pays+numéro)
- [ ] Prisma Studio confirme: `SELECT COUNT(*) FROM "User" WHERE phone NOT NULL` = 1+
- [ ] Allez sur `/scoolgui/admin/announcements/new`
- [ ] Vérifiez que preview count > 0
- [ ] Créez et envoyez une annonce
- [ ] Bot logs montrent: "Found X recipient(s)"
- [ ] ✅ Message reçu sur WhatsApp!

---

## 📱 Nouvelles Pages/Endpoints

### **Pages Créées:**
- `http://localhost:3000/add-phone` - Ajouter téléphone
- `http://localhost:3000/scoolgui/admin/announcements/test` - Tester le système

### **Endpoints Créés:**
- `POST /api/user/phone` - Sauvegarder le téléphone
- `GET|POST /api/announcements/test` - Tester la connexion

### **Pages Existantes:**
- `http://localhost:3000/scoolgui/admin/announcements` - Liste des annonces
- `http://localhost:3000/scoolgui/admin/announcements/new` - Créer une annonce

---

## 🔧 Debug: Si ça marche pas

### **Problème:** `previewCount = 0`

```bash
# Vérifier les users avec téléphone
npx prisma studio
# User table → cherchez un phone ≠ null
```

### **Problème:** `Bot offline`

```bash
# Vérifier le bot
# Terminal 1: Bot doit tourne sur port 3001
# Terminal 2: ScoolGui sur port 3000
npm start  # dans bot folder
npm run dev  # dans ScoolGui folder
```

### **Problème:** `Message non reçu sur WhatsApp`

```bash
# Vérifier:
1. Numéro format: +code_pays+numéro (ex: +79966596566)
2. Green-API credentials dans .env (INSTANCE_ID + TOKEN)
3. Logs du bot pour erreurs Green-API
```

