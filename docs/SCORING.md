# Reaction score v1

A deterministic game score for the existing fictional crowd. Every person contributes exactly one authored intensity, based on the selected reaction's canonical written meaning. Positive and negative emotions both count; they never cancel. This is not a measure of approval, agreement, realism, or importance.

## Calculation

`Reaction score = round(sum of the 100 intensity values / 4)`

The range is 0–100. All neutral = 0; all mild = 25; all clear = 50; all strong = 75; all intense = 100. Exactly half a point rounds up. No curve, diversity bonus, clap multiplier, role weighting, or event-text analysis is applied.

| Points | Tier | Interpretation |
|---|---|---|
| 0 | Quiet | Neutral, bored, disengaged, unsure, or an unexpressed opinion. |
| 1 | Mild | Mild emotion, tentative interest, reflection, or a simple judgment. |
| 2 | Clear | An identifiable emotion or engaged response without strong intensity. |
| 3 | Strong | Explicit strong emotion, deep feeling, action, or alarm. |
| 4 | Intense | Overwhelming, extreme, or barely contained emotion. |

“Strong reactions” counts people at 3 or 4; “quiet” counts people at 0. The expanded breakdown includes all five tiers and every selected reaction with its count, intensity, and total points. A quiet score does not claim someone has no internal feelings. For example, “has an opinion but will not share it” expresses no measurable intensity, so it contributes zero. “Has no words” gets 2 rather than assuming extreme shock; the explicitly shocked-silent option gets 3. Approval and disapproval both get 1; mild pleasure and mild disappointment both get 1. Fire gets 3 because its meaning is intense enthusiasm; heartbreak gets 4.

## Replaying and tuning

The sole weight source is `src/data/impact-weights.json`, separate from the cast and reaction palette. It does not enter Jev prompts or alter the Gallery/history catalog fingerprint. Every saved crowd is rescored on display using the currently bundled version. No migration, saved-result rewrite, allowance use, or Jev call is required. New renders of old crowds will reflect future weight revisions; downloaded images remain fixed and display the scoring version.

Scores appear above completed grids, inside History entries, on Gallery cards, in person-card intensity labels, and in exported PNGs. No score is shown for the initial waiting crowd. While a new run is pending, the previous result and score stay together with a previous-crowd label. Unsubmitted drafts, grouping, pins, and claps never change the score. The Leaderboard defaults to **Most applauded** (claps) and also offers **Biggest reactions** (displayed Reaction score). Both show up to 20 curated Gallery entries. Scores and claps remain independent; ties use earlier publication, then stable entry ID. Switching views opens the new #1. No results are regenerated or rewritten.

For calibration, compare the breakdowns of saved events. Change the relevant weight in the JSON and bump its version; do not tune weights per event or invent more intense reactions. Run scoring tests and compare old/new results before adopting a new version. These are explicit editorial values, not a validated psychological scale. No in-app weight editor is included in this first version.

## Baseline saved crowds

Observed September 18, 2026, using the Desktop history backup. Results are derived from its saved reaction IDs, not from interpreting the event text anew.

| Event | Impact | Raw points | Strong (3–4) | Quiet (0) |
|---|---:|---:|---:|---:|
| It's 25 years since 911 in NYC. | 32 | 128 | 0 | 29 |
| Residents organise a campaign to save their local park | 35 | 138 | 26 | 21 |
| The beloved community centre is being demolished | 45 | 179 | 14 | 12 |
| Everyone gets a raise if you have a job | 36 | 144 | 3 | 3 |
| The saved hypothetical about tap water causing cancer | 32 | 127 | 3 | 0 |

This exposes a useful distinction: a dramatic event headline need not score highly if the model selected cautious or reflective meanings. The score describes the actual saved output. The park crowd has more strong reactions than the demolition crowd, but more quiet reactions too; averaging the whole crowd can therefore give it a lower total.

## Complete v1 weights

