# Indovina il piatto

Gioco: guardi una clip di 15, 30 o 60 secondi presa dalla parte centrale di uno dei circa 500 video del canale YouTube Grandpa Kitchen e scegli il piatto giusto tra 4 (nomi come nei titoli, risposte sbagliate con ingredienti in comune).

- **Gioca nel browser:** https://purpleufo.github.io/indovina-il-piatto/
- **App Android:** scarica `IndovinaIlPiatto.apk` dall'ultima [Release](https://github.com/PurpleUfo/indovina-il-piatto/releases/latest).

## Com'è fatto

- `videos.js` – elenco dei video (id, nome del piatto, durata, ingredienti), generato da `tools/catalog.py`.
- `index.html` – il gioco (anche installabile da Chrome come app, grazie a `manifest.webmanifest` e `sw.js`).
- `android/` – app Android che apre il gioco con l'avvio automatico dei video abilitato.
- `.github/workflows/android.yml` – compila l'APK e lo pubblica nelle Release a ogni modifica della cartella `android/`.

La chiave `android/app/release.keystore` serve solo a firmare l'APK così gli aggiornamenti si installano sopra la versione precedente.
