# WatchMeTravel

https://github.com/RasHaslund/WatchMeTravel.git

WatchMeTravel er en rejsedagbog udviklet som eksamensprojekt i React Native. Du kan samle postkort fra en rejse og lade andre brugere følge med i dine oplevelser.

## Funktioner

- Opret en profil, og log ind med e-mail og adgangskode.
- Opret rejser med sted, datoer og forsidebillede under **Mine rejser**.
- Opret postkort med et billede og en note, og find dem igen på den tilhørende rejse.
- Se andre brugeres profiler, rejser og postkort under **Andres rejser**.

## Teknologi

Appen er bygget med **React Native, Expo Router og TypeScript**. Firebase Auth håndterer login, Firestore gemmer profiler, rejser og postkort, og Firebase Storage gemmer billedfilerne.

## Kør appen på iOS

Brug macOS med Xcode og en iPhone-simulator. Læg `GoogleService-Info.plist` fra dit Firebase-projekt på den sti, der er angivet i `app.json`. Firebase-projektet skal have e-mail-login, Firestore og Storage aktiveret med appens adgangsregler.

Kør fra projektmappen:

```bash
npm install
npx expo run:ios
```

Brug appens development build til at afprøve billedupload.
