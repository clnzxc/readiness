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
| Food, symptoms, poo, flare flags, drinks, habits, strength sets, sprints, soreness, blood pressure, weight and notes | Yes | `Readiness/readiness-log.json` for this year, one `readiness-log-YYYY.json` for each past year |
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

Each food you log is split into ingredients with typical grams for one serve, and you can edit any recipe. The app adds up six FODMAPs across everything eaten in a sitting and compares them with published low-FODMAP limits. After 21 days with food and a stomach check-in, it looks for links between those amounts and each symptom, using shuffled days to judge what chance alone would produce. A FODMAP is only named once it beats that test. Until then it says **Not enough data yet** or **Not proven yet**, and neither means a food is safe.

You can flag a day as **Match day nerves**, **Ill** or **Travel**. Flagged days stay in the diary and are left out of the food and poo tests. Flag the event, not the bad stomach, or the results will be skewed.

- The ingredient table is this project's own estimate from published papers and public food lists. It holds no data from the Monash University FODMAP Diet app and isn't linked to Monash University.
- You can load a private food file (`strap-foods` JSON) to use your own figures. It stays in that browser and isn't synced.
- Rehab exercises (light band and control work) are logged and shown on the week strip, but don't add to load unless you rate the session. They never count as a hard session in the plan. Neither do leg exercises with no weight added, apart from jumps.
- The poo log records shape (seven-point scale), stickiness and warning signs. It runs the same kind of test against FODMAPs, fat, alcohol, caffeine, spicy food and magnesium. Stickiness has barely been studied, so treat it as your own pattern.
- A result is a pattern, not a diagnosis. In tests on made-up diaries, FODMAPs that act slowly were often missed.

## Your week

**Your week** on Today is the only place the app gives training advice, and the line at the top of Today is taken from it.

- Two rows show the last 7 days and the next 7. Each dot is an activity: grey is done, green is coming up from your own history (games, training nights and things you did on that weekday in at least 3 of the last 4 weeks), and blue is advised. Tap a day to see what the dots are, then tap a session for its plan.
- Session doses come from the owner's reading list or from papers cited more than 100 times. Sources stay behind **Where it's from**. When the studies give no number, the app says so.
- It places sessions on the 7 days so that as few published spacing rules as possible are broken: about 48 hours after a game or hard session, none in the 48 hours before a game, sprint days 48 hours apart, and heavy legs and intervals on different days. A session with no clear spot is listed, not hidden. It never blocks training.
- Which sessions go in each part of the season, and choosing between equally good weeks, are this app's own.
- Readiness, energy, load and sleep scores are facts and estimates. They don't change the plan. If two or more body signals are off, Today says so above it.
- Lifting counts towards load as effort (1 to 10) × minutes (Foster 2001), less any heart rate points from the same session. Halving it to match heart rate points is this app's own.

## How every number is worked out

[METHODS.md](METHODS.md) lists the formula and source behind each metric, what is this app's own choice, and the known gaps. It's checked against the code for every release with `node tools/methods.mjs`.

## Limits

- Tested with made-up Amazfit/Zepp OS databases. Other Gadgetbridge devices store data differently and may not work.
- Readiness multiplies four parts: HRV with resting heart rate, sleep, load and stress. Its weights and cut-offs haven't been tested in a study.
- Scores are estimates based on published studies and your own history. The weights and cut-offs are this app's own choices.
- Water amounts are rough estimates for healthy adults, built from published equations. They haven't been tested against weighed sweat loss. Don't follow them if you've been told to limit fluids.
- The sleep score has two parts. Last night uses time asleep and time awake. The 7-night score adds sleep debt and regularity. The 7-hour mark comes from the adult sleep guideline, and the points, cut-offs and weights are this app's own choice. Sleep stages don't change it.
- Sleep stages come from the band. The confidence score checks them against heart rate and movement and hasn't been tested against a sleep lab.
- "What affects you" shows links in your own log, not proof of cause.
- This isn't a medical device and doesn't diagnose anything.

## Code

Plain HTML, CSS and JavaScript with no build step.

| File | Does |
|---|---|
| `js/data.js` | Reads the export |
| `js/confidence.js` | Checks how believable each night's sleep stages are |
| `js/model.js` | Works out the scores. No advice |
| `js/ui.js` | Pages and charts |
| `js/log.js` | Food and symptom log, backup file |
| `js/measure.js` | Blood pressure, weight and notes |
| `js/energy.js` | Energy, stress and recovery |
| `js/habits.js` | Habits and what affects you |
| `js/strength.js` | Strength logging and progress |
| `js/exercises.js` | Exercise list: weights, bodyweight, bands, other gear and rehab |
| `js/age.js` | Body age dial and trend |
| `js/weather.js` | Local weather reminders |
| `js/sore.js` | Evening soreness check-in |
| `js/water.js` | How much to drink, from sweat estimates |
| `js/drive.js` | Google Drive sync |
| `js/folder.js` | One-tap loading from a remembered folder |
| `js/kinds.js` | Activity names, from Gadgetbridge |
| `js/coach.js` | Your week: plan, week strip, session sheets, sources and rules |
| `js/cycle.js` | Season week, this week against the last four, sprint log |
| `js/lift.js` | Adds lifting effort to load |
| `js/fodmap.js` | Ingredients and FODMAP amounts |
| `js/gut.js` | The statistics behind food patterns |
| `js/gutui.js` | FODMAP and food pattern screens, Gut and health card, flare flags |
| `js/poo.js` | Poo log |
| `js/init.js` | Starts the app |
| `js/config.js` | Your Google client ID |
| `tools/methods.mjs` | Checks and refreshes METHODS.md. Not part of the app |

To run it locally: `python3 -m http.server`, then open `http://localhost:8000`.

## Licence

[AGPL-3.0](LICENSE), because the activity list comes from Gadgetbridge, which uses the same licence. The weights list is mostly from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain). Also includes [sql.js](vendor/sql.js-LICENSE) (MIT) and [IBM Plex Sans](fonts/IBM-Plex-Sans-LICENSE) (OFL 1.1). Not affiliated with Gadgetbridge, Zepp or Google.
