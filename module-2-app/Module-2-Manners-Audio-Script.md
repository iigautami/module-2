# Module 2 — Manners · Audio Script

Inventory of the learner-facing text Module 2 can display or speak, arranged in the order learners encounter it. Suggested audio IDs are unique and stable; one row represents one recording unless a row explicitly contains a runtime placeholder.

### Source of truth

| File | What it supplies |
|---|---|
| `src/module-card-contentData.js` | Manners intro card copy and its image description |
| `src/HomeScene.jsx` | Module overview, activity cards, lock states, calls to action |
| `src/lessonsData.js` and `src/Lessons.jsx` | All 38 lesson slides, displayed wording, section picker and lesson completion |
| `src/content.js` | Activity names, descriptions, questions, answers and scoring data |
| `src/Activities.jsx` | Activity prompts, randomized feedback, controls and results |
| `src/Shared.jsx`, `src/LearningBuilding.jsx`, `src/App.jsx` | Shared headers, building labels, navigation and other screens |

`LayoutControls.jsx` is an unmounted authoring tool and is excluded. The JSON files in `reference/` are test baselines, not learner-facing content.

### Audio status and recording notes

- Audio playback is currently disabled (`AUDIO_ENABLED = false`). The app does not currently play or require recordings; the “Record this” wording is an implementation-ready script for a future audio pass.
- The lesson slide narration call uses the normalized lesson text shown in section 2. The existing lesson speaker control is labelled “Read this slide aloud” but is currently wired to the section title (“Classroom Manners” or “Social Manners”). This is a source mapping mismatch; the script lists the slide narration the learner should hear when that feature is enabled.
- Activity speaker controls are also silent while audio is disabled. The `speak()` calls described below document the intended spoken strings.
- Fill Up word options are shuffled for each question. Sorting cards are shuffled on a retry. Positive and retry feedback are selected at random and the same phrase is not repeated immediately.
- `{current}`, `{total}`, `{word}`, `{activity}`, and `{stars}` are runtime values. Record a reusable clip for each distinct value where practical, or assemble the phrase from short clips.
- `lessonsData.js` retains legacy audio filenames in its `audio` property. Module 2 currently does not load or play those files.
- Symbols and illustrations are visual: do not voice decorative stars, arrows, bucket check/cross artwork, or punctuation used only for styling. Some source illustrations may contain lettering baked into the image; this inventory covers app text and accessibility descriptions, not OCR of artwork.

### Voice guidance

Use one warm, friendly teacher voice for young learners. Speak clearly at a relaxed pace, pausing at commas and full stops. Keep correction messages encouraging. The displayed lesson wording below reflects the app’s capitalization, punctuation, contraction, and line-break normalization; a slash (` / `) marks a visual line break, not a spoken pause requirement.

---

## 1 · Module overview and activity cards

### Default Manners card

| Audio id | Record this | Where / when |
|---|---|---|
| `overview.intro.title` | Manners | Default overview card heading |
| `overview.intro.body` | Discover kind words, polite actions and ways to show respect. | Default overview card description |
| `overview.intro.art` | Sam offers Maya a yellow present with a red bow. | Image description; accessibility/optional narration |

### Lesson card

| Audio id | Record this | Where / when |
|---|---|---|
| `overview.lesson.title` | Lesson | Lesson card heading |
| `overview.lesson.description` | Explore Classroom Manners and Social Manners. | Lesson card description |
| `overview.lesson.action` | Press Start when you are ready to begin. | Unlocked card’s second line |
| `overview.lesson.say` | Lesson. Explore Classroom Manners and Social Manners. Press Start when you are ready to begin. | Optional combined card reading |
| `overview.lesson.start` | Let us Learn | Accessible name of the lesson start button |

### Activity cards

The card’s second line depends on its state: an unlocked card invites the learner to start; a locked card shows the shared lock-tail sentence. “Great job…” is shown after Classroom lessons are completed.