| Emoji | Meaning | Intensity |
|---|---|---:|
| 😐 | Feels neutral; no strong reaction | 0 |
| 😀 | Feels happy about the news | 2 |
| 😃 | Feels eager and enthusiastic | 3 |
| 😄 | Feels delighted | 3 |
| 😁 | Can barely contain their excitement | 4 |
| 😆 | Finds it extremely funny | 3 |
| 😅 | Feels relieved after a close call | 2 |
| 😂 | Finds it laugh-out-loud funny | 3 |
| 🤣 | Finds it absurdly hilarious | 4 |
| 🙂 | Feels mildly pleased | 1 |
| 🙃 | Finds the situation ironically frustrating | 2 |
| 😉 | Sees a playful opportunity | 1 |
| 😊 | Feels warmly appreciative | 2 |
| 😇 | Feels pleased that someone did the right thing | 2 |
| 🥰 | Feels loved or emotionally touched | 3 |
| 😍 | Absolutely loves the idea | 3 |
| 🤩 | Feels dazzled or deeply impressed | 3 |
| 🥳 | Wants to celebrate | 3 |
| 😎 | Feels confident and unbothered | 1 |
| 🤓 | Finds it intellectually exciting | 2 |
| 🧐 | Wants to examine the details | 1 |
| 🤔 | Is considering what it means | 1 |
| 🤨 | Questions whether the claim is credible | 1 |
| 😕 | Feels confused | 1 |
| 😟 | Feels worried | 2 |
| 🙁 | Feels mildly disappointed | 1 |
| ☹️ | Feels deeply disappointed | 3 |
| 😮 | Feels surprised | 2 |
| 😯 | Is quietly taken aback | 2 |
| 😲 | Finds it astonishing | 3 |
| 😳 | Feels embarrassed or exposed | 2 |
| 🥺 | Feels vulnerable and hopes for kindness | 2 |
| 🥹 | Feels moved to tears | 3 |
| 😢 | Feels sad | 2 |
| 😭 | Feels overwhelmed by sorrow | 4 |
| 😤 | Feels frustrated and determined to push back | 3 |
| 😠 | Feels angry | 3 |
| 😡 | Feels furious | 4 |
| 🤬 | Finds it outrageously unacceptable | 4 |
| 😱 | Feels horrified | 4 |
| 😨 | Feels afraid | 3 |
| 😰 | Feels anxious about what might happen | 2 |
| 😥 | Feels upset but somewhat relieved | 2 |
| 😓 | Feels stressed and burdened | 3 |
| 🫣 | Wants to look but fears what they will see | 2 |
| 🫢 | Is shocked into silence | 3 |
| 🤭 | Finds it amusing but tries to hide it | 1 |
| 🫡 | Feels a duty to step up | 2 |
| 🤫 | Thinks this should be kept quiet | 1 |
| 🤥 | Suspects someone is lying | 2 |
| 😶 | Has no words | 2 |
| 🫥 | Feels overlooked or invisible | 2 |
| 😶‍🌫️ | Feels mentally foggy or disconnected | 1 |
| 😑 | Has run out of patience | 2 |
| 😒 | Feels unimpressed and annoyed | 2 |
| 🙄 | Finds it tiresome or predictable | 1 |
| 😏 | Feels smugly vindicated | 2 |
| 😬 | Anticipates an awkward or unpleasant outcome | 2 |
| 🫠 | Feels overwhelmed and barely holding together | 4 |
| 🤐 | Has an opinion but will not share it | 0 |
| 😔 | Feels quietly discouraged | 1 |
| 😞 | Feels let down | 2 |
| 😖 | Finds it difficult to bear | 3 |
| 😣 | Is struggling to cope | 3 |
| 😩 | Feels exhausted by yet another problem | 3 |
| 😫 | Feels pushed beyond their limit | 4 |
| 🥱 | Finds it boring or uninteresting | 0 |
| 😴 | Feels too disengaged to care | 0 |
| 🤤 | Finds something irresistibly appealing | 3 |
| 😋 | Looks forward to enjoying it | 2 |
| 😛 | Takes it playfully rather than seriously | 1 |
| 😜 | Feels mischievous and playful | 2 |
| 🤪 | Embraces the ridiculousness | 2 |
| 😝 | Responds with teasing irreverence | 1 |
| 🤑 | Sees a chance to make money | 2 |
| 🤗 | Wants to offer warmth and support | 2 |
| 🤲 | Hopes to receive help or generosity | 2 |
| 🙏 | Feels grateful or hopeful | 2 |
| 👏 | Approves and applauds | 2 |
| 🙌 | Feels triumphant | 3 |
| 👍 | Thinks this is a good development | 1 |
| 👎 | Thinks this is a bad development | 1 |
| 🤝 | Welcomes cooperation or agreement | 2 |
| 💪 | Feels motivated to tackle the challenge | 3 |
| 🤞 | Hopes things turn out well | 1 |
| 🤷 | Does not know or has no firm opinion | 0 |
| 🤦 | Thinks someone made an obvious mistake | 2 |
| 💔 | Feels heartbroken | 4 |
| ❤️‍🩹 | Feels cautiously hopeful after being hurt | 1 |
| ❤️ | Feels deep affection or care | 3 |
| 🔥 | Feels fired up and intensely enthusiastic | 3 |
| 👀 | Is intrigued and watching closely | 1 |
| 🍿 | Wants to watch the drama unfold | 1 |
| 🚩 | Sees a serious warning sign | 3 |
| 🚀 | Sees exciting potential for rapid progress | 3 |
| ⚖️ | Sees competing interests that need balancing | 1 |
| ⏳ | Wants to wait before judging | 1 |
| 🛑 | Thinks this needs to stop | 3 |
| 💡 | Sees a useful idea or possibility | 2 |
| 🕊️ | Hopes for peace and reconciliation | 2 |


## Famous people v1

The four-person test uses its separate 25-entry table in src/data/famous-people/impact-weights.json. Normalize summed intensity by the maximum for the actual roster (16 points for four people), multiply by 100 and round. Everyday people still gives exactly the original points divided by four. Intensity weights are never sent to Jev. See [illustrated crowd notes](FAMOUS-PEOPLE.md).
