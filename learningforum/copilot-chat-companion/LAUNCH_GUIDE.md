# 🚀 Guide Ultime de Lancement

Tout est prêt ! Voici comment démarrer **Copilot Chat Companion**.

---

## ⚡ **OPTION RAPIDE : Lancer tout d'un coup**

**macOS / Linux :**
```bash
npm run launch-all
```

**Windows :**
```powershell
npm run launch-all:ps
```

Cela démarre **automatiquement** :
- ✅ Whisper server (port 8000)
- ✅ Electron app
- ✅ Gestion des erreurs et logs

Press **Ctrl+C** pour tout arrêter proprement.

---

## 📥 **OPTION MANUELLE : Lancer séparément**

Si tu préfères plus de contrôle, utilise deux terminaux :

### Terminal 1 - Whisper
```bash
./run-whisper.sh
```

### Terminal 2 - Electron App
```bash
npm start
```

---

## 🎤 Tester la conversation

Une fois l'app lancée :

1. **Vérifie la config** : Clique ⚙️ Settings
   - ✅ Whisper Endpoint: `http://localhost:8000/asr`
   - ✅ MCP Port: `3001`

2. **Fais un test**
   - Clique 🎤 **Record**
   - Dis quelque chose : _"Bonjour, comment fonctionne cette app ?"_
   - Clique ⏹️ **Stop**
   - Attends 5-10 secondes (Whisper est lent au premier appel)

3. **Résultats attendus**
   - 🔤 Ton texte transcrit s'affiche
   - 🤖 Copilot répond (si VS Code est ouvert)
   - 💬 Réponse affichée dans le chat

---

## ⚠️ Dépannage Rapide

### "Whisper not running on port 8000"
→ Assure-toi d'exécuter `./run-whisper.sh` dans une autre terminal

### "Audio not transcribing"
→ Vérifie que Whisper server affiche "✓ Model loaded"

### "Copilot not responding"
→ VS Code doit être **ouvert** avec Copilot installé

### ❌ "EADDRINUSE: address already in use :::3001"
→ Le port 3001 est déjà utilisé par une instance précédente

**Solutions rapides :**
```bash
# Option 1 : Utiliser le script cleanup
./cleanup.sh

# Option 2 : Tuer le process manuellement
kill $(lsof -t -i :3001)

# Option 3 : Redémarrer ta machine
```

### App qui crash
→ Vérifie la console pour les errors  
→ Utilise `./cleanup.sh` pour libérer les ports
→ Redémarre : `npm start`

---

## 🔗 Commandes Importantes

```bash
# Lancer avec vérifications complètes
npm run launch

# Juste l'app (pas de vérification)
npm start

# Avec DevTools (pour déboguer)
npm run dev

# Tests
npm test

# Cocher les tests
npm run test:watch
```

---

## 🎯 Prêt ?

```bash
# Terminal 1 - Whisper
./run-whisper.sh

# Terminal 2 - App
npm start
```

**Le chat fonctionne avec tu enregistres l'audio ! 🎤✨**

---

**Des questions ?** Vérifie [QUICKSTART.md](QUICKSTART.md) ou [README.md](README.md)