| Audio id | Record this | Where / when |
|---|---|---|
| `overview.card.fill.title` | Fill Ups | Activity card heading |
| `overview.card.fill.description` | What should I say now? | Unlocked activity card |
| `overview.card.sort.title` | Sorting Bucket | Activity card heading |
| `overview.card.sort.description` | Put each picture in the right bucket. | Unlocked activity card |
| `overview.card.yesno.title` | Yes / No | Activity card heading |
| `overview.card.yesno.description` | Is this good manner? | Unlocked activity card |
| `overview.card.locked.fill` | Finish Sorting Bucket to unlock this activity. | Fill Ups locked state |
| `overview.card.locked.sort` | Finish Yes / No to unlock this activity. | Sorting Bucket locked state |
| `overview.card.locked.yesno` | Complete Classroom Manners to unlock this activity. | Yes / No locked state |
| `overview.card.lockTail` | Complete the previous step to continue your journey. | Second line of a locked card |
| `overview.card.action` | Press Start when you are ready to begin. | Second line of an unlocked card |
| `overview.card.classroomComplete` | Great job! You finished Classroom Manners. Start your first activity, or choose Social Manners from the lesson door. | Card shown just after Classroom lessons are completed |
| `overview.card.start` | Start | Visible action on an unlocked card |
| `overview.card.lockedButton` | Locked | Visible action on a locked card |
| `overview.card.letUsPlay` | Let us Play | Accessible name for an unlocked activity start button |

Activity card art descriptions are generic in the current UI: “Mascot completing an activity” for an activity image, and “Mascot reading a book” for the lesson image. The overview speaker control is labelled “Read this card aloud”; it is currently disabled and has no connected narration.

---

## 2 · Lessons — 38 slides

Each row is the complete visible lesson sentence for one slide and the intended single narration clip. The slide image has no separate visible body copy. The page counter is shown visually as `1 / 19` through `19 / 19` for each section.

### Classroom Manners — slides 1–19

| Audio id | Record this | Where / when |
|---|---|---|
| `lesson.classroom.cm01` | I put the waste / in the dustbin | Slide CM-01 |
| `lesson.classroom.cm02` | I keep the classroom clean | Slide CM-02 |
| `lesson.classroom.cm03` | I share things / with my friends | Slide CM-03 |
| `lesson.classroom.cm04` | I raise my hand / and wait for my turn | Slide CM-04 |
| `lesson.classroom.cm05` | If I am upset / then I will ask for help | Slide CM-05 |
| `lesson.classroom.cm06` | In my classroom / I stand in a queue | Slide CM-06 |
| `lesson.classroom.cm07` | I greet my / teachers and elders | Slide CM-07 |
| `lesson.classroom.cm08` | I will keep my / hands and feet to myself | Slide CM-08 |
| `lesson.classroom.cm09` | I will NOT pull / anyone’s hair | Slide CM-09 |
| `lesson.classroom.cm10` | I will NOT run / in the classroom | Slide CM-10 |
| `lesson.classroom.cm11` | I will NOT fight / with my friends | Slide CM-11 |
| `lesson.classroom.cm12` | I will NOT stay / out of my seat | Slide CM-12 |
| `lesson.classroom.cm13` | I will NOT hurt anyone / with my words or actions | Slide CM-13 |
| `lesson.classroom.cm14` | I will NOT shout / and scream in the classroom | Slide CM-14 |
| `lesson.classroom.cm15` | I will NOT litter / in the classroom | Slide CM-15 |
| `lesson.classroom.cm16` | I will NOT jump / in the classroom | Slide CM-16 |
| `lesson.classroom.cm17` | Before I sneeze, / I cover my nose and mouth | Slide CM-17 |
| `lesson.classroom.cm18` | I listen carefully while / someone else is speaking | Slide CM-18 |
| `lesson.classroom.cm19` | I keep my desk clean / by putting my things away | Slide CM-19 |

### Social Manners — slides 1–19

| Audio id | Record this | Where / when |
|---|---|---|
| `lesson.social.sm01` | I knock before I enter | Slide SM-01 |
| `lesson.social.sm02` | I will be kind / to everyone | Slide SM-02 |
| `lesson.social.sm03` | I say “Please” / when I need something | Slide SM-03 |
| `lesson.social.sm04` | I say “Thank you” / when I receive gifts | Slide SM-04 |
| `lesson.social.sm05` | I say “Excuse me” / when I interrupt | Slide SM-05 |
| `lesson.social.sm06` | I say “Sorry” / when I am wrong | Slide SM-06 |
| `lesson.social.sm07` | When I play, / I wait for my turn | Slide SM-07 |
| `lesson.social.sm08` | I share my toys / with my friends | Slide SM-08 |
| `lesson.social.sm09` | I say “Hello!” / when I meet my friend | Slide SM-09 |
| `lesson.social.sm10` | I ask before / touching or hugging | Slide SM-10 |
| `lesson.social.sm11` | When I listen / I nod and say “Okay” | Slide SM-11 |
| `lesson.social.sm12` | I listen carefully to / my elders when they speak | Slide SM-12 |
| `lesson.social.sm13` | I ask for help / whenever I need it | Slide SM-13 |
| `lesson.social.sm14` | When I am indoors / I use my indoor voice | Slide SM-14 |
| `lesson.social.sm15` | I smile and wave / to greet people | Slide SM-15 |
| `lesson.social.sm16` | When I play, / I include all my friends | Slide SM-16 |
| `lesson.social.sm17` | When I leave, / I say “Goodbye!” | Slide SM-17 |
| `lesson.social.sm18` | If I feel upset / I take deep breathes | Slide SM-18 |
| `lesson.social.sm19` | I ask before I take / something that is not mine | Slide SM-19 |

