# Eric’s Chinese — courses, memory aids, and Watch preview

[Open Eric’s Chinese](https://3ricw.github.io/Chinese/).

## Start at My map

The first visit asks three short questions, one per screen: your companion, simplified or traditional characters, and how much you can read. **I’m new to Chinese** opens Level 1. **Skip** goes straight to the map. Either way the highlighted companion comes along. Turn it off with **Companion mode** in Settings. A green marker shows the suggested level. Tap another marker to see its lesson, then use the main button to start. **All worlds** lets you skip ahead and revisit any world. Previewing a level leaves your saved place alone.

- Follow one path through 89 levels in 22 worlds. Levels 1–4 and 41–44 are guided conversations. The remaining levels are short stories. The final two worlds cover all nine Night Train episodes.
- A completed conversation or a perfect story check earns a stamp. You can retry and replay as often as you want. These stamps are separate from chapter mastery. Old stamps and bookmarks are preserved in the same browser profile.
- **Course** opens textbook chapters. **More practice** includes your chapter, conversations, reading shortcuts and help. Daily Five and Lyric Room are optional. You can always return to the map from the main navigation.
- **Read** lets you combine a reading level with Saved, Unread, New or a search. On wider screens, select the eye beside a story to preview a line and its English meaning. Opening a preview leaves your reading position alone.
- **Lyric Room** keeps search in place while you browse. Choose a recording, search the collection or open **My songs** to filter saved tracks. Go back to return to the same artist. Tap **Aa** for larger lyrics and **Sync** to return to the current line after scrolling.
- The layouts draw on [Apple’s guidance on buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [Google’s adaptive list and detail layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts) and [W3C guidance on reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Already speak Chinese?

On the first visit choose **I speak it, but can’t read much** to start the reading check. **Pick a lesson myself** lets you choose instead. To try again later, open **More practice → My chapter → Character practice → My route** and choose **I know the sounds**.

- Match one character to its English meaning in your chosen script, or tap **I’m not sure**. There’s no audio, pinyin or timer. On a keyboard, use 1–4 for answers or Escape to return to the lesson picker.
- Starting at Lesson 5, two correct answers move the check later and two misses move it earlier. A split gets a third question. Up to five rounds sample Foundations and Lessons 1–20. This estimates where to practice, and assumes later chapters are generally harder.
- Review the characters you missed with their readings. On the first visit **Start Lesson…** opens that lesson. Later, **Use Lesson…** fills in the picker and you can change it before starting guided cards. Answers disappear when you leave the check. No XP, mastery, reviews, map stamps or bookmarks change from taking it.

## One course and word cards

**Chapters → Jump to…** opens Foundations or any lesson from 1 to 20. Choose Guided cards for a short introduction, Full chapter practice for every character or Word cards for phrases. New characters follow a teaching sequence, starting with 你 → 好 → 我 → 叫 in Greetings. Reviews can put missed items first. The chapter quiz still tests recall independently.

- **Word cards** includes 482 chapter entries. Pick a lesson, read a word, then reveal its pronunciation, meaning and example. Tap the pinyin to hear the word or a short phrase for ambiguous readings. Tap the example to hear the line. On a keyboard, press Space to reveal, 1 for Again or 2 for Got it. Switch between Simplified and Traditional in Settings.
- Sets have up to five words. Due reviews appear first. Again puts the word back once within the set and schedules it in ten minutes. Independent recalls advance through 1, 3, 7, 14, 30 and 60 days. Practicing early leaves a future due date unchanged. Close the sheet to pause. Open it to resume.
- Lessons 16–20 add 169 word entries, including 154 core items and 15 related terms, 117 additional characters, five short readings, five three-scene activities and 13 component puzzles. Vocabulary coverage was checked against [HanziStroke](https://www.hanzistroke.com/course/integrated-chinese-4th-edition-volume-2/lesson-16) and [HanziPress](https://www.hanzipress.com/flashcards/textbook/ic4/ic4-v2/ic4-v2-l16) for each lesson. This independent study material uses original examples and a custom teaching order. The supplied workbook ends at Lesson 15.
- Stable lesson IDs and both legacy storage slots preserve old study records. Cards, the chapter list, the story map and the reading catalog span the entire course. Saved word sets are part of the progress backup under `readingDesk.wordSteps`. Run `node tests/word-steps.cjs` to verify forms, examples, reviews and saved sessions.

## Screen layout · December 2026

- On phones, Lyric Room uses the full screen. Tap the house to return to **My map** or the back arrow to return to the song list. The lyrics scroll separately. Turn off **Follow** to browse at your own pace.
- Under the lyrics you can move by line, repeat a line, slow the song to 0.75× or 0.5×, or turn on **Line by line** to pause after each one. On a keyboard: space plays, ← and → change line, **R** repeats and **L** toggles Line by line. **Pinyin** switches between all words, new words only and off.
- YouTube can't play when `index.html` is opened as a file. On a Mac, double-click **Open Chinese App.command** to run the app at `http://localhost:8765/`. Progress is stored separately for each address, so use **Settings** to export a backup and import it there.
- On wide screens the player sits beside the lyrics. The controls and the active line adjust when you rotate your phone or resize the window.
- **My map** puts the next level first. Open More practice for additional activities. Course, Reading and Dictionary keep their controls above the lists. Expanded panels, long passages and larger text can still scroll.
- **Your progress** opens an overview with separate Activity, Chapters and Awards views. In Arcade, open **Daily quests** for the full list. On very short screens, switch courses on the Course tab.
- The browser checks exercise long timed lyrics, rotation and small screens with a simulated YouTube player. They also play the included audio file.

## In-app playback and lyric flashcards · December 2026

1. On **My map**, open **Lyric Room**. Choose a song under **Play here**, or expand **Browse all 327 recordings** and pick an artist. For Eric Chou’s 永不失聯的愛, choose **Demo** for the [original concept recording](https://www.youtube.com/watch?v=VVMvzBcSgrc) or **Unbreakable Love** for the [studio recording](https://www.youtube.com/watch?v=ewU4mcWplxQ).
2. Tap play on the video. The player opens while lyrics load. A missing lyric match leaves the recording available with a retry button. Previously saved automatic timer results with an identified title and artist can open in the player using the same saved lyrics and timing.
3. Tap **Flashcards** in a song. Try reading the characters before checking your answer. Use **Hear word** for a sound cue. **Show answer** reveals pronunciation, meaning and the line. With a timed YouTube track or audio file you can replay the line. Leaving the cards restores your place.
4. A rating saves the word on this device. **Again** brings it back once this round, then in ten minutes. **Got it** spaces successful reviews at 1, 3, 7, 14, 30 and 60 days. Practicing early cannot push a due date further out. A round has up to five words. Due saved words come first, followed by useful phrases in the song.
5. **Lyric words → Flashcards** reviews saved words across songs. When reviews are due, Lyric Room offers a shortcut. **Quiz** still lets you fill gaps in lyrics. Removing a word also removes its review schedule.

Full playback depends on the recording, region and provider. The app uses the [YouTube inline player](https://developers.google.com/youtube/player_parameters#playsinline) with a tap to play. For an unmatched search result, the app can look up the song and artist through the [Apple search service](https://performance-partners.apple.com/search-api) and show a matching [Apple Music player](https://artists.apple.com/support/1117-apple-music-marketing-tools). It may offer only a preview. The Apple player runs independently of the lyric timer. For lyrics without a working player, select a local audio file or a YouTube link right there. Audio files stay on your device and must be selected again on a later visit.

## Reading lyrics in your script · December 2026

Choose **Simplified 爱** or **Traditional 愛** on the welcome screen. You can change this later in Settings. For a quick start, build the greeting and select **Start level 1**. To pick a different course, name or companion, use **Choose a starting point**. **My map** shows the next lesson, your current step and a button that resumes paused work. Songs and Daily Five are optional.

- **Lyric Room** follows the character choice in Settings, including for previously saved songs. Use **Simplified**, **Traditional** or **Original** above the lyrics to change the current view without restarting the song. Opening another song uses your app preference again.
- Tap a word to compare spellings. The in-song quiz uses the current view. **Lyric words** and its practice use your app preference. Saved songs keep the source lyrics and timing. **Edit lyrics** opens the source text.
- Characters are converted locally, with no network call for conversion. The app uses phrase mappings for cases like 头发 → 頭髮 and 发现 → 發現. Names, dialect, word boundaries and ambiguous readings can still be wrong. Check **Original** when in doubt. Search can retry a title or artist in the other script.

The lyric converter uses modified dictionaries from [OpenCC 1.1.9](https://github.com/BYVoid/OpenCC/tree/ver.1.1.9/data/dictionary) by BYVoid and OpenCC contributors, under the [Apache License 2.0](OPENCC-LICENSE.txt). The embedded tables use preferred variants, Taiwan character forms, compact phrase overrides and extra lyric-specific mappings. The converter keeps a one-to-one code point alignment between display forms and source text.

## Save songs and make playlists · December 2026

On **My map**, choose **Lyric Room**. Use **Search**, **My songs** or **Playlists**. You can also enter “music”, “songs” or “playlist” in Quick find.

- Choose **Save song** on a result or above the player. **My songs** keeps the song, lyrics, timestamps and playback source in this browser. Saved songs have a shortcut on **My map**. Adjust the timing on a saved song and choose **Update song** to keep the new settings.
- Select **+ Add to playlist** on a saved song. Check an existing list or name a new one and press **Create**. In **Playlists**, choose a list, then **Edit songs** to change its contents. During practice, use **Previous** or **Next** to change songs. Removing a list leaves saved songs intact.
- To add a playlist link, paste it into Search and choose **Add**, or use **Playlists → + New**. Give the link a recognizable name and select **Save playlist**. Tracking parameters are discarded. Saved links and personal playlists are included in progress backups.
- **YouTube** and **YouTube Music** links with a playlist ID use the [YouTube playlist player](https://developers.google.com/youtube/iframe_api_reference). Select **Learn this song** on the current video. For a recognized recording, the app opens the saved song or looks up the lyrics. Otherwise enter its title to find lyrics for that exact video. Embedding depends on access, region and the uploader. Open the original playlist on YouTube if unavailable.
- **Spotify** links are saved shortcuts. They open the original playlist in Spotify. Use the full open.spotify.com playlist URL. The app does not read the account, copy the track list or sync Spotify playback.
- For a specific singer, enter a title and choose **+ Artist**. Recognized artist aliases work in simplified and traditional Chinese, pinyin and English. Results marked as covers, live performances, instrumentals or remixes have their own **Other versions** section. Incorrect or incomplete source metadata can still cause mismatches.
- Corrected three automatic recording matches for 遇见, 以后别做朋友 and 年少有为. Older automatic saves using the replaced video IDs are repaired when loaded.

## Search for a song · December 2026

Choose **Lyric Room** on **My map** or in the reading library. Type a title or artist and press **Search**. Tap a result to open the lyrics immediately. **Timed** means the lines have timestamps. **Text** means you can read and tap words at your own pace. Back returns to your results.

- The suggested songs below the search box are shortcuts. For example, try **晴天** or type **qing tian**. A shortcut opens the player while searching for lyrics. The local suggestions recognize simplified and traditional characters, pinyin and selected English names.
- The app matches 327 recordings by title and artist to specific YouTube recordings. Press play in the embedded player. Where available, a second recording is tried if the first embed fails. Some videos restrict playback. A music video can start later than the studio track.
- For a song without a built-in video, choose where to play it: open YouTube Music, YouTube or Spotify, copy the song’s link and paste it. The song plays here with its lyrics, and the link is remembered in this browser and in backups. Pasting a song link into the search box looks up its title with that service, then finds the lyrics. Spotify may play only a preview unless you are logged in to Spotify in the same browser. Lyrics can’t follow a preview.
- **Spot the word** plays a line with one word hidden. Pick what you heard. Six words, three hearts and up to three stars per song. Stars and links are saved as optional `stars` and `links` entries under `readingDesk.ink.music`. The game never changes lesson progress.
- **You can read N%** counts the characters in a song that you have already learned in the course.
- **Try 窗外** opens a 50-second original instrumental with eight timed Mandarin lines and optional English translations. Press play in the audio controls. The first line starts five seconds in.
- Expand **Use a specific video, file or your own lyrics** only if needed. Choose a YouTube link or a local recording, enter the song name and select **Find lyrics for this song**. Picking a result uses your chosen player. Alternatively import UTF-8 TXT or LRC, or paste text you have permission to use. A saved local recording needs to be reselected when reopening it. Audio stays on the device.
- Suggestions are generated locally as you type. Searching or tapping a suggestion sends title or artist queries to [LRCLIB](https://lrclib.net/docs). For a recognized title the app can try alternate spellings. Opening a matched video loads the [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference). Availability and timing depend on the provider and recording.
- With plain text, open **Add timing** to mark each line as it begins. Undo the last mark if needed. With timed lyrics, open **Timing & loop** to move the text earlier or later in half-second steps. **Follow** restores auto-scrolling. Tap a timestamp to replay from that line on YouTube or device audio. **Loop line** repeats up to the next timestamp.
- Tap a Chinese word to see pinyin and a definition when available. **Hear** uses the device’s speech voices. **Save word** adds the word, line and song title to **My words → Lyric words**. Use **Quiz** in a song or in the word list to fill in missing lyrics.
- **Save song** keeps up to 60 songs and **Playlists** keeps up to 30 lists in this browser, including lyrics, timing, title and YouTube ID when applicable. The limit is 400 lines, 260 characters per line and 16,000 characters per song including timestamps. Up to 300 lyric words, saved songs and the pinyin setting are included in progress backups under `readingDesk.ink.music`. Backups can contain personal text and song titles.

Word matching prefers the longest known phrase from course, story and additional music vocabulary. Individual character readings and glosses draw on an adapted subset of [Unicode Unihan 15.1](assets/music-characters-d432bb55abc5.json) with its license and notice included. Segmentation and pronunciation can be ambiguous. English translations for whole lines are supplied only for 窗外. No commercial song lyrics or recordings are bundled.

## Pixel style and companions · December 2026

The whole app uses one pixel style: square frames, 12×12 icons, block progress bars and an original pixel typeface, **Lantern Pixel**, for English headings and buttons. Chinese text, pinyin in lessons and longer reading stay in ordinary clear typefaces. The jade 中 mark is the logo, browser icon and home-screen icon.

The dragon, phoenix and turtle are drawn in code by `pixel-pals.js`. They follow the app’s original companion drawings on a 32×32 grid, with three growth stages each. The companion you choose walks beside you on My map, says a short Chinese line on Home (tap for pinyin and English), and reacts in lessons, Daily Five, stories and the Lyric Room. It never uses a character from a paused question. Turn off **Companion mode** in Settings to remove it everywhere. Companion choice, level, XP and badges are saved as before.

The typeface was drawn for this app and is embedded in `pixel-ui.css`.

## Pixel world map · December 2026

My map draws each of the 22 worlds as a pixel-art scene: its own ground, trees, water, weather and shops. Each level is a shop with its character on the sign: gold is next, red is cleared, cream is still to do. Tap a shop and the traveller walks there. The arrows move between worlds and **Map** opens the whole island. Dark mode turns every world to night. All art is drawn in code by `pixel-map.js`, with no image files. The buttons, levels and saves are the same as before. With animations off or reduced motion, the scene stays still.

## Game feel · December 2026

Levels open with a practice-square transition. Correct answers burst and build a combo, a newly read character joins **My characters**, and finished rounds rain characters. **My characters** on My map lists every course character and the ones you have read without help. Effects only watch results: they never change answers, progress or saves. They stop when animations are off in Settings or the device asks for reduced motion.

## Daily Five and responsive reading · December 2026

On **My map**, Lyric Room and Daily Five sit below the current level. Open **More practice** for the reading shortcut and My words. Expand **Stories & radio** for both series and the reading library, **My chapter** for character practice or **Conversations** to revisit a scene.

- **Daily Five** draws from 30 contrasting pairs and 60 sentence prompts. Choose the character that fits. Use **Hear sentence** or the English clue. After each choice, compare the forms and read the visual cue.
- The daily selection changes with the local calendar date. Backups keep up to 30 dates of first answers under `readingDesk.ink.days`. An unfinished set resumes on the same day. **Retry misses** and **Five more** leave the daily result and course mastery unchanged.
- On a keyboard, use **1** or **2** while the challenge has focus, then **Enter** to continue. In a story, focus a control or word and press **←** or **→** to change sentences.
- At 1100 CSS pixels and wider, the dictionary stays alongside illustrated stories. Select a word in the passage or in the list for the active line. **Escape** closes word details while focus is in the reader. Phones open a word sheet with the same save, pronunciation and example controls.
- The browser suite covers Chromium and WebKit. Phone viewport emulation cannot reproduce every hardware cutout, browser toolbar or installed speech voice.

The layout draws on [Apple’s iOS design guidance](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios/), [WebKit’s safe area guidance](https://webkit.org/blog/7929/designing-websites-for-iphone-x/), [responsive web design basics](https://web.dev/articles/responsive-web-design-basics) and [W3C keyboard practices](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/).

## Midnight Radio · December 2026

Find **Midnight Radio** in **My map → More practice → Stories & radio** or in the Reading room. **Take a call** opens a fictional conversation. **All calls** shows the station dial and your collection. Choose two replies per call, revisit recorded endings or use **Undo reply** to try a different path. Find one ending with each of the six callers for a bonus broadcast.

- Tap **Listen** for Mandarin playback or the speaker next to a reply to hear it before answering. **Listen first** hides the caller’s text until you reveal it. If speech fails, the transcript appears. The app uses your device’s speech synthesis and never needs microphone access.
- Tap words in a transcript to hear them or save them in **My words**. Tap **In context** to recover up to five missing words. When possible, a new sentence from a different story illustrates each word. Story results also offer a practice round.
- Saved-word reviews advance after correct answers at intervals of 1, 3, 7, 14 and 30 days. A miss returns in 10 minutes. Immediate retries and early correct answers leave the due date unchanged. Course grades and character mastery stay separate.
- Backup data under `readingDesk.ink` now includes the selected series, six call paths, collected endings and the review schedule. Previously saved stories use their original IDs.

## Reading room · December 2026

Open **Read** or choose a cover in **My map → More practice → Stories & radio**. The 81 illustrated stories span four difficulty levels and 18 scenes. **Course texts** opens 81 chapter readings. On phones, **Tools → Open Arcade** opens games.

- Choose **Board the train** under **The Night Train** in **More practice → Stories & radio** to follow a nine-episode mystery. **View route** opens the itinerary and your ticket. Collect one character per episode by answering both questions correctly. You can read episodes in any order.
- **Listen & match** plays five words from a passage or up to ten from **My words**. Choose the written form, then see the word back in its sentence. Speech uses the device’s Mandarin voice. A meaning hint opens if speech fails. Missed words repeat on retry.
- Use the line markers above a passage to jump to a sentence. The last line you selected is saved.
- Search by Chinese, English or pinyin. Bookmark a story, filter unread stories or choose **Surprise me**.
- Tap a word for pronunciation, a gloss and its original sentence. **Save word** adds it to **My words**. Practice up to ten words at a time and retry misses.
- **Focus** shows one line at a time. Pinyin and English are independent. **Listen** uses the device’s Mandarin voice. Playback, word lookup and Focus navigation update the saved line.
- Answer both questions correctly to earn a story stamp. Open **Story passport** to see each scene and jump to the next unread story there. These stamps are separate from spaced character recall and course grades.
- Bookmarks, saved words, positions, stamps and reading preferences live under `readingDesk.ink` in the existing backup. The retired exam links return to Home. Existing storage for the older page is left alone.

Run `node tests/ink.cjs` to check the collection, then run the regression and browser checks below. Keep the story IDs and the token keys stable when editing the lexicon. Glosses use dictionary tones. The superscript on a token key distinguishes alternate readings and is stripped from the displayed text.

## Lantern Lane

The warm-up introduces Lantern Lane. You can hear 你 and 好, combine them into 你好 and greet Lin at the street market. The guided setup presents name and companion selection before the first lesson. You can leave your name blank or study without a companion. Open **Course → Guided cards** for large character introductions, shape matching, and recall. Each chapter saves its own place. Desktop Scroll also offers Guided cards for the chapter you are studying. Choosing **I’m starting fresh** starts at the market gate. Open World 1 or World 11 or **My map → More practice → Conversations** to start or resume a conversation. Each stop teaches a few characters at a time, checks the meanings of the written forms, and rehearses the exchange before the independent conversation. The lesson remembers your exact step, including a pending answer. **Review the character lessons** reopens the preparation during a conversation or from its results.

Choose **No pinyin**, **New words**, or **All words** in any scene. New words starts on by default and fades readings for words recognized on a first try and individual characters already familiar from spaced recall. The preference carries across scenes and both writing systems.

World 1 has four conversations about greetings, drinks, directions, and prices. World 11 adds making plans, borrowing a book, ordering dinner, and inviting a friend out. Each scene mixes dialogue, movable word tiles, and bilingual matching. Missed turns return at the end of the scene. Passport stamps survive reloads and backups. Revisit dates advance after practice on different days. The app’s existing XP limits apply, and the character scheduler still uses separate recall checks.

Learners who know spoken Chinese or want to start at a particular class chapter can choose a short character lesson during setup. A separate shortcut on **My map** lets you resume a saved chapter lesson. Sound and reduced-motion preferences apply to the new interactions.

Run `node tests/lantern-lane.cjs` for the state and reward regressions. Run `node tests/map-progression.cjs` to play through all 89 levels in Simplified and Traditional, checking stamps, next steps and saved progress after reloads. The browser suite supports `python tests/lantern-browser.py --browser chromium` and `--browser webkit` with the corresponding Playwright browsers installed.

## Earlier releases

The notes below describe previous versions. For current navigation, see [Start at My map](#start-at-my-map).

## Home balance (2026-11-12)

Chapter/resume and Scroll remain first. A shared strip restores streak, learner level, daily goal, and due reviews below the task. The companion is substantially larger across desktop/tablet/phone layouts; the duplicate greeting streak is removed. Optional activities stay in More, Tools, and Arcade.

[Review](docs/home-balance-2026-11-12.md) · [Focused verification](tests/verification-home-balance.json). **1,647 relevant automated checks passed**. Actual device appearance remains unverified.

## Draw to search and simpler Home (2026-11-12)

Draw a character in Watch Search or the app Dictionary/Tools, choose a suggestion, and search its words. Choose additional characters to assemble a compound. Recognition runs locally with 9,507 licensed character descriptors; it offers approximate suggestions and no writing grade or learning credit. The model loads only when requested; text search remains available.

Home now centers on resume/start chapter and Scroll, with a small companion, actual streak, and one closed More section. Quests/games stay in Arcade. Dictionary is first in Tools; Review, common words, notes, catch-up, and other activities remain accessible.

[Review and limits](docs/draw-search-2026-11-12.md) · [Verification](tests/verification-draw-search.json) · [Data license](vendor/handwriting/README.md). **13,223 automated checks passed**; real-browser and physical Watch input/accuracy remain untested.

## Catch-up learning and clearer Home (2026-11-12)

Home → **Catch up on chapters** builds a recognition plan across Chinese 1 and 2, including missed Lessons 2–12 while class is on Lesson 13. Short sets mix due reviews with at most five new shapes using established guided learning and recall. Coverage and recall on later days are shown separately. Quizzes, words, readings, writing, and badges stay with their courses; shared character knowledge carries forward.

Home puts one task first, joins metrics, and collapses the guide while retaining companion, Scroll, quests, and three Quick games. Theme-aware glass styling and spacing clarify the hierarchy. Everyday controls share quiet sounds; grading, speech, mute, and milestones retain guarded feedback.

[Review and limitations](docs/catchup-focus-2026-11-12.md) · [Verification](tests/verification-catchup-focus.json). **13,040 automated checks passed**. Actual browser/device appearance and audio testing remain outstanding.

## Automatic Watch browser entry (2026-11-12)

Opening the normal app URL at Watch-sized dimensions now routes directly to word Search without requiring a touch-pointer signal or Watch-specific user agent. Native Watch viewport metadata avoids watchOS's wider shrink-to-fit layout; the same metadata is present on Search and the static topic dictionary. A small screen can also be detected when its browser reports a wider layout viewport. Phone/desktop entry, the explicit `?watch=1` link, and the `?full=1` bypass remain available.

[Review](docs/watch-auto-route-2026-11-12.md) · [Focused verification](tests/verification-watch-auto-route.json). All 991 checks rerun for this update passed, including 34 new routing checks. Real Watch browser verification remains outstanding.

## Watch search and save reliability (2026-11-12)

Saved words now have their own search field. Searches resume correctly when the page returns from the background, and word links/Back restore the correct query and list. Favorites change only after a successful browser write, so a failed save or removal cannot display a false Saved state. A healthy Watch saved list also loads independently of an unreadable main-app record.

Final startup additionally verifies that required stylesheets are available before saving state and revealing the interface. The existing recovery screen handles failure. The dictionary, course IDs, learning rules, theme effects, and reward safeguards are unchanged.

[Review](docs/watch-followup-2026-11-12.md) · [Verification](tests/verification-watch-followup.json). The release passed 12,783 automated behavior checks. Real browser and physical-device verification remains outstanding.

## Stable startup and Watch browser word search (2026-11-11)

The full app stays covered until every required module has finished. The old file-preview reference appears only without JavaScript; an early inline guard provides saved-theme loading and recovery for slow or failed requests. Main progress is written only after extensions have restored, so an interrupted startup cannot overwrite common-word records or notes. The existing module order, Pages origin, and saved progress keys remain.

[Watch word lookup](https://3ricw.github.io/Chinese/watch/) puts search first across 1,127 word/character entries. Search Chinese, English, or pinyin; filter courses/topics; save words; and return to the previous list. A static topic dictionary supports viewers without JavaScript. This browser view is available alongside the existing native Watch development preview. Dictionary browsing grants no mastery or XP; same-browser lookup assistance carries into paused full-app practice.

[Review and limits](docs/startup-watch-browser-review.md) · [Verification](tests/verification-startup-watch-browser.json). The release passed 12,744 behavior checks and structure checks across 12,217 views. Updated browser/device appearance, text entry, and audio remain untested on actual devices.

## Clear starting steps and responsive feedback (2026-11-11)

Home now starts new learners with the existing small guided introduction, explains the learning loop, and clearly separates optional quests/games. Established learners keep full-chapter priority; saved practice and due review still come first. The calendar and picture cue are expandable, and full chapter remains available from Home’s additional practice options. The compact glass hero, progress strip, companion, and five mobile destinations remain.

Desktop navigation has one cancelable traveling glass highlight. Original quiet UI ticks respect mute, spoken Chinese, and completion sounds; pending audio cannot play after cancellation or profile replacement. Motion uses the existing lifecycle and respects accessibility settings. No storage keys or learning/reward rules change.

[Design/research review](docs/clear-start-review.md) · [Continue development here](docs/CONTINUE-HERE.md) · [Verification record](tests/verification-clear-start.json). The update passed 12,074 behavior checks and structural checks across 12,210 generated views. These are automated mocks and source checks; actual browser/iPhone visual and audio testing remains outstanding.

## Memory notes, word visuals, and Apple Watch (2026-11-11)

Character notes are visible in Usage and Shape & memory. Common words have their own personal notes, and Tools includes a searchable shared notebook. Existing `state.memoryNotes` keys are retained; optional `state.commonWords.notes` records use the unchanged word IDs. Both note types round-trip through backups and follow the existing reset confirmation. Looking at notes or picture hints before answering records help, including paused practice.

All 600 common-word entries now have individually assigned original SVG memory cues: pictures for concrete concepts and diagrams for grammatical or abstract meanings. They appear during teaching and after reveal; cold recall stays plain unless the learner deliberately requests a picture hint (`V`). These are memory aids, not etymologies or 600 unique paintings. Course word details also offer matching cues or clickable character-shape compositions. The visual-memory preference is respected.

Tools → Apple Watch exports a five-card practice copy from the selected course’s studied characters, studied common words, or saved words. See [the native development preview](apple-watch/README.md) for iPhone/Watch source, build instructions, install limitations, and the explicit file-transfer workflow. Native Watch results stay separate from website mastery, XP, streaks, and companion rewards. No accounts or cloud synchronization have been added.

New checks: `node tests/notes-watch-visuals.cjs`, `node tests/notes-backup.cjs`, then `python3 tests/word-visual-raster.py`. The [Mac build workflow](.github/workflows/watch-checks.yml) tests the Swift model and compiles both native simulator targets. Browser mock tests, vector rasterization, simulator compilation, and physical-device testing are distinct.

## November 10 glass study desk and liquid ink

The attached dashboard video's composition now applies to the app's shared presentation: frosted sidebar and Quick Find, a feature/companion card beside a compact practice calendar, four actual progress cards, soft theme-colored atmosphere, illuminated edges and consistent rounded surfaces. Course, Review, Tools, Arcade, settings, reading, practice and study sheets share the same material. Streak, learner level, daily checks and due reviews use existing data. The companion's ring shows daily checks. Home keeps its primary next action, Scroll, quests, three Quick games and all existing paths. On phones, progress cards use two columns. Jade and all saved palettes, including Ink, remain compatible; solid surfaces and reduced motion remain available through the existing preferences and system fallbacks.

The ink transition restores a detailed folded boundary with wisps and veins. Thirteen compatible compound-path keyframes run for 1,000ms using the existing native snapshot lifecycle. The browser interpolates the geometry; JavaScript does not repaint it each frame. Empty/full mask endpoints, rapid toggles, failed/unsupported animation and saved settings are checked. Cleanup still waits for the native transition to finish, preserving the previous end-flash fix.

[The review](docs/glass-ink-review-2026-11-10.md) records the reference adaptation, implementation and verification limits. `tests/glass-ui.cjs` and optional `tests/ink-geometry.py` add material/data, vector-topology and actual raster-mask regressions. `tests/verification-2026-11-10-glass.json` records the release checks. The supported browser route remains unavailable; no actual browser or iPhone visual/audio/stylus testing is claimed. The 19-script / nine-stylesheet order and exact standalone reconstruction are retained. Learning engines, storage, course IDs, schedules and rewards are unchanged.

## November 10 visual studio

The newly supplied dashboard recording informs Home's aligned two-column composition: a colored next-action card and companion, attached daily status, and a quieter glass panel with actual seven-day activity and a course-relevant visual cue. Small screens stack the panels and condense the cue. The personalized greeting, direct Scroll action, streak/level/goal strip, quests, exactly three Quick games, Arcade access and secondary practice disclosure remain. All nine palettes, including Jade and Black, retain their saved IDs and preferences. Glass has solid high-contrast/reduced-transparency fallbacks.

The supplied Chineasy screenshots inform a picture → plain form → recall learning pattern. There are 59 original, code-native SVG picture cues, covering all 50 Foundations forms plus nine later characters. They use existing canonical records and render the actual simplified/traditional glyph. The shared Visual library is accessible from Home, Tools, chapter shape practice and Quick Find. Categories expand twelve cues at a time; Back preserves the category, and keyboard focus follows filtering and expansion. Pictures are modern mnemonics, explicitly distinguished from historical origins. No third-party artwork, screenshot text or curriculum is copied.

Picture cues accompany the existing clickable component diagram and personal memory notes in Shape & memory. Introductions and Scroll meet frames offer **Character alone**; unanswered recall, read/find frames and structural puzzles retain their original prompts. The visual-memory setting prevents automatic additions. Explicit picture lookup marks active character, quiz, writing, chapter and Scroll answers as assisted. Browsing, toggling and rendering grant no knowledge or rewards and add no storage keys. The existing single decoration observer is reused; picture insertion is idempotent.

The theme reveal now lasts 640 ms with a gentler low-frequency ink contour and smoother easing. The reveal stays filled until the browser finishes removing the native transition snapshots. Persistent pseudo-element rules suppress a second default cross-fade; rapid clicks, animation failures, reduced motion and later saved preference changes retain their guarded fallbacks. This fixes the lifecycle responsible for the reported end flash; perceptual smoothness still requires device testing.

`tests/visual-memory.cjs` covers glyphs in both scripts, all Foundations coverage, real category/pagination/Back behavior, keyboard focus, stale callbacks, observer idempotence, plain recall, assistance and unchanged browsing credit. The theme tests distinguish the animation's finish from the native transition's finish. The full regression suite and generated-view checks are recorded in `tests/verification-2026-11-10-visual.json`. Eight original SVGs were rasterized and visually inspected; this was illustration review, not browser UI testing. The future Playwright suite was updated and syntax checked but not run: supported browser control is unavailable in this environment.

The deployment now contains 19 ordered JavaScript assets and nine stylesheets. The new picture helper loads immediately before the existing workbook presentation module; the order of all previous scripts is retained. Curriculum, persistence validators, course migration, handwriting checks, review scheduling and reward engines are unchanged. The standalone export reconstructs the referenced assets exactly in deployment order.

## November 10 alignment, motion, and study flow

Tools now shares a full 900px content width across its heading, search, grouped list, and footer. Rows use one icon/text/chevron grid, descriptions use the available width, and old mobile absolute positioning is cleared. Arcade uses the same page width, responsive equal card columns, smaller glyph tiles, consistent Play positions, and a full-width quest section below the games. Existing activities, filters, effects, and rewards remain available.

The theme button adapts the attached recording's light/dark ink reveal using native browser snapshots and an original rippled edge. It applies the selected preference once, guards rapid clicks and stale callbacks, cleans up animations, and switches immediately for reduced motion or unsupported APIs. The bounded animation lasts 380 ms; this is not a claim about measured device latency. Saved palettes and system/light/dark preferences remain compatible.

Quick Find now has five result scopes, keyboard selection with Arrow keys/Enter, result feedback, a reset, and course-aware reading suggestions. Chinese forms, pinyin, English, shared common words, and activities remain searchable. Marked ü, v, and u: are equivalent in word search while u remains distinct. The original assistance accounting still runs before lookup. Optional setup shows its two existing steps; completion highlights actual finished steps and independent/helped results, offers retry or Done for now, and keeps the suggested next activity collapsed. Neither browsing nor a completion animation adds learning credit.

[The design review](docs/design-review-2026-11-10.md) records all ten requested reference sites, the video adaptation, and how the requested UX principles were applied. `tests/study-flow.cjs` adds interaction and deferred-animation regressions. `tests/verification-2026-11-10.json` records automated results and their limits. Real browser/iPhone visual, animation, audio, microphone, and stylus testing remain unverified because supported browser control is unavailable in this environment.

## November 8 grouping and component cues

Combines the reviewed workbook redesign with the supplied `claude2.zip` Gestalt version. The upload retains all 27 published assets and appends a small color/spacing layer. Its useful changes are integrated into the existing design assets, preserving the 18-script / 9-stylesheet execution order and avoiding a second decoration observer. The previous post-render Home replacement is removed: the effective Home renderer now produces its complete hierarchy directly.

Home puts one next action and the interactive companion above an attached streak/level/goal strip. Quests and all three Quick games share a second surface. Scroll remains directly available; stories, shapes, writing, Review, weekly missions, and the skill map sit in a native, keyboard-accessible **More ways to practice** disclosure. Progress and save status stay visible. Consistent spacing and fewer nested card surfaces distinguish the groups without removing those learning paths. Fuller Home content, the glass navigation controller, theme/mute controls, Back, and course selection remain intact.

The linked [Gestalt design article](https://www.merveilleux.design/en/blog/article/gestalt-psychology-laws) informed proximity, similarity, common-region grouping, and sheet/background separation. Labels and generic badges are quieter; pinyin uses the complementary theme color. Sheet blur retains reduced-transparency and increased-contrast fallbacks, and disclosure motion respects both the system and app settings. These are design decisions, not evidence of measured learning or retention gains.

Twelve explicit component-form groups now use consistent colors in visual-memory diagrams, labeled keys, and introductions, including simplified/traditional variants such as 讠/訁, 钅/釒, and 纟/糹. Existing Chinese forms, part names, accessible labels, and clickable lookups remain available without relying on color. Ambiguous forms such as 月 and 阝 stay neutral; unrelated forms are not bundled into broad semantic families. A short explanation distinguishes a visual association from the component's role in a particular character. Decoration does not alter knowledge, schedules, or reward records.

Only the effective Home markup and the two presentation assets change. All other 24 previously referenced assets remain byte-identical, including curriculum, learning/scoring functions, storage validators, handwriting checks, and course migration. `tests/workbook-design.cjs` now covers both courses' Home hierarchy, native disclosure markup, form equivalence, neutral ambiguous shapes, reused-node updates, idempotent notes, and unchanged progress/rewards. Numeric contrast checks cover pinyin and component tokens across every palette and both appearances. The complete automated suite and exact standalone reconstruction are recorded in `tests/verification-2026-11-08-grouping.json`. The updated Playwright suite is included but was not run; supported managed browser control is unavailable, so actual mobile layout, keyboard focus rendering, device audio, and stylus behavior remain unverified.


## November 8 workbook redesign review

Integrates the supplied Claude redesign as ordered versioned presentation assets. All 25 existing CSS/JavaScript assets remain byte-for-byte unchanged: the learning engine, curriculum, validators, progress keys, backups, and reward rules retain their tested implementations. The redesign adds nine coordinated pigment palettes, tinted dark surfaces, grouped Tools rows, a course segment control, large-to-small title behavior, and a workbook square for single Chinese forms. Existing palette IDs, including Black, remain stable; saved light/dark/system choices are respected. It adds visual polish and clearer organization, without adding curriculum or a new learning algorithm.

Review fixes preserve the established fuller Home and restore its visible quests and three quick games. Theme/mute controls and Back remain accessible. Course selection stays available on browsing pages and hidden during active practice. Navigation padding/height again follow the existing single frame easing controller. Correct/incorrect answer cues now win over neutral/dark fill rules. Reduced-transparency, increased-contrast, and the in-app motion preference override the new effects correctly. Mobile tabs and modal close controls keep 44px hit areas; workbook guides have a width limit. A stale title observer cannot alter a new page, and decoration scans are limited to live content and the open sheet.

`tests/workbook-design.cjs` checks these behaviors with DOM/observer fixtures, numeric contrast checks for all nine palettes in both appearances, and targeted stylesheet cascade checks. The original uploaded redesign fails 17 of those assertions; the reviewed version passes. That is a set of repeated assertions across several regressions, not 17 separate defects. `tests/browser-redesign.py` retains and adapts the supplied Playwright suite for future browser QA, including restored Home/control expectations and parsing of modern CSS colors. It was **not run** here: the supported managed browser route is unavailable. No real browser, iPhone, stylus, microphone, or rendered-pixel contrast verification is claimed.

## November 6 interface and learning update

Home, Course, Tools, Reading, Writing, and Practice now share a 900px content width, a common heading/control scale, and consistent spacing. The full Home remains: greeting, next action, companion, Scroll, daily status, quests, and three games. The established themes, palette preferences, effects, glass navigation controller, and companion artwork remain intact. Full chapter practice is the main character-learning action on Home, Course, and the Practice hub. Guided small sets remain available from the chapter options.

The Practice hub uses a clear chapter launch followed by three focused paths. Extra activities and camp customization are collapsed; stories give scene-specific explanations and quote the relevant Chinese evidence. Construction puzzles show enclosed parts inside the outer part, allow partial undo/reset, and display the assembled character after grading. Transformations reveal their final shape. Completion offers a direct retry of missed items, which remains helped practice. Adaptive suggestions check that an activity has material in the current course, chapter, and script. The fixed practice footer contains the answer/continue action, including typed reading checks.

Personal decks support single-word entry, editing, renaming, and removal as well as bulk import/export. Legacy `w0`/`w1` IDs are preserved; deleting a word never shifts remaining IDs. Edits keep the word ID and reset only that word's checks if its Chinese, reading, or meaning changes. Every new word gets a distinct stable ID. New validated fields `learningLab.deckWords` and `learningLab.wordSeen` stay inside the existing state and backup format. Old deck choice statistics do not manufacture typed-recall familiarity.

**Read & type** shows the written word and asks for its pinyin, without answer choices. Tones and spacing are optional; ü/v/u: are equivalent, while u stays distinct. Slash-separated readings are supported. This checks reading recall, not pronunciation or tones. Familiar requires unassisted typed recall on at least two separate days. Misses return a word to Learning; scheduled reviews lengthen after independent checks. Browsing or seeing feedback counts as help for 15 minutes; hints and immediate retries cannot advance familiarity. Meaning choices remain available and never grant word familiarity. Neither mode changes individual-character knowledge. Same-word credits continue to prevent reward farming across decks, scripts, and companion switches.

The 30-feature set below is preserved and refined rather than replaced. No curriculum scope, hosted origin, legacy character/storage key, course achievement, theme preference, or companion reward rule is renamed by this update. The linked Instagram reel has not been viewable in this environment; no advice from it is claimed.

## Connected practice

A single Practice area connects chapter runs, original stories, shape challenges, writing tools, personal decks, skill records, and an optional companion camp. It is available from Home, each chapter, Tools, and Quick Find. The existing five mobile destinations, full Home, Scroll, six Arcade games, themes, companions, achievements and reading library remain available.

There are 16 original three-scene episodes (48 scenes, 48 comprehension decisions, 48 reply decisions), 59 vetted component puzzles, and 38 transformations. Episodes cover exactly Foundations, Lessons 1–10, and the confirmed Chinese 2 Lessons 11–15. Every Chinese form in the scenes and reply choices is introduced by its lesson. A word preview supplies pinyin/gloss/audio, since knowing constituent characters does not guarantee knowing a word. These are original activities, not textbook extracts or an added textbook lesson sequence.

### Thirty requested ideas and their implementation

| # | Idea | Where and behavior |
|---|---|---|
| 1 | Mixed chapter runs | Practice → Chapter run alternates sound/reading, parts, checked writing, context, and a story decision. |
| 2 | Component puzzles | Spatial part previews, undo/reset, and an assembled-character explanation. |
| 3 | Lookalike duels | Duel prioritizes the existing confusable-character families. |
| 4 | Sound to character | Map pinyin and meaning to written forms; separate Listen & choose uses user-started audio. |
| 5 | Story missions | Three connected original scenes per lesson with comprehension decisions. |
| 6 | Cleaner practice screen | One focused exercise, persistent next action, contextual help, and visible full-chapter access. |
| 7 | Chapter encounters | A longer mixed run plus a concluding dialogue decision; does not bypass course badges or quizzes. |
| 8 | Real-world scenes | Message, menu, schedule, sign, and conversation formats drawn from the original episode content. |
| 9 | Mini comics | Three illustrated panels with original CSS people/scenery and the established companion artwork. |
| 10 | Dialogue missions | Chinese reply choices answer explicit situational goals. |
| 11 | Missing-character challenges | Complete original example sentences using context and meaning. |
| 12 | Character transformations | Vetted add/change-stroke challenges with explanations. |
| 13 | Component families | Explore recurring parts, then launch their construction puzzles. |
| 14 | On-demand dictation | Press Play and write, using live stroke checks. No automatic listening. |
| 15 | Font variety | Serif, sans, and Kai styles where installed; fonts use device fallbacks. |
| 16 | Homophone challenges | Distinguish same-reading characters through sentence meaning. |
| 17 | Adaptive practice | Suggest available material for the lowest recorded independent skill; reinsert misses and offer a direct retry. |
| 18 | Personal mistake album | Wrong/assisted answers and user-saved drawings, existing memory notes, and personal images. |
| 19 | Writing overlays | A translucent model guides spacing; no unsupported automatic freehand scoring. |
| 20 | Handwriting replay | Replay and scrub your strokes; an optional timer measures pace without rewarding speed. |
| 21 | Companion adventures | Camp vignettes open after completed runs, story practice, and week-spanning retention. |
| 22 | Companion abilities | Independent skills unlock named hints for each active companion; using them counts as help. |
| 23 | Custom habitats | Grove, pond, lantern hill, and toggled bamboo/lantern/stone decorations. |
| 24 | Weekly missions | Skill variety, independent checks, and practice on separate days. |
| 25 | Retention milestones | Three distinct recall days spanning a week unlock roots milestones. |
| 26 | Useful completion summaries | Independent/assisted results, skills practiced, missed items, and a reasoned next action. |
| 27 | Spoken Quick Find | Explicit mic button opens recognized text in editable Quick Find; unsupported/denied input has a typed fallback. |
| 28 | Personal decks | Single-word editing, CSV/TSV/JSON import/export, meaning choices, typed reading recall, and scheduled reviews; 10 decks of 100 words. |
| 29 | Skill maps | Recognition, writing, listening, shapes, words, and comprehension practice accuracy are separate. |
| 30 | Returning-learner mode | After a week away, offer four familiar items plus up to two difficult ones. |

### Progress, rewards, and compatibility

`state.learningLab` version 1 is integrated directly into the existing defaults and validator, rather than captured and re-added by a render override. A one-time untouched raw pre-update snapshot uses `hanzi-reading-room-v2-before-practice-v1`. Existing character keys, word records, courses, bookmarks, memory notes, reading positions, both legacy course resumes, companions and settings remain intact. Each course has its own additional saved chapter run; reopening starts at Home, with an appropriate resume action.

Choice, story, construction, browsing, previews, and saving drawings never mark a character mastered. Checked independent character writing uses delayed review stages. A rejected stroke, hint, lookup, model, same-run answer exposure, or missed-item repetition is helped practice. Personal compound-word practice never schedules its component characters as mastered. The traditional shape puzzles are filtered when converting a source, target, or part would invalidate the construction.

New independent activities award at most 120 learner XP and 20 stamps per day. A stable skill/item credit prevents repeat rewards across runs, decks, scripts, or companion switches. Deck credits use canonical word forms, not newly generated deck IDs. Companion XP still goes through the existing global daily credits and only the active companion receives it. Hints, repeated copies, browsing, cosmetic selection, and camp taps do not farm XP. Weekly claims and purchases are idempotent. Existing earned course badges/challenges remain course-owned and retain their original requirements.

Backups include the new state and all existing extensions; the import limit is now 8 MB to accommodate personal content. Images are converted to compact raster data with a total budget, drawing storage is bounded, and malformed extension rows sanitize without discarding the main learning state. Reset clears learning/rewards while retaining the established companion collection/preferences behavior plus personal deck and image content. Undo restores the new skill records alongside existing recognition/writing/reward changes.


Full-chapter practice is now the chapter page's primary action. A separate **Write to answer** action prompts with pinyin and meaning, hides the character, and unlocks Correct only after a live Hanzi Writer check. The checker validates expected stroke geometry, direction, and order; it is not general freehand OCR. Rejected strokes and model lookups count as help. Offline failures offer retry or an honest skip and cannot grant credit. Simplified/traditional targets follow the existing preference.

Drawing supports E for the next copy (keeping three recent previews), Z to undo a stroke, and Backspace to clear. One shared pointer handler supports coalesced stylus points, ignores secondary touches, and rejects events from old pads. In checked writing, Backspace restarts; 1/3/5-copy drills clear automatically between copies and word characters. Extra copies award no extra XP and count as helped repetition. Writing useful words does not manufacture recognition of every component character. New character writing and full-chapter recall use the delayed-review memory stages.

The new service is called directly from existing effective renderers, scoring gates, resume validation, and keyboard dispatch. It adds no new function override chain or storage key. Runtime-only proof blocks stale completions, forged saved success flags, rapid double answers, and callback reuse across cards/courses. An interrupted current checked answer must be written again. Other progress and both course session slots are retained.

Chinese 1 retains its 401 cards (400 distinct forms), 66 passages, legacy IDs, companions, games and shared collection of 600 common words. Chinese 2 covers the user-confirmed Lessons 11–15 from the supplied fourth-edition character workbook extract: 145 entries, including 144 forms not in Chinese 1. The extract ends at printed page 46. Lessons 16–20 are outside this build's scope.

The new course includes original visual cues, 131 distinct word examples mapped to all 145 entries, separate word and sentence audio, ten original readings with thirty quiz questions, connected usage notes, five lesson badges, four specialist trials and a Champion challenge. New reading text uses only Chinese 1 characters plus characters introduced through its Chinese 2 lesson. Learning a word does not grant recognition of its component characters.

## Course model and migration

The ordered `course-core` service loads before the main app. It provides a course registry and explicit selectors; it does not wrap or replace the app's effective functions. The existing functions call these services directly. The Chinese 2 content asset also loads before the original state validator, so new records cannot be dropped during startup.

- Keep `hanzi-reading-room-v2` and `chinese1-boost-v1` unchanged.
- Keep character records, bookmarks, notes, writing, preferences, companions and daily reward limits shared.
- Preserve all Chinese 1 lesson and reading IDs. Chinese 2 lessons use `c2-11` through `c2-15`; its reading IDs use the same prefix. Chapter quizzes are keyed by those IDs. Badge/trial results remain keyed by league (`chinese-1` or `chinese-2`).
- `state.courses` version 1 holds the selected course and each course's last lesson, feed, Scroll session and saved practice session. The legacy top-level fields remain the active course's projection for compatibility. Save synchronizes that projection; switch checkpoints the old session and restores the destination.
- Legacy imports are assigned to Chinese 1. A pre-courses raw snapshot is retained once at `hanzi-reading-room-v2-before-courses-v1`. It is a recovery copy, not a new active storage key.
- Recognition remains keyed by the original simplified character. For example, a familiar 片 is already recognized in Chinese 2; its Chinese 2 usage is 药片. Shared recognition alone cannot pass a course's quiz or reading requirements.
- Reading Desk and Common Words retain their bootstrap capture/restore protection and are still included in backup validation. Backups now include both course session slots. Reset clears both courses while retaining the established profile, preferences and companion collection behavior.
- Whole-word traditional conversion handles 关系→關係 and 联系→聯繫 independently.

Theme registration now precedes validation. Jade/Dark is the default for a fresh profile; saved Sage, Black, System, Light and other choices are respected. Home sections, companion artwork, five mobile navigation destinations, the frame-based glass-bar controller and the 900px companion collection width are retained. The course's primary next action precedes the shared common-word entry.

## Verification

Automated verification covers all chapter activities in both courses and scripts, feedback/completion views, original content structure and introduced-form coverage, migration/idempotence, actual backup handlers, separate course sessions, word/character separation, delayed writing recall, keyboard controls, duplicate/stale callbacks, microphone lifecycle mocks, active-only companion XP, daily caps, reimport farming, weekly claims, cosmetics, malformed data, and reset. The generated-view checker validates nesting, duplicate IDs, internal-ID leaks, and undefined text; every distinct inline handler is syntax compiled. The standalone export must match referenced script/style content and order exactly.

These are deterministic Node/DOM/media mocks and static HTML checks. They do not establish real browser layout, iPhone overflow, recognition geometry, stylus feel, microphone permissions, or installed speech voice quality. The supported browser QA route is unavailable in this environment. Handwriting checks use pinned Hanzi Writer geometry/order matching, not general OCR. Speech recognition supplies words, not phonetic/tone grades. All actual audio/microphone actions remain user initiated.

Run `node tests/study-flow.cjs`, `node tests/workbook-design.cjs`, `node tests/ui-practice.cjs`, `node tests/practice.cjs`, `node tests/practice-feedback.cjs`, `node tests/shape-content.cjs`, `node tests/handwriting.cjs`, `node tests/regression.cjs`, `node tests/import-and-pools.cjs`, `node tests/views.cjs`, then `python3 tests/check-html.py`. These use deterministic DOM/media mocks, not a real browser. They exercise migration, switching, resumes, real backup handlers, shared knowledge, course-local results, assisted answers, Scroll continuity, active-companion XP, replay safeguards, scripts, keyboard handlers, writing defaults and reset. The view check inspects generated HTML for nesting, duplicate IDs, broken text and leaked internal lesson IDs.

Real browser layout, mobile overflow, actual device speech voices, microphone permissions and fetched stroke-order data still require device testing. The current environment did not expose the supported browser QA route. No claim of real iPhone or browser testing is made.

Build the standalone file with `python3 scripts/build-preview.py /absolute/path/Erics_Chinese_1_and_2_Preview.html`. It embeds the exact tested CSS and JavaScript in the same order as `index.html`. Optional web fonts and existing stroke-order data services may still require a network connection. Downloaded HTML uses browser-local storage separate from the hosted GitHub Pages origin; use Export/Import Backup to try a copy of your progress.

For a future approved publication, fetch `main` again, reconcile any changes, and use an expected-head update. Do not force-push. Keep the existing GitHub Pages origin unchanged.
