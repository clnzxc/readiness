# How Strap works everything out

<!-- auto:version -->
**Describes Strap version 23.**
<!-- /auto:version -->

This lists every number Strap shows, how it's calculated and where the method comes from. It also says which parts are Strap's own choice.

**Strap isn't a medical device.** Its combined scores are estimates. None has been tested against a sleep lab, a fitness lab or health outcomes. Studies support many of the pieces, but no study supports the finished scores.

## Contents

1. [How to read this](#1-how-to-read-this)
2. [Where the data comes from](#2-where-the-data-comes-from)
3. [Sleep](#3-sleep)
4. [HRV and body signals](#4-hrv-and-body-signals)
5. [Training load](#5-training-load)
6. [Readiness](#6-readiness)
7. [Stress and energy](#7-stress-and-energy)
8. [Body age](#8-body-age)
9. [Strength](#9-strength)
10. [Your week](#10-your-week)
11. [Stomach, FODMAPs and poo](#11-stomach-fodmaps-and-poo)
12. [Habits](#12-habits)
13. [Water and weather](#13-water-and-weather)
14. [Things that are only recorded](#14-things-that-are-only-recorded)
15. [Known gaps](#15-known-gaps)
16. [All sources](#16-all-sources)
17. [Keeping this up to date](#17-keeping-this-up-to-date)
18. [Version history](#18-version-history)

## 1. How to read this

Each part has one of four labels.

| Label | Meaning |
|---|---|
| **Published** | The formula or number comes from the source named |
| **Adapted** | A published finding, turned into points or years by Strap |
| **Strap's own** | A choice made for this app. No study gives it |
| **Band** | The band worked it out. Strap can't see how |

### At a glance

| Metric | Main basis | Strap's own part |
|---|---|---|
| Sleep score | 7-hour sleep guideline | Points, cut-offs and weights |
| HRV | Your own earlier nights | Score scale |
| Body signals | Your own earlier nights | Cut-offs for "off" |
| Load | Band's workout load, recent days weighted more | Zone points if the band gives none |
| Strain | Foster's 1998 formula | Using the band's load in it |
| Training effect | Band | A backup estimate |
| Readiness | HRV, resting heart rate, sleep, load, stress | Starting weights, limits and scales |
| Stress | Band | Word bands |
| Energy | Training impulse formula | Nearly everything else |
| Body age | Published fitness formula and death-risk studies | Turning risk into years |
| Your week | Published session doses and spacing | Which sessions, and choosing between equal weeks |
| FODMAPs | Published low-FODMAP limits | Serve sizes, most food values, colours |
| Symptom index | Your check-ins and poo log | Weights and cut-offs |
| Food patterns | Published shuffling method and gut timing | Cut-offs and labels |
| Water | Published energy and sweat equations | Limits, timing and error range |

Two terms are used throughout:

- **Average** is the plain mean. **Median** is the middle value.
- **SD** (standard deviation) is how much your own readings normally vary.

## 2. Where the data comes from

Strap reads a Gadgetbridge export on your device.

| Reading | How Strap uses it |
|---|---|
| Heart rate | One value a minute, from 31 to 239 bpm. Up to 400 days |
| Sleep times and stages | **Band.** If the band saved no full record, Strap rebuilds stages from its minute data and marks them as estimated |
| HRV | Average of the readings taken while asleep, leaving out time awake. Needs 6 readings |
| Resting heart rate | **Band.** The day's latest value |
| Breathing rate, SpO₂, skin temperature | Average of the night's readings |
| Stress | **Band.** 0 to 100, averaged into 5-minute blocks. Last 60 days |
| Steps, workouts, calories, VO₂max | **Band** |

A sleep belongs to the day it ends. Main sleeps under 2 hours are dropped. Any other sleep on the same day counts as a nap if it has 20 minutes or more asleep and doesn't overlap the main one.

## 3. Sleep

### Last night's score

**Time asleep points − points for time awake**, kept between 0 and 100.

| Time asleep | Points |
|---|---|
| 7 h to 8 h 30 | 100 |
| 6 h to 7 h | 100, less 12 for each hour under 7 |
| Under 6 h | 88, less 20 for each hour under 6 |
| Over 8 h 30 | 100, less 8 for each hour over |

| Time awake | Points off |
|---|---|
| 30 minutes or less | 0 |
| 31 to 60 minutes | 10 |
| Over 60 minutes | 20 |

- Time asleep is deep + light + REM. Naps don't count here. See Naps below.
- If a night has no stages, Strap assumes 90% of it was sleep and takes nothing off for time awake.
- **Example:** 6 h 18 asleep and 30 minutes awake is 100 − (0.7 × 12) − 0 = **92**.

| Part | Basis |
|---|---|
| 7 hours as the mark | **Published.** Watson 2015, the adult sleep guideline |
| Steeper drop under 6 hours | **Adapted.** In Prather 2015, 6 hours or less went with about 4 times the odds of a cold. Between 6 and 7 hours made no clear difference |
| Losing points for long sleep | **Adapted.** García-Perdomo 2019 linked more than 9 hours to higher mortality, though illness may explain it. Starting at 8 h 30 is **Strap's own** |
| Points per hour | **Strap's own** |
| Awake cut-offs | **Strap's own.** The Ohayon 2017 panel was stricter: 20 minutes or less is good and 41 or more is poor |

### 7-night score

**½ × average nightly score + ¼ × sleep debt score + ¼ × regularity score.** Needs 3 of the last 7 nights.

- **Sleep debt score** = 100 − 12 for each hour of debt. Debt adds up how far each night fell short of 7 hours. Long nights don't cancel it. With fewer than 7 nights, it's scaled up to a full week.
- **Regularity score** = 100 − 15 × (SD of hours asleep) − 15 × (SD of the time you fell asleep, in hours).

| Part | Basis |
|---|---|
| Counting sleep debt | **Adapted.** A 2026 study of 521 people linked debt to more infections. It measured debt against the sleep people said they needed, not 7 hours |
| Counting regularity | **Adapted.** Windred 2024 found regular sleep predicted mortality better than sleep length. It used a different measure, the Sleep Regularity Index |
| Weights and points | **Strap's own** |

**Words for both scores (Strap's own):** Optimal 85 or more, Good 70 to 84, Fair 50 to 69, Poor under 50.

### Naps

Naps come from the band's sleep sessions, or from its minute-by-minute sleep marks when it saved no session. Their stages are then estimated, and a break of more than 30 minutes starts a new nap. Sleep marks within 30 minutes of the main sleep are treated as its edge and ignored (**Strap's own**). A nap belongs to the day it ends, along with the night before it.

| Number | What a nap does |
|---|---|
| Last night's score, HRV | Nothing |
| Sleep debt | Pays back that day's shortfall under 7 hours, minute for minute. It can't pay back other days or be saved up |
| 7-night score | Improves through the debt part. The nightly average and regularity ignore naps |
| Readiness | Last night is scored without naps. The two nights before are scored with them, as if the nap were part of the night. A nap never lowers a score |
| Energy | See Stress and energy |
| Body age, Your week | Added to sleep length |

**So 5 hours plus a 2-hour nap counts as 7 hours** for sleep debt and, from the next day, for that night's part of readiness.

| Part | Basis |
|---|---|
| Adding naps to the night | **Adapted.** In Mollicone 2008, 90 adults spent 10 days on different mixes of night sleep and naps. Alertness followed total time in bed per 24 hours, however it was split |
| The 20-minute minimum | **Strap's own**, to avoid counting lying still |

**The evidence isn't all one way.** A small 2018 study of 19 people on 5-hour nights found a 45-minute nap break helped that day but not the next morning. Night sleep also has benefits these studies didn't measure. Mollicone 2008 had 80 citations when checked, under the usual 100. The owner allowed it.

### Shown, but not scored

- **Deep, REM and light:** percentages of time asleep. Age averages come from Boulos 2019. Chinoy 2021 found trackers mixed at telling stages apart.
- **Breathing rate:** last night against your average for the 28 nights before.

### Stage confidence

A check on whether the band's stages are believable. It never changes the stages or the score.

| Part | Weight | What it checks |
|---|---|---|
| Fits your body | 60% | Deep should be still with a low, steady heart rate. REM should be livelier. Awake should show movement or a rise. Scored against the same stages slid around the night |
| Heart rate coverage | 20% | Share of the night with a reading |
| Usual pattern | 20% | More deep in the first half and more REM in the second |

The total can't be more than 25 above the first part. Nights with rebuilt stages can't score above 45. High is 75 or more and Medium is 50 or more. The idea is **adapted** from Walch 2019. The weights and cut-offs are **Strap's own**.

### Bedtime to aim for

**Your usual wake time − your sleep target ÷ your usual share of the night asleep.** Usual means the median of the last 14 nights. The share is kept between 85% and 97%. Your target is 8 hours unless you change it. This is arithmetic, not a study.

## 4. HRV and body signals

### Your usual range

HRV, resting heart rate and the other signals are compared with **your own** history.

- **Usual:** the average and SD of the 28 days that ended a week ago. With under 7 readings there, Strap uses the last 28 days. It needs 5 readings.
- **Smallest SD allowed (Strap's own):** resting heart rate 1.5 bpm, breathing 0.4, temperature 0.2 °C, SpO₂ 0.7 points, HRV 0.06 on a log scale. This stops tiny changes looking large.
- **z** is how many SDs a reading sits from usual.

### HRV

HRV is compared on a natural log scale. The normal band is your usual ± half an SD. The 7-night average on Today follows Plews 2012 (**adapted**), because it's steadier than one night. Readiness uses last night's HRV instead.

### When a signal counts as off

| Signal | Off when |
|---|---|
| Resting heart rate | 5 bpm or more above usual, or 2 SD above |
| Breathing rate | 1.5 a minute or more above usual, or 2.5 SD and at least 1 a minute above |
| Skin temperature | 0.5 °C or more above usual, and 1.5 SD above |
| Overnight SpO₂ | 2 points or more below usual, or under 92% |
| HRV | 1.5 SD or more below usual |

Mishra 2020, Mason 2022 and Natarajan 2020 found these signals can move with illness. **All the cut-offs are Strap's own.** Mason 2022 found many false alarms, so one signal alone is described as noise.

Strap also suggests seeing a GP if SpO₂ averages under 92% on 3 of 7 nights, or resting heart rate averages 100 bpm or more over a week with at least 5 readings.

## 5. Training load

### Heart rate zones

- **Maximum heart rate:** your own setting, or **208 − 0.7 × age** (**published**, Tanaka 2001). With no age, it's 185.
- **Zones 1 to 5** start at 50, 60, 70, 80 and 90% of maximum. You can switch to heart-rate reserve (Karvonen), which uses the same percentages of the gap between resting and maximum.

### Daily and weekly load

- **Daily load** is the **band's own workout load**, added up for every workout recorded that day (**band**). Amazfit says it's based on EPOC, an estimate of the extra oxygen used after exercise, but doesn't publish the formula.
- **Days with no recorded workout count as 0.** So does an unrecorded workout. Days before the first recorded workout, and days with under 6 hours of readings and no workout, are left out.
- **Without any band load,** Strap falls back to minutes in each zone × the zone number, from zone 2 up. A day then needs 6 hours of readings. Basketball researchers use a similar sum (**adapted**, Basketball loads 2020).
- **Recent load** and **usual load** are weighted averages, where each new day pulls the average towards it. Recent moves by 2/8 of the gap each day (about a week) and usual by 2/29 (about a month). Both are shown as weekly totals. Strap needs 4 of the last 7 days and 14 of the last 28, and usual is never less than 100.
- **Load score** = recent as a percentage of usual, halved. So **50 is your usual week**. Strap uses the higher of the figure to yesterday and the figure to today.

Weighting recent days is **published**. Murray 2017 followed 59 Australian football players and found it picked up injury risk better than plain averages. It also moves more from day to day, so a regular week can swing between about 90 and 130%. Days with too few readings are skipped, and each average starts from the first 7 days found in the last 120 (**Strap's own**).

| Percentage of usual | Word |
|---|---|
| Under 50 | Far below |
| 50 to 79 | Below usual |
| 80 to 129 | Usual |
| 130 to 149 | Above usual |
| 150 or more | Far above |

The 80, 130 and 150% marks come from Gabbett 2016 (**published**). Impellizzeri 2020 strongly criticises this kind of ratio, and it doesn't predict injury for one person.

### Lifting

**Effort (1 to 10) × minutes** is **published** (Foster 2001). With band load in use, it's shown on its own for the last 7 days and never added, because the scales differ. Unrated sessions are treated as effort 6 and 3 minutes a set (**Strap's own**).

In the fallback, it's halved, less any heart rate points from the same session, then added to daily points. Halving it is **Strap's own**. It joins the weekly comparison after 4 weeks of logging.

Energy still uses the halved figure, so heavy lifting drains it.

### Weekly strain

**Published** (Foster 1998), worked out over 7 days ending yesterday:

- **Sameness** (Foster calls it monotony) = average daily load ÷ SD of the seven days
- **Strain** = the week's load × sameness

It needs all 7 days. Foster followed 25 athletes and found many illnesses came after they passed their own personal limit. There's no safe number for everyone, so Strap only compares your last 8 weeks. Foster used effort × minutes, while Strap uses the band's load (**adapted**).

### What a session trained

Aerobic and anaerobic effect are each scored 0 to 5.

**The band's own scores come first** (**band**). It works them out from second-by-second readings that aren't in the parts of the export Strap reads. Strap can't see the method.

**If the band gave none, Strap estimates them** from one heart rate reading a minute. It needs 8 minutes of readings covering 60% of the session. Minutes with no reading add nothing.

*Aerobic*
- Training impulse adds up, for each minute, x × 0.64 × e^(1.92x) for men or x × 0.86 × e^(1.67x) for women. x is the share of heart-rate reserve (**published**, Banister). Anyone else gets values between the two.
- Up to 16 minutes at 80% of reserve or more earn 1.5 extra points each (**adapted**, Wen 2019).
- A total of 25 scores 1. Each doubling adds 1 more (**Strap's own**).

*Anaerobic*
- 1.3 for each sharp climb that reaches 85% of reserve, 0.6 for smaller climbs, and up to 4 for time at 90% of maximum or more.
- A total of 3 scores 1. Each doubling adds 1 more (**Strap's own**). Tabata 1996 is the reason steady work earns little here.
- Short sprints end before heart rate catches up, so this can read too low.

**Not used, because the data isn't there:** finding thresholds from beat-to-beat timing (DFA α1), second-by-second training impulse, and sprint detection from how fast heart rate climbs. The export Strap reads has one heart rate value a minute and no beat-to-beat timing during workouts. Modelling oxygen debt (EPOC) was left out too, because the design didn't give the equations.

### Other activity numbers

- **One-minute recovery:** the biggest one-minute fall from a minute at zone 3 or higher, during a session or up to 3 minutes after.
- **Unnamed activities:** Strap adds one when heart rate passes 60% of maximum for at least 15 minutes, outside sleep (**Strap's own**).
- **Running and sport in the training cycle:** the last 7 days against the average of up to 4 weeks before.

## 6. Readiness

This is the **Athlete Readiness Index**, supplied by the owner (version 3 since Strap 22). Up to four parts are each scored 0 to 100, then combined.

**Readiness = (part 1 ^ weight) × (part 2 ^ weight) × …** Multiplying means one poor part pulls the score down more than it would in a plain average.

| Part | Starting weight | Score |
|---|---|---|
| HRV and resting heart rate, last night | 35% | 70 + 15 × (0.6 × HRV z − 0.4 × resting heart rate z) |
| Sleep, last 3 nights | 25% | Sleep scores, less a penalty for short sleep |
| Load, to yesterday | 25% | See below |
| Stress, last 3 days to yesterday | 15% | 70 − 15 × stress z |

- **Three-day parts** count the latest day 50%, the one before 30% and the one before that 20%. The latest must be there. If an earlier one is missing, the others count for more.
- **Short sleep penalty:** each night's shortfall under 7 hours is averaged the same way. Above 60 minutes, each extra minute takes off 0.15. The sleep score already drops for short nights, so this counts it a second time.
- **z** here compares with the 28 days before. It needs 5 of them. The smallest SDs allowed are 0.06 for HRV (log scale), 1.5 bpm for resting heart rate and 2 for stress.
- **Load score:** 85 at 105% of usual, falling to 77.5 at 80% and 130%. It then drops 0.8 for each 1% under 80 and 1.2 for each 1% over 130.
- Parts are kept between 5 and 100. If one is missing, the rest are scaled up. It needs HRV, or at least three parts.

### Learning your own weights

Strap can replace the starting weights with ones learned from your answers to **How do you feel?**, from 1 (rough) to 10 (great).

1. It takes up to the last 180 answered days that have all four parts. It needs **30**.
2. Ridge regression (penalty 0.5) finds how much each part goes with your answers. Parts and answers are first put on the same scale around their own averages.
3. A part that points the wrong way gets the smallest weight.
4. The answers are shuffled 400 times. The learned weights are used only if they fit your real answers better than 99% of the shuffles. Otherwise the starting weights stay.

Learned weights apply to every day, so past scores can change. The limits below never change. Answers of Good, Okay and Rough from before version 22 count as 8, 5 and 2.

In made-up diaries where sleep really mattered (a correlation of 0.5), learned weights were used in 42% of 30-day diaries, 82% of 60-day ones and 97% of 90-day ones. Where nothing mattered, they were used in 2% or fewer.

Saw 2016 reviewed 56 studies and supports asking athletes how they feel. It also found those answers **generally don't match body measurements**, so Strap may never find a pattern. Seeing the score before answering could also sway the answer. The 30 days, 180 days, 99% and old-answer values are **Strap's own**.

Readiness is then held down when any of these apply:

| Reason | Highest score |
|---|---|
| 3 or more body signals off | 35 |
| 2 body signals off | 55 |
| Load at 150% of usual or more, or combined HRV and heart rate z at −1.5 or lower | 59 |
| Load over 130% of usual, or combined z under −0.5 | 79 |

**Words:** Optimal 80 or more, Moderate 60 to 79, Low under 60. A day where everything matches your usual lands just under 80, so Moderate is common.

**What differs from the supplied file**
- **Learning is repaired.** The original didn't centre the answers, so in tests with 60 days it put the right part first only 35% of the time. It also counted a part fully when it pointed the wrong way, and learned from 14 days although its notes say 30.
- Missing days are left out. The original filled them with 75 for sleep and 30 for stress.
- Stress runs up to yesterday, because today's isn't finished.
- Its training instructions, such as cancelling hard sessions, aren't shown. They had no source, and training advice only comes from Your week.

Schneider 2018 explains why heart rate needs other measures beside it. Janetzki 2023 reviewed 165 studies and found most readiness tests need more research. **The starting weights, scales, limits and words have no source.** Readiness doesn't change the training plan.

## 7. Stress and energy

### Stress

The band's own 0 to 100 reading (**band**). Strap averages it for the day and needs 6 readings. Kim 2018 supports HRV as a stress marker, but the band can't tell worry from coffee, illness or excitement. Mild starts at 40, Medium at 60 and High at 80 (**Strap's own**).

### Energy

**Where the day starts:** 100, less points for each part that falls short.

| Part | Weight | Conversion, with straight lines between |
|---|---|---|
| Readiness | 50% | 0 → 0, 45 → 45, 67 → 72, 75 → 80, 90 → 100 |
| Sleep score | 30% | 0 → 30, 60 → 36, 75 → 43, 85 → 56, 92 → 72, 100 → 100 |
| Load, % of usual | 20% | 80 → 100, 100 → 90, 130 → 70, 150 → 50, 200 → 20 |

**What uses it up**
- Being awake: about 2 points an hour.
- Training: 0.22 × training impulse, counting minutes at 35% of heart-rate reserve or more. Lifting that heart rate missed is added.
- Stress above 40, when not training: up to 1.4 points an hour.

**What a nap gives back.** It stops the drain, then adds the larger of these, spread over the nap:

1. **What the short night cost.** The sleep part of the morning start is worked out again with the nap added to the night.
2. **A lift of 0.76 SD** of your own morning levels over the last 28 days. It needs 7 of them. Any amount above the first fades over 155 minutes.

Mesas 2023 pooled 22 trials of 291 active men aged 18 to 35. Naps cut tiredness by 0.76 SD (95% range 0.28 to 1.24), after normal and short nights. Brooks 2006 saw benefits for up to 155 minutes, and grogginess straight after a 30-minute nap, which Strap doesn't model. Turning a study's SD into energy points is **Strap's own**. Mesas 2023 had 48 citations when checked, under the usual 100. The owner allowed it. Sleep that ends before the main sleep only stops the drain.

It refills during the night towards the next morning's start and never drops below 5. Training impulse is **published**. **Everything else is Strap's own.** It has never been tested against a lab measure.

**Recovery between hard sessions** shows how many nights your HRV took to come back within half an SD of usual after past hard days. "Hard" is 8 minutes or more in zones 4 and 5 (**Strap's own**). Stanley 2013 is shown for comparison.

## 8. Body age

**Your real age + the years from each part.** The change is limited to 15 years, and the result is never under 18. It needs 7 nights of HRV and resting heart rate in 28 days, plus your age, sex, height and weight. Adults only.

Strap turns risk into years by assuming the risk of death doubles every 8 years: **years = ln(risk ratio) ÷ 0.0866**. This is **Strap's own** method.

| Part | How it becomes years | Limit | Evidence used |
|---|---|---|---|
| Fitness (VO₂max) | 1.74 years for each 3.5 ml/kg/min above or below average for your age | 4 steps, about 7 years | Lang 2024: 11–17% lower mortality per step. Strap uses 14%. Averages from HUNT3 |
| HRV | 1.5 × ln(yours ÷ typical) ÷ 0.45 | 3 years | Jarczok 2022 links low HRV to mortality. The size is **Strap's own** |
| Resting heart rate | 0.5 years for each 10 bpm from 65 | 1.5 years | Zhang 2016: 9% higher mortality per 10 bpm. Halved, because fitness already includes it |
| One-minute recovery | 1 year for each 10 bpm from 25 | 2 years | Qiu 2017: 9% per 10 bpm. Needs 2 sessions in 42 days |
| Sleep length | 0.67 years for each hour under 7 | 1.5 hours, about 1 year | Yin 2017: 6% per hour |
| Sleep regularity | Risk at your level ÷ risk at the middle level | About +3.3 to −0.8 years | Windred 2024 |

Sleep length here includes naps. Regularity uses the published Sleep Regularity Index: compare each minute with the same minute a day later, then **index = 200 × share that match − 100**.

**VO₂max** comes from the best available source: a lab test from the past year, then your band's workouts from the past 60 days, then the Nes 2011 formula (**published**):

- Men: 92.05 − 0.327 × age − 0.933 × BMI − 0.167 × resting heart rate + 0.257 × activity score
- Women: 70.77 − 0.244 × age − 0.749 × BMI − 0.107 × resting heart rate + 0.213 × activity score

The original activity score came from a questionnaire. Strap builds its own version from recorded sessions, so the result is **adapted**.

**The likely range** combines the error in the fitness estimate (5.7 for men and 5.14 for women from Nes 2011, 4.6 for a band, 2.2 for a lab test) with smaller allowances of Strap's own. It covers measuring error only, not whether the method is right.

**The yearly pace** is a straight-line fit through your daily points. It's shown after 60 days.

## 9. Strength

- **Estimated 1-rep max** = weight × (1 + reps ÷ 30), counting up to 12 reps. This is the Epley formula (**published**, though the app doesn't link a source). It's less accurate above 10 reps.
- **Change** compares the first and latest session in 12 weeks.
- **Weekly sets per muscle:** main muscles count 1 and helpers count half. Rehab isn't counted. The line at 10 sets reflects the groups in Schoenfeld 2017. Counting helpers as half is **Strap's own**.

## 10. Your week

This is the only place Strap gives training advice. Doses come from the owner's reading list or from papers cited more than 100 times.

<!-- auto:sessions -->
| Session | Amount | Sources | What the studies don’t say |
|---|---|---|---|
| Easy cardio | 20–30 minutes at 64–76% of your maximum heart rate | Gleason, NSCA | – |
| Light full body | Light overhead squats × 6, then kettlebell clean and press × 6 a side | Gleason, NSCA | The number of rounds and the rest. |
| Heavy legs | Heavy sets of 1–6 reps, 3–5 minutes’ rest | ACSM 2009; Gleason, NSCA; Rønnestad 2011; Albalad-Aiguabella 2025; Marques 2022 | The number of heavy sets. Use your usual. |
| Sprints | 10–50 m sprints, 100–300 m in total, 2–7 minutes’ rest | Haugen 2019; Spyrou 2020 | An exact number of sprints. As a sum, 4 × 30 m is 120 m. |
| Jumps | 4 × 6 each of side, forward and box jumps, 2 minutes’ rest | Futsal power study, 2019; Ramirez-Campillo 2022 | – |
| Long-rest 20-second runs | 6–8 × 20 seconds flat out, 2 minutes’ rest | Iaia 2015; Mohr 2016; Bangsbo 2025 | – |
| 4 × 4 minute intervals | 4 × 4 minutes at 90–95% of maximum heart rate, 3 minutes’ jog between | Helgerud 2001; Gleason, NSCA | – |
| Push | Heavy sets of 1–6 reps, 3–5 minutes’ rest | ACSM 2009 | The number of sets. Use your usual. |
| Pull | Heavy sets of 1–6 reps, 3–5 minutes’ rest | ACSM 2009 | The number of sets. Use your usual. |
| Nordic curls | 8 reps in total, once a week. The bigger trial dose is 3 sets of 12, 10 and 8, after a 10-week build-up | Petersen 2011; Cuthbert 2020; van Dyk 2019 | The rest between sets, and the smallest dose that prevents injuries. |
| Copenhagens | 1 set each side. Build from 3–5 reps up to 12–15, then once a week in season | Harøy 2019; Harøy trial registration | How long to rest. A smaller 2023 trial found no drop in groin problems. |
<!-- /auto:sessions -->

**Spacing rules it tries to keep**

| Rule | Sources |
|---|---|
| About 48 hours after a game or hard session before sprints, jumps, heavy legs or intervals | Doeven 2018, Stanley 2013, Nédélec 2012 |
| None of that work in the 48 hours before a game | Doeven 2018, counted back from game day |
| Sprint days 48 hours apart | Haugen 2019 |
| Heavy legs and intervals on different days | Gleason, NSCA |
| 2 to 6 easy weeks after a season | Gleason, NSCA |
| Avoid heavy speed or strength work that adds fatigue early in a season | Gleason, NSCA |
| Build for three weeks, then ease for one | Gleason, NSCA. Shown as a rule, but the planner doesn't schedule it |

**Strap's own:**
- Which sessions belong in each part of the season.
- Counting 48 hours as calendar days.
- Picking the most spread-out week when several fit the rules equally well.
- Treating the first 2 weeks after a season as easy, the 6 weeks before it as pre-season and the first 4 weeks as early season.

**Coming up** (green dots) is a forecast, not advice. It shows games, training nights, and things you did on that weekday in at least 3 of the last 4 weeks.

**How you've recovered** compares resting heart rate on mornings after your hard days with calmer mornings. A hard day is in the top quarter of your training days. It needs 4 of them and 7 calm mornings.

## 11. Stomach, FODMAPs and poo

### Symptom index

The owner's own recipe. It replaced Stomach comfort in version 21.

**2.5 × bloating + 1.5 × fullness + 1 × burping + 1.5 × gas + 3 × poo shape + 2 × stickiness**

- The four symptoms are each 0 to 10, scaled up from the 0 to 4 you log and averaged over the day.
- Poo shape is how far the type is from 4. Type 3 also counts as normal.
- Stickiness is 0 to 5, scaled up from 0 to 3.
- The highest possible score is **84**. Low is under 15, Moderate is 15 to 34 and High is 35 or more.
- With no poo logged, those parts are left out, so it can read low. Symptoms you've added yourself aren't included.

**The weights and cut-offs have no source.**

### FODMAPs in food

Each food is split into ingredients for one serve. Grams are added up across everything eaten within 2 hours, then compared with these limits (**published**, Varney 2017). Each ingredient uses its own limit.

| FODMAP | Limit for one sitting |
|---|---|
| Fructans | 0.3 g in grains, pulses, nuts and seeds, 0.2 g in other foods |
| GOS | The same as fructans |
| Lactose | 1 g |
| Excess fructose | 0.15 g |
| Sorbitol | 0.2 g |
| Mannitol | 0.2 g |

A private food file, if you load one, replaces the built-in amounts on that device only. The built-in ingredient table is this project's own, from published papers and public food lists. Many values are estimates and are marked that way. It holds no data from the Monash University app. Recipes, serve sizes and colours are **Strap's own**: under 0.15 of the limit is a trace, up to 1 is low, up to 3 is moderate and 3 or more is high.

### What might be upsetting your stomach

It starts after 21 days that have at least 2 foods and a check-in.

1. Each symptom is tested separately, and so is an overall score that weights bloating, gas, fullness and burping as in the symptom index. Food is matched in two windows, below.
2. Time of day, good and bad fortnights and last night's sleep are taken out first.
3. A group must stand out alone **and** with the other groups held steady.
4. Whole symptom days are shuffled up to 2,000 times. A real link must beat the strongest result chance produced across everything tested.
5. Results only update at set points (21, 28, 42, 56, 84, 112, 140 and 168 days, then every 28), so checking often can't turn luck into a finding.

**The two windows**

| Group | Early | Late | Why |
|---|---|---|---|
| Lactose, fructose | 1–6 h | Not tested | They act in the small bowel. In Murray 2014, fructose drew water into it within hours |
| Sorbitol, mannitol | 1–6 h | 6–48 h | They can do both |
| Fructans, GOS | 1–8 h | 8–48 h | A fructan made gas in the colon in Murray 2014 |
| Everything else | 1–8 h | 8–48 h | No clear timing |

The supplied design tested fructans and GOS only from 12 to 48 hours. That was changed for two reasons. In Major 2017, 13 of 29 people with IBS reacted to a fructan within 5 hours. And in made-up diaries, that window missed every quick fructan trigger, along with anything eaten 6 to 12 hours before a check-in. The exact hours are **Strap's own**.

| Label | Meaning |
|---|---|
| Repeating pattern | Chance under 0.3% for FODMAPs, or 0.18% for ingredients and for all FODMAPs together, with a large enough effect and at least 8 days each way |
| Not proven yet | Chance under 10%, or the result rests mostly on estimated amounts or can't be separated from another group |
| No large effect seen | At least 42 days, and a large effect is ruled out |
| Not enough data yet | Everything else. It **never** means a food is safe |

The approach follows published food diary studies such as Clevers 2019, and the shuffling method is Westfall and Young's. Cut-offs are **Strap's own**. In tests on made-up diaries with a strong trigger and 112 days logged:

| Trigger | Found, 1 check-in a day | Found, 2 check-ins a day |
|---|---|---|
| Lactose, quick | 100% | 100% |
| Mannitol, quick | 90% | 98% |
| Fructans, within 8 hours | 52% | 63% |
| Fructans, 12 to 36 hours | 25% | 63% |
| Fructans, spread over 3 to 30 hours | 4% | 27% |

A wrong group was named in about 2% of diaries or fewer. Real diaries are messier, so expect less. Only a food challenge can confirm a trigger.

**Amounts and symptoms** shows, for each FODMAP, the most you ate over 2 days ending on a low-symptom day and the least on a high-symptom day. It needs 21 days. These are facts from your diary, **not a safe limit**, because foods are eaten together.

Days flagged as match day nerves, ill or travel are left out.

### Poo

Shape uses the seven-point Bristol scale (**published**, Lewis and Heaton 1997). Patterns use the same test as above, with food from 2 to 24 hours and 16 to 56 hours before. Stickiness has barely been studied, so its 0 to 3 scale is **Strap's own**.

## 12. Habits

Strap compares the day after a habit with days after you didn't do it. Each side needs 7 days.

- It divides the difference by its uncertainty (Welch's t). **2.6 or more** is a possible link and **3 or more** is a clear one (**Strap's own**).
- For creatine and magnesium, the 6 weeks before you started also count as "without". Because that comparison is weaker, they're never called clear.
- Foods eaten on at least 7 days are compared the same way.

These are patterns in one person's log. They don't prove cause.

## 13. Water and weather

### How much to drink

**Daily aim = everyday drinks + extra for heat + sweat from workouts**, up to 4 L.

| Step | Method | Basis |
|---|---|---|
| Everyday drinks | 2.0 L for men, 1.6 L for women, 1.8 L otherwise | **Published**, EFSA 2010 |
| Heat | Extra on days averaging over 20 °C, up to 1 L | **Adapted**, Yamada 2022 |
| Energy used | Heart rate, weight, age and sex. Lowered if the band's own calories are lower | **Published**, Keytel 2005 |
| Sweat needed | 80% of that energy becomes heat, less what the air carries away | **Adapted**, Gagnon 2013 |
| Dripping sweat | Sweat cools less as skin gets wetter | **Adapted**, Candas 1979 |

**Strap's own:** no more than 800 ml an hour, 1.5 L of catch-up after a workout, the timing, the size of sips, assuming 22 °C indoors, and the ± 40% range. The full chain has never been tested against weighed sweat loss.

Drinking too much is dangerous (Almond 2005, Hew-Butler 2015), so Strap warns at 1.5 L in an hour or over 4 L in a day. **Don't follow these amounts** if you've been told to limit fluids or have heart, kidney or liver disease.

### Weather

- The forecast comes from Open-Meteo.
- Sun reminders start at UV 3, following Cancer Council Australia.
- Heat reminders start at 30 °C, with a stronger one at 35 °C. These are **Strap's own** and aren't a heat risk assessment.

## 14. Things that are only recorded

Blood pressure, weight, soreness, sprints, notes, steps and calories are shown as entered or as the band recorded them. They aren't turned into scores. Weight updates the figure used for body age and water.

## 15. Known gaps

- **No combined score has been validated.** That covers sleep, readiness, energy, load and body age.
- **Typical HRV by age comes from a company** (Ultrahuman ring data), not a journal article. It affects body age by up to 3 years.
- **Some methods have no source linked in the app:** Tanaka 2001 for maximum heart rate ([2,986 citations](https://doi.org/10.1016/S0735-1097%2800%2901054-8)), the Epley formula, Westfall and Young's method, and the idea that risk doubles every 8 years.
- **Some general tips on the Age page have no source**, such as the ones about easy training and HRV.
- **Safety prompts have no source linked in the app.** These include the 180/120 blood pressure warning and when to see a GP or physio.
- **Some listed sources are background only.** Since version 20, Fung 2011, Ohayon 2004 and Cappuccio 2010 don't feed any number. 
- **"Not checked" in the source list** means nobody has recorded a citation count. It doesn't mean the paper is weak or strong.
- **Most health studies here show links, not causes**, and many followed middle-aged or older adults.
- **Your band's stress, sleep stages and training effect can't be checked,** because the maker doesn't publish how they're worked out.
- **The Helio Strap wasn't one of the trackers tested** in Chinoy 2021.

## 16. All sources

Counts are from Crossref or Scopus, looked up from October to December 2026. They rise over time. "Owner's list" means the owner supplied the paper, so the 100-citation rule doesn't apply. For version 21 the owner set that rule aside.

<!-- auto:sources -->
98 sources are listed in the app.

| Source | What the app says about it | Citations |
|---|---|---|
| [Achten 2003](https://pubmed.ncbi.nlm.nih.gov/12762827/) | What heart rate monitoring can and can’t tell you about exercise intensity | Not checked |
| [ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/) | Position stand on strength training | 3,354 |
| [Albalad-Aiguabella 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12030770/) | Interviews with futsal strength coaches | Owner’s list |
| [Almond 2005](https://doi.org/10.1056/NEJMoa043901) | Drinking too much is dangerous | Not checked |
| [Bangsbo 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12203883/) | Review of speed endurance training | Owner’s list |
| [Banister’s TRIMP](https://arxiv.org/pdf/2503.14841) | How the training impulse is worked out from time and heart rate, and where it falls short, such as very short or stop-start efforts | Not checked |
| [Basketball loads 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7075230) | Basketball study using the same heart-rate-zone load as this page | Not checked |
| [Basketball review 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11431307) | Training load and injury risk in basketball are clearly related | Not checked |
| [Blake 2016](https://pubmed.ncbi.nlm.nih.gov/27492648/) | Testing how accurate the seven-shape scale is | Not checked |
| [Boulos 2019, Lancet](https://www.thelancet.com/journals/lanres/article/PIIS2213-2600%2819%2930057-8/abstract) | 5,273 healthy adults. Average sleep efficiency and stages by age | 304 |
| [Boyle 2017](https://doi.org/10.3390/nu9050429) | Systematic review: magnesium, anxiety and stress. Suggestive, but poor-quality evidence | Not checked |
| [Brooks 2006](https://doi.org/10.1093/sleep/29.6.831) | After a 5-hour night, naps of 10 to 30 minutes helped for up to 155 minutes. 30 minutes brought grogginess first | 236 |
| [Buchheit 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC3936188) | How to read resting and recovery heart rate | Not checked |
| [Candas 1979](https://doi.org/10.1152/jappl.1979.46.3.522) | Dripping sweat cools less | Not checked |
| [Cappuccio 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2864873/) | 1,382,999 people. Short and long sleep were both linked to higher mortality | Not checked |
| [Chinoy 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8120339) | Seven sleep trackers tested. They caught only 18–54% of time awake | 430 |
| [Clevers 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6683644/) | Food diaries from 163 people, tested person by person by shuffling days | Not checked |
| [Cuthbert 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC6942028) | Nordic curls, high against low volume | 138 |
| [Detraining review 1989](https://pubmed.ncbi.nlm.nih.gov/2692122/) | VO₂max drops within 2–4 weeks of stopping | Not checked |
| [Doeven 2018](https://bmjopensem.bmj.com/content/4/1/e000264) | Recovery after matches in team ball sports, 28 studies | 102 |
| [Düking 2021](https://pubmed.ncbi.nlm.nih.gov/34489178/) | Meta-analysis: benefits of HRV-guided training are small to medium | Not checked |
| [Ebrahim 2013](https://pubmed.ncbi.nlm.nih.gov/23347102/) | Review: alcohol speeds up falling asleep but disrupts the second half of the night | Not checked |
| [EFSA 2010](https://doi.org/10.2903/j.efsa.2010.1459) | Everyday water needs | Not checked |
| [Foster 1998](https://doi.org/10.1097/00005768-199807000-00023) | 25 athletes. Many illnesses followed weeks above their own strain limit | Not checked |
| [Foster 2001](https://doi.org/10.1519/00124278-200102000-00019) | Session effort × minutes as a measure of training load | 423 |
| [Fullagar 2015](https://pubmed.ncbi.nlm.nih.gov/25315456/) | Review: poor sleep and its effects on exercise performance and the body | 795 |
| [Fung 2011](https://www.ahajournals.org/doi/pdf/10.1161/HYPERTENSIONAHA.111.174409) | Older men measured at home. Sleep stages and blood pressure | Not checked |
| [Futsal power study, 2019](https://www.scielo.br/j/rbcdh/a/WRkrxDPWw7S7y4Q4PK6FjbG/?lang=en) | Futsal. Four weeks of jump and leg power work early in the season | Owner’s list |
| [Gabbett 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704) | The original “sweet spot”: keep this week’s load at 80–130% of usual, and avoid jumps past 150% | Not checked |
| [Gagnon 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3690695) | Sweat follows heat | Not checked |
| [García-Perdomo 2019, meta-analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC6998920) | Pooled cohort studies. More than 9 hours was linked to higher mortality. Under 7 hours was not | Owner’s list |
| [Gardiner 2023](https://pubmed.ncbi.nlm.nih.gov/36870101/) | Coffee at least 8.8 hours before bed | Not checked |
| [Gardiner et al.](https://researchmgt.monash.edu/ws/portalfiles/portal/709777959/709777657-oa.pdf) | Alcohol and sleep: systematic review | Not checked |
| [Gleason, NSCA](https://dxpprod.nsca.com/contentassets/f9d5e4180ffe4cecb9c8ae2a6c2ac6eb/periodization-and-programming-for-team-sports_supplement.pdf) | Team sports periodization chapter | Owner’s list |
| [Halmos 2014](https://www.gastrojournal.org/article/S0016-5085%2813%2901407-8/fulltext) | Low-FODMAP diet trial: people with IBS were happier with their poo’s consistency | Not checked |
| [Harøy 2019](https://doi.org/10.1136/bjsports-2017-098937) | 35 football teams. Copenhagen exercise and groin problems | 169 |
| [Harøy trial registration](https://www.isrctn.com/ISRCTN98514933) | The Copenhagen trial’s registered plan, with sets and reps | Not checked |
| [Haugen 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6872694) | Sprint training review | 342 |
| [Helgerud 2001](https://pubmed.ncbi.nlm.nih.gov/11689745/) | Soccer. Eight weeks of 4 × 4 minute intervals | 701 |
| [Hew-Butler 2015](https://doi.org/10.1097/JSM.0000000000000221) | Drink to thirst | Not checked |
| [HUNT3, NTNU](https://ntnu.edu/cerg/fitness-numbers) | Average VO₂max by age | Not checked |
| [Iaia 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4578774) | Soccer. Two speed endurance regimes compared | Owner’s list |
| [Impellizzeri 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7534938) | A strong critique: load ratios haven’t been shown to prevent injuries | Not checked |
| [Janetzki 2023](https://doi.org/10.55860/AGRH6754) | Review of 165 studies of readiness tests. Most need more research | Owner’s list |
| [Jarczok 2022](https://pubmed.ncbi.nlm.nih.gov/36243195/) | Lower HRV predicts higher mortality | Not checked |
| [Keytel 2005](https://doi.org/10.1080/02640410470001730089) | Energy from heart rate | 247 |
| [Kim 2018](https://pubmed.ncbi.nlm.nih.gov/29486547/) | Meta-analysis: heart rate variability changes with stress and is a useful marker of it | 2,168 |
| [Kreider 2017](https://pubmed.ncbi.nlm.nih.gov/28615996/) | Position stand: creatine improves high-intensity exercise and training adaptations | Not checked |
| [Laborde 2022](https://doi.org/10.1016/j.neubiorev.2022.104711) | Meta-analysis: slow breathing and heart rate variability | Not checked |
| [Lang 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11103301) | Each extra MET of fitness: 11–17% lower mortality | Not checked |
| [Leota 2025](https://www.nature.com/articles/s41467-025-58271-x) | Exercise ending 4+ hours before sleep showed no effect on sleep | Not checked |
| [Lewis and Heaton 1997](https://pubmed.ncbi.nlm.nih.gov/9299672/) | Poo shape tracks how fast food moves through the gut | Not checked |
| [Mah 2011](https://doi.org/10.5665/SLEEP.1132) | College basketball. Sleeping longer | 524 |
| [Major 2017](https://pubmed.ncbi.nlm.nih.gov/27746233/) | MRI in 29 people with IBS and 29 without. 13 of the 29 with IBS reacted to a fructan within 5 hours, and 11 to fructose | Owner’s list |
| [Marques 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9679173/) | Elite futsal, in season. Eight weeks of light, fast squats | Owner’s list |
| [Mason 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8891385) | Temperature, heart rate and breathing together. 82% sensitivity, but only 63% specificity, so false alarms are common | Not checked |
| [Mesas 2023](https://doi.org/10.1136/bjsports-2022-106355) | 22 trials of active young men. Naps cut tiredness and improved performance | 48 |
| [Mindfulness 2023](https://link.springer.com/article/10.1007/s12671-023-02294-2) | Slow breathing raises HRV in the short term | Not checked |
| [Mishra 2020](https://www.nature.com/articles/s41551-020-00640-6) | Resting heart rate rises before COVID-19 symptoms | Not checked |
| [Mohr 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260561) | Soccer, in season. Long against short rests | Owner’s list |
| [Mollicone 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2633932/) | 90 adults for 10 days. Alertness followed total sleep time in 24 hours, however it was split between night and nap | 80 |
| [Murray 2014, FODMAPs](https://pmc.ncbi.nlm.nih.gov/articles/PMC3887576) | MRI in 16 healthy adults. Fructose drew water into the small bowel. A fructan made gas in the colon | Owner’s list |
| [Murray 2017, load](https://doi.org/10.1136/bjsports-2016-097152) | 59 Australian football players over 2 years. Weighted averages picked up injury risk better than plain ones | Owner’s list |
| [mySymptoms study 2024](https://pubmed.ncbi.nlm.nih.gov/38662159/) | Food and symptom links across smartphone diaries | Not checked |
| [Natarajan 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7705652) | Breathing rate and heart rate go up and HRV goes down with illness | Not checked |
| [Nédélec 2012](https://hal-insep.archives-ouvertes.fr/hal-01660950) | Fatigue and recovery after soccer matches | 125 |
| [Nes 2011](https://pubmed.ncbi.nlm.nih.gov/21502897/) | VO₂max from age, BMI, resting heart rate and activity | Not checked |
| [Ohayon 2004](https://pubmed.ncbi.nlm.nih.gov/15586779/) | 3,577 people aged 5 to 102. How sleep changes with age | Not checked |
| [Ohayon 2017, sleep quality](https://doi.org/10.1016/j.sleh.2016.11.006) | Expert panel. For adults, 20 minutes awake or less is good and 41 or more is poor | 1,206 |
| [Petersen 2011](https://pubmed.ncbi.nlm.nih.gov/21825112/) | 50 soccer teams. Nordic curls and hamstring injuries | 295 |
| [Plews 2012](https://pubmed.ncbi.nlm.nih.gov/22367011/) | 7-day average HRV tracks adaptation and overreaching better than single days | Not checked |
| [Prather 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4531403/) | 164 adults given a cold virus after a week of wrist-tracked sleep. 6 hours or less meant about 4 times the odds of a cold, compared with more than 7. Between 6 and 7 hours there was no clear difference | 349 |
| [Qiu 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5524096) | Each 10 bpm slower recovery: 9% higher mortality | Not checked |
| [Ramirez-Campillo 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9729929/) | Basketball jump training, 32 studies | 162 |
| [Rønnestad 2011](https://pubmed.ncbi.nlm.nih.gov/21873897/) | Professional soccer. Lifting once a week against once a fortnight in season | Owner’s list |
| [Saw 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789708/) | Review of 56 studies: how athletes said they felt tracked training load better than common body measurements | Not checked |
| [Sawka 2007](https://doi.org/10.1249/mss.0b013e31802ca597) | Position stand on exercise and fluid replacement | 1,184 |
| [Schneider 2018](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5990631/) | Heart rate in team sports covers only part of the picture, so it needs other measures beside it | Owner’s list |
| [Schoenfeld 2017](https://www.pubmed.gov/27433992/) | Meta-analysis: more weekly sets per muscle led to more muscle growth | 556 |
| [Sleep debt and infection, 2026](https://doi.org/10.1093/fampra/cmag018) | 521 people followed for a year. Sleep debt was linked to more infections. Debt here meant sleeping less than you say you need | Owner’s list |
| [Spyrou 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7677190/) | Futsal match demands review | Owner’s list |
| [Stanley 2013](https://link.springer.com/doi/10.1007/s40279-013-0083-4) | Heart rhythm recovery takes up to 24 hours after easy exercise, 24–48 after threshold work and at least 48 after high-intensity work | 479 |
| [Swain 2002](https://digitalcommons.odu.edu/hms_fac_pubs/80) | Lowest intensity that improves fitness: about 45% of reserve in fitter people and 30% in less fit people | Not checked |
| [Tabata 1996](https://pubmed.ncbi.nlm.nih.gov/8897392/) | Steady training raised VO₂max but not anaerobic capacity. Very hard 20-second bursts raised both | Not checked |
| [Ultrahuman 2026](https://healnourishgrow.com/hrv-by-age/) | Overnight HRV by age, 510,000 ring wearers. This one is company data, not a journal article | Not checked |
| [USDA study](https://www.sciencedirect.com/science/article/pii/S0022316622001924) | Diet, stress and poo consistency in healthy adults | Not checked |
| [Van den Houte 2024](https://gi.org/journals-publications/ebgi/schoenfeld_nov2024/) | Blinded reintroduction trial to find each person’s FODMAP triggers | Not checked |
| [van Dyk 2019](https://doi.org/10.1136/bjsports-2018-100045) | Nordic curls and hamstring injury, 8,459 athletes | 298 |
| [Varney 2017](https://pubmed.ncbi.nlm.nih.gov/28244665/) | How FODMAPs are measured and the low-FODMAP limits | Not checked |
| [Vesterinen 2016](https://pubmed.ncbi.nlm.nih.gov/26909534/) | HRV-guided training: hard sessions only when 7-day HRV is in its normal band | Not checked |
| [Wang 2019, FODMAPs](https://doi.org/10.1111/apt.15419) | Review of how each FODMAP group could cause symptoms | Owner’s list |
| [Watson 2015](https://doi.org/10.5665/sleep.4716) | Sleep societies’ joint statement on how much sleep adults need | 610 |
| [Wen 2019](https://pubmed.ncbi.nlm.nih.gov/30733142/) | Meta-analysis: long intervals with at least 15 hard minutes a session gave the largest VO₂max gains. Low-volume sessions still helped | Not checked |
| [Windred 2024, UK Biobank](https://pmc.ncbi.nlm.nih.gov/articles/PMC10782501) | 60,977 UK adults tracked for a week. Regular sleepers lived longer, and regularity mattered more than length | 307 |
| [Yamada 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9764345) | Hot days need more | Not checked |
| [Yin 2017, meta-analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC5634263) | Pooled long-term studies. The lowest risk was at about 7 hours a night | 625 |
| [Zhang 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4754196) | Each extra 10 bpm at rest: 9% higher mortality | Not checked |
| [Zheng 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9398774) | Fitness loss is larger after more than 4 weeks off | Not checked |
<!-- /auto:sources -->

## 17. Keeping this up to date

Do this for every release, before making the zip:

1. Run `node tools/methods.mjs`. It lists the formula files that changed since this was last checked.
2. Read those changes and correct the sections above.
3. Add a line to the version history.
4. Run `node tools/methods.mjs --write --reviewed`. It refreshes the version, session table and source list from the code.
5. Run `node tools/methods.mjs` again. It should say everything matches.

The script can't check that the written formulas are right. Someone has to read them.

<!-- reviewed {"js/data.js":"f2a65465c5d8","js/model.js":"cb78fc3224d3","js/energy.js":"e018cd46d77a","js/confidence.js":"2ac3d5d5a8b3","js/coach.js":"92ccfbdb0f12","js/cycle.js":"ca93efecb73c","js/lift.js":"a5d8acbfc776","js/strength.js":"155c8a1b8f4f","js/water.js":"50c84074ea10","js/weather.js":"45639ad3e43c","js/habits.js":"14fb980339f4","js/gut.js":"d9245ecf4881","js/gutui.js":"5fa7392a2d2f","js/fodmap.js":"7f7026bb88a1","js/poo.js":"f56cab935474","js/log.js":"315690bcc7e4","js/sore.js":"e97dd06f5f07","js/measure.js":"f25c1cbe40dd"} -->

## 18. Version history

Changes to how numbers are worked out. This document started at version 20, so earlier lines are brief.

| Version | What changed |
|---|---|
| 23 | Naps are found and shown. They pay back sleep debt, count in earlier nights for readiness, and raise energy |
| 22 | Readiness version 3: sleep and stress look back 3 days, and weights can be learned from How do you feel?, now 1 to 10. Load is now the band's own workout load, with lifting kept apart. New weekly strain. Energy and body age are labelled rough guides |
| 21 | New readiness (Athlete Readiness Index), with stress added. Load now weights recent days more. Training effect uses the band's own scores first. Symptom index replaces Stomach comfort. FODMAP timing differs by group, and fructans and GOS have two limits |
| 20 | New sleep score: last night plus a 7-night score, built on 7 hours. Stages no longer count. Readiness and energy conversions reset to match |
| 19 | Fixes only. Team nights are no longer assumed when no season is saved |
| 18 | 304 more exercises, including rehab. Rehab doesn't add to load unless rated |
