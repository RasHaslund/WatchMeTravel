# WatchMeTravel

## Kør mobilappen i iPhone-simulatoren

```sh
npm ci
npm run ios
```

Expo bygger en development client med React Native Firebase. iOS-registreringen har bundle-ID `com.watchmetravel.app` i det eksisterende Firebase-projekt `watchmetravel`. Læg den tilhørende `GoogleService-Info.plist` ved siden af `app.json`, hvis filen mangler lokalt. Til senere opstart med den installerede app kan du bruge `npm start`. Webversionen bruger samme Firebase-projekt via Firebase JS SDK og starter med `npm run web`.

## Billeder i Firebase

| Billede | Sti i Storage | Felter i Firestore |
| --- | --- | --- |
| Profilbillede | `profile-avatars/{uid}/avatar.jpg` | `users/{uid}`: `avatarPath`, `avatarUrl` |
| Rejseforside | `travel-covers/{uid}/{travelId}.jpg` | `travels/{travelId}`: `coverImagePath`, `coverImageUrl` |
| Postkortbillede | `postcard-images/{uid}/{travelId}/{postId}.jpg` | `postcards/{postId}`: `imagePath`, `imageUrl`, `travelId`, `ownerId` |

Indloggede brugere kan læse de delte billeder. Skrivning er begrænset til brugerens egen Storage-sti, og Firestore kontrollerer, at et postkort hører til brugerens egen rejse. Eksisterende rejser med en URL læses fortsat af appen. Profiler uden en avatar-URL vises med brugerens initialer.

Reglerne ligger i `firestore.rules` og `firebase-storage.rules` og kan publiceres med `firebase deploy --only firestore:rules,storage --project watchmetravel`.

## Demo med to konti

1. Log ind som konto A på simulatoren. Åbn **Mine rejser**, vælg en forside og gem rejsen.
2. Log ud, og log ind som konto B. Find A under **Andres rejser**, og kontrollér, at forsiden vises.
3. Log ind som A igen. Prøv **Skift profilbillede**, og åbn rejsen for at oprette et postkort med billede.
4. Log ind som B, og kontrollér, at det nye profilbillede og postkortbilledet vises.