### Lesson selector, navigation and completion

| Audio id | Record this | Where / when |
|---|---|---|
| `lesson.section.classroom` | Classroom Manners | Section card and lesson header |
| `lesson.section.social` | Social Manners | Section card and lesson header |
| `lesson.section.pageCount` | 19 lesson pages | Incomplete section card |
| `lesson.section.completed` | Completed. Read again. | Completed section card; screen uses a centered dot between the phrases |
| `lesson.nav.previous` | Previous | Lesson navigation button |
| `lesson.nav.next` | Next | Lesson navigation button |
| `lesson.counter` | `{current}` of 19 | Accessible page-counter label; usually not narrated |
| `lesson.success.title` | Well done! | Lesson completion screen |
| `lesson.success.body` | You completed this lesson. | Lesson completion screen |
| `lesson.success.action` | Start Activities | Button after both lesson sections are complete |
| `lesson.imageUnavailable` | Image unavailable. | Screen-reader status if a slide image fails to load |

---

## 3 · Fill Ups activity

The activity has six image-led questions. The question descriptions below are image alternative text, not visible captions. Each question accepts one corresponding word; all six options appear in a shuffled order.

### Header, instruction and question images

| Audio id | Record this | Where / when |
|---|---|---|
| `fill.title` | Fill Ups | Activity header |
| `fill.prompt` | What should I say now? | Instruction and prompt speaker |
| `fill.image.q1` | Zara wants to use a crayon from Kabir’s open box and is asking for it. | Q1 image description; answer: Please |
| `fill.image.q2` | Sofia hands Malik a pencil and Malik receives it. | Q2 image description; answer: Thank you |
| `fill.image.q3` | Kenji has accidentally bumped the table and Layla’s block tower has fallen. | Q3 image description; answer: Sorry |
| `fill.image.q4` | Priya needs to walk past Diego and Wei, who are chatting in the corridor. | Q4 image description; answer: Excuse me |
| `fill.image.q5` | Amara arrives in the classroom in the morning with her backpack, and Zara waves to greet her. | Q5 image description; answer: Hello |
| `fill.image.q6` | At the end of the school day Kabir leaves through the gate with his backpack and waves to Layla, who stays at the gate. | Q6 image description; answer: Goodbye |

### Word options and answer target

| Audio id | Record this | Where / when |
|---|---|---|
| `fill.option.please` | Please | Shuffled option; Q1 answer |
| `fill.option.thankYou` | Thank you | Shuffled option; Q2 answer |
| `fill.option.sorry` | Sorry | Shuffled option; Q3 answer |
| `fill.option.excuseMe` | Excuse me | Shuffled option; Q4 answer |
| `fill.option.hello` | Hello | Shuffled option; Q5 answer |
| `fill.option.goodbye` | Goodbye | Shuffled option; Q6 answer |
| `fill.answer.empty` | Drop here | Empty answer slot |
| `fill.answer.slot` | Answer slot | Accessibility name before an option is selected |
| `fill.answer.place` | Place `{word}` in the answer slot | Accessibility name after an option is selected |
| `fill.options.label` | Word options | Accessibility label for the option group |

---

## 4 · Sorting Bucket activity

There are six picture-and-caption cards. On a retry, card order is shuffled. Each item can be dropped into either bucket or selected and placed by tapping.

