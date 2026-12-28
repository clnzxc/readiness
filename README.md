# Strap

A phone-friendly web app for people who use [Gadgetbridge](https://gadgetbridge.org) with an Amazfit or Zepp OS band. Load a Gadgetbridge export and see readiness, training load, sleep, HRV, energy, stress, recovery, activities and an estimated body age. It also has a log for food, gut symptoms, habits, supplements and strength sets, and compares what you log with your next day's sleep, readiness and energy.

There is no server and no tracking. Exports are read in your browser. If you turn on Google Drive sync, your data goes to your own Drive and nowhere else. The optional local weather sends only a place, never health data.

## Use it

1. In Gadgetbridge, open **Data management** and export your data (`.zip` or `.db`).
2. Open the app and choose that file. On Android, once the app is installed, you can also share the file to it.
3. Open **Your details** and add your birth year, sex, height, weight and maximum heart rate.

To run your own copy with Drive sync, follow [SETUP.md](SETUP.md).

## Fetch new data when the app opens (Android, optional)

A web page can't start another app, so this uses [MacroDroid](https://www.macrodroid.com). Make two macros:

| Macro | Trigger | Action (Send Intent, broadcast) |
|---|---|---|
| Strap ask | Webhook (URL) | `nodomain.freeyourgadget.gadgetbridge.command.ACTIVITY_SYNC` |
| Strap export | Intent received: `nodomain.freeyourgadget.gadgetbridge.action.ACTIVITY_SYNC_FINISH` | `nodomain.freeyourgadget.gadgetbridge.command.TRIGGER_DATABASE_EXPORT` |

**Keep them separate.** If the macro that waits for a finished sync also starts one, it loops forever and drains the phone and the band.

Opening the app (once each time, at least 15 minutes apart) or tapping **Load latest** then runs it, and the app looks for the new file once, 90 seconds later. With this set up, Auto fetch and Auto export can stay off in Gadgetbridge to save battery. Paste the webhook link into **Your details** in the app. The link stays on your device and the call carries no health data, but it does go through MacroDroid's server. Don't put the link in this repository.

## What is stored where

| Data | In the browser | In your Drive, if sync is on |
|---|---|---|
| Food, symptoms, drinks, habits, strength sets, blood pressure, weight and notes | Yes | `Readiness/readiness-log.json` for this year, one `readiness-log-YYYY.json` for each past year |
| Settings, activity names, joins and splits | Yes | `Readiness/readiness-log.json` |
| Your recipes | Yes | `Readiness/readiness-log.json` |
| Your private food file | Yes | No |
| Your town for local weather | Yes | No |
| Processed band data | Yes | `Readiness/readiness-band.json` |
| Original Gadgetbridge export | No | No |

- The app asks for the `drive.file` permission, so it can only reach files it created.
- The Google token is saved in this browser until Google ends it, after about an hour. It only reaches files this app made. The next thing you log renews it, which may briefly open a Google window.
- Only files that changed are sent or fetched, so a long diary doesn't slow down syncing.
- When two devices have both changed, log entries from both are kept and the newest settings win.

## Local weather (optional)

Choose a town on **Today** to get heat, water and sun reminders. The app sends the town you search for, or your location rounded to about 1 km, to [Open-Meteo](https://open-meteo.com) and nothing else. The free service is for non-commercial use, and its data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Food, FODMAPs and your stomach

Each food you log is split into ingredients with typical grams for one serve, and you can edit any recipe. The app adds up six FODMAPs across everything eaten in a sitting and compares them with published low-FODMAP limits. After 21 days with food and a stomach check-in, it looks for links between those amounts and each symptom, using shuffled days to judge what chance alone would produce.

- The ingredient table is this project's own estimate from published papers and public food lists. It holds no data from the Monash University FODMAP Diet app and isn't linked to Monash University.
- You can load a private food file (`strap-foods` JSON) to use your own figures. It stays in that browser and isn't synced.
- The weekly plan arranges sessions by muscle group around training nights, games and how you've recovered before. It never blocks anything. Studies back the direction; the mix and spacing scores are this app's own.
- Lifting counts towards load as effort (1 to 10) × minutes, less any heart rate points from the same session. Hard leg sessions hold back sprint advice for 48 to 72 hours. The scaling and cut-offs are this app's own.
- The poo log records shape (seven-point scale), stickiness and warning signs. It runs the same kind of test against FODMAPs, fat, alcohol, caffeine, spicy food and magnesium. Stickiness has barely been studied, so treat it as your own pattern.
- A result is a pattern, not a diagnosis. In tests on made-up diaries, common FODMAPs such as fructans were usually missed.

## Limits

- Tested with made-up Amazfit/Zepp OS databases. Other Gadgetbridge devices store data differently and may not work.
- Scores are estimates based on published studies and your own history. The weights and cut-offs are this app's own choices.
- Water amounts are rough estimates for healthy adults, built from published equations. They haven't been tested against weighed sweat loss. Don't follow them if you've been told to limit fluids.
- Sleep stages come from the band. The confidence score checks them against heart rate and movement and hasn't been tested against a sleep lab.
- "What affects you" shows links in your own log, not proof of cause.
- This isn't a medical device and doesn't diagnose anything.

## Code

Plain HTML, CSS and JavaScript with no build step.

| File | Does |
|---|---|
| `js/data.js` | Reads the export |
| `js/confidence.js` | Checks how believable each night's sleep stages are |
| `js/model.js` | Works out the scores |
| `js/ui.js` | Pages and charts |
| `js/log.js` | Food and symptom log, backup file |
| `js/measure.js` | Blood pressure, weight and notes |
| `js/energy.js` | Energy, stress and recovery |
| `js/habits.js` | Habits and what affects you |
| `js/strength.js` | Strength logging and progress |
| `js/exercises.js` | Exercise list |
| `js/age.js` | Body age dial and trend |
| `js/weather.js` | Local weather reminders |
| `js/sore.js` | Evening soreness check-in |
| `js/water.js` | How much to drink, from sweat estimates |
| `js/drive.js` | Google Drive sync |
| `js/folder.js` | One-tap loading from a remembered folder |
| `js/kinds.js` | Activity names, from Gadgetbridge |
| `js/config.js` | Your Google client ID |

To run it locally: `python3 -m http.server`, then open `http://localhost:8000`.

## Licence

[AGPL-3.0](LICENSE), because the activity list comes from Gadgetbridge, which uses the same licence. The exercise list is mostly from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain). Also includes [sql.js](vendor/sql.js-LICENSE) (MIT) and [IBM Plex Sans](fonts/IBM-Plex-Sans-LICENSE) (OFL 1.1). Not affiliated with Gadgetbridge, Zepp or Google.
