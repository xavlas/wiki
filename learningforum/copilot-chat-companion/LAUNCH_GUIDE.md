# 🚀 Guide Ultime de Lancement

Tout est prêt ! Voici comment démarrer **Copilot Chat Companion** en 3 étapes.

---

## 📥 Étape 1 : Démarrer le serveur Whisper

**Dans un NOUVEAU terminal** :

```bash
cd copilot-chat-companion
./run-whisper.sh
```

Tu devrais voir :
```
🎙️ Loading Whisper model...
✓ Model loaded

🚀 Starting Whisper API server on http://localhost:8000

Endpoints:
  GET  /health     - Health check
  GET  /           - API info
  POST /asr        - Transcribe audio

To transcribe from CLI:
  curl -F 'audio_file=@audio.wav' http://localhost:8000/asr

Press Ctrl+C to stop
```

✅ Si tu vois ça, Whisper est prêt !

---

## 🖥️ Étape 2 : Lancer l'app Electron

**Dans ton terminal actuel** :

```bash
npm start
```

Une **fenêtre Electron** devrait s'ouvrir avec :
```
🎙️ Copilot Chat Companion
Voice-first conversations with Copilot
```

✅ Si tu vois ça, l'app est prête !

---

## 🎤 Étape 3 : Tester la conversation

1. **Vérifie la config** : Clique ⚙️ Settings
   - ✅ Whisper Endpoint: `http://localhost:8000/asr`
   - ✅ MCP Port: `3001`

2. **Fais un test**
   - Clique 🎤 **Record**
   - Dis quelque chose : _"Bonjour, comment fonctionne cette app ?"_
   - Clique ⏹️ **Stop**
   - Attends...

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