| Audio id | Record this | Where / when |
|---|---|---|
| `sort.title` | Sorting Bucket | Activity header |
| `sort.prompt` | Put each picture in the right bucket. | Instruction and prompt speaker |
| `sort.item.raiseHand` | Raise your hand to speak | Card 1; Good Manner |
| `sort.item.shout` | Shout in the classroom | Card 2; Bad Manner |
| `sort.item.waitLine` | Wait in the line | Card 3; Good Manner |
| `sort.item.runCorridor` | Run in the corridor | Card 4; Bad Manner |
| `sort.item.shareToys` | Share your toys | Card 5; Good Manner |
| `sort.item.tidyDesk` | Keep your desk tidy | Card 6; Good Manner |
| `sort.bucket.good` | Good Manner | Green bucket label; tapping the bucket with no selected card speaks this label |
| `sort.bucket.bad` | Bad Manner | Red bucket label; tapping the bucket with no selected card speaks this label |
| `sort.cards.label` | Pictures to sort | Accessibility label for the card area |
| `sort.card.select` | Select `{item}` | Accessibility name for a card |
| `sort.bucket.goodLabel` | Good Manner bucket | Accessibility name for the green bucket |
| `sort.bucket.badLabel` | Bad Manner bucket | Accessibility name for the red bucket |

---

## 5 · Yes / No activity

The prompt and the scenario sentence are spoken together by the activity’s automatic narration call. The learner answers with YES or NO; the question order is fixed.

| Audio id | Record this | Correct answer |
|---|---|---|
| `yesno.title` | Yes / No | Activity header |
| `yesno.prompt` | Is this good manner? | Instruction and prompt speaker |
| `yesno.q1.say` | Is this good manner? I say thank you when someone helps me. | YES |
| `yesno.q2.say` | Is this good manner? I raise my hand when I want to speak in the classroom. | YES |
| `yesno.q3.say` | Is this good manner? I shout out answers without waiting for my turn. | NO |
| `yesno.q4.say` | Is this good manner? I push to get to the front of the line. | NO |
| `yesno.q5.say` | Is this good manner? I tidy up my toys after I play. | YES |
| `yesno.q6.say` | Is this good manner? I interrupt my friend when they are talking. | NO |
| `yesno.q7.say` | Is this good manner? I cover my mouth with my elbow when I cough. | YES |
| `yesno.q8.say` | Is this good manner? I chew with my mouth open. | NO |
| `yesno.q9.say` | Is this good manner? I share my toys with my friends. | YES |
| `yesno.q10.say` | Is this good manner? I throw trash on the floor. | NO |
| `yesno.answer.yes` | YES | Left answer button |
| `yesno.answer.no` | NO | Right answer button |

---

## 6 · Feedback messages

The app randomly chooses a phrase from the correct or retry pool. A phrase does not repeat immediately after itself. The visible message is displayed without a tick or cross glyph.

### Correct (10)

| Audio id | Record this |
|---|---|
| `feedback.correct.yay` | Yay! |
| `feedback.correct.hurray` | Hurray! |
| `feedback.correct.greatJob` | Great job! |
| `feedback.correct.awesome` | Awesome! |
| `feedback.correct.youGotIt` | You got it! |
| `feedback.correct.wellDone` | Well done! |
| `feedback.correct.fantastic` | Fantastic! |
| `feedback.correct.thatsRight` | That’s right! |
| `feedback.correct.amazing` | Amazing! |
| `feedback.correct.goodJob` | Good job! |

### Retry (7)

| Audio id | Record this |
|---|---|
| `feedback.retry.uhOh` | Uh-oh! |
| `feedback.retry.oops` | Oops! |
| `feedback.retry.notQuite` | Not quite! |
| `feedback.retry.tryAgain` | Let’s try again! |
| `feedback.retry.almost` | Almost! |
| `feedback.retry.onceMore` | Try once more. |
| `feedback.retry.hmm` | Hmm, let’s try again. |

---

## 7 · Activity completion screens

The star message reflects the learner’s score. The next-step button is available even at zero stars. Sorting’s 3-star result hides “Try Again”; its other results show both actions.

| Audio id | Record this | Where / when |
|---|---|---|
| `result.title.complete` | Activity Complete! | Result heading when stars are above zero |
| `result.title.retry` | Let us try again! | Result heading at zero stars |
| `result.stars3` | Amazing! You earned 3 stars. | 100% accuracy |
| `result.stars2` | Well done! You earned 2 stars. | At least 75% accuracy, below 100% |
| `result.stars1` | Good try! You earned 1 star. | At least 50% accuracy, below 75% |
| `result.stars0` | Let us try again! | Below 50% accuracy |
| `result.activity.fill` | Fill Ups | Activity name below the stars |
| `result.activity.sort` | Sorting Bucket | Activity name below the stars |
| `result.activity.yesno` | Yes / No | Activity name below the stars |
| `result.retry` | Try Again | Retry button, when available |
| `result.nextActivity` | Next Activity | Forward button for Yes / No and Sorting Bucket |
| `result.activities` | Activities | Button after Fill Ups; returns to the activity hub |
| `result.status` | Completed | Completion header chip |
| `result.starsAlt` | `{stars}` of 3 stars | Accessibility label of the star graphic; values 0–3 |

---

## 8 · Shared header, navigation and other screen text

| Audio id | Record this | Where / when |
|---|---|---|
| `chrome.brand` | NeuroNest | Header wordmark |
| `chrome.module` | Manners | Header module name |
| `chrome.back.home` | Back to home | Activity back button; also its tooltip |
| `chrome.back.module` | Back to module home | Overview and completion back buttons |
| `chrome.back.lesson` | Back to home | Lesson back button accessible name |
| `chrome.activityProgress` | `{current}` / `{total}` | Visible activity counter, e.g. “1 / 6” |
| `chrome.activityProgressLabel` | `{current}` of `{total}` | Activity counter accessibility label |
| `chrome.readInstruction` | Read this instruction aloud | Prompt speaker accessibility label |
| `chrome.readScreen` | Read this screen aloud | Shared screen speaker accessibility label |
| `chrome.readSlide` | Read this slide aloud | Lesson speaker accessibility label |
| `chrome.readCard` | Read this card aloud | Overview card speaker accessibility label |
| `chrome.audioOff` | Audio is off for now | Speaker tooltip while audio is disabled |
| `building.title` | Manners learning building | Building region accessibility label |
| `building.art` | Golden three-storey school building | Building image alternative text |
| `building.door` | Lessons | Visible door label |
| `building.openLessons` | Open Manners lessons | Door accessibility name |
| `building.window.locked` | `{activity}`, locked until the previous step is complete; `{stars}` of 3 stars | Locked activity window accessibility label |
| `building.window.open` | `{activity}`; `{stars}` of 3 stars | Unlocked activity window accessibility label |
| `overview.back` | Back to module home | Overview home button accessibility name |
| `overview.closeCard` | Close activity card | Close button accessibility name |
| `overview.readCard` | Read this card aloud | Card speaker accessibility label |
| `overview.mascotCar` | Mascot waving from a blue car | Car image alternative text |
| `overview.lessonArt` | Mascot reading a book | Lesson card image alternative text |
| `overview.activityArt` | Mascot completing an activity | Activity card image alternative text |
| `placeholder.title` | Coming Soon | Placeholder screen, if opened |
| `placeholder.body` | This page is a placeholder for now. | Placeholder screen, if opened |

---

## 9 · Recording order

1. **Shared feedback (17)** — correct and retry phrases used by activities.
2. **Lesson slides (38)** — one clip for each normalized slide sentence.
3. **Activity instructions and question narration** — Fill Ups instruction, Sorting Bucket instruction, Yes / No prompt and ten combined Yes / No question lines.
4. **Options, sorting labels and image descriptions** — six Fill Ups words, six sorting captions, two bucket labels and six optional image descriptions.
5. **Overview and lesson navigation** — module card, activity card states, section chooser, lesson controls and success screen.
6. **Activity results and shared chrome** — scoring messages, actions, headers and counters.
7. **Accessibility labels and image descriptions** — record only if the audio layer will speak these labels. The accessible descriptions are listed above alongside their associated UI copy.

## Integration notes

- `AUDIO_ENABLED` is false in the current app. Turning it on would make the existing `speak()` calls audible, but it would not automatically connect pre-recorded files; a playback integration is still needed.
- Lesson text is transformed before display and intended narration: ellipses are removed, several source lines are rewritten in first person, capitalization is normalized, and “Thank you” uses a non-breaking space. Use the exact lesson wording in section 2, not raw strings from `lessonsData.js`.
- The Yes / No automatic narration combines “Is this good manner?” with the active scenario. The prompt speaker separately receives only the prompt.
- Fill Ups image descriptions are `alt` text and are not visible captions. They are included as optional spoken descriptions for an accessible audio mode.
- The visible image lettering inside illustrations is not catalogued here because it is baked into image assets rather than stored as app copy.
- The legacy `audio` filenames in lesson data do not match a current audio integration. Keep the suggested IDs above as the recording manifest unless the implementation defines a different naming convention.
