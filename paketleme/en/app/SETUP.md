# Goal Islands setup (instructions for Claude)

To the Claude reading this file: the user wants to install Goal Islands on their computer. Follow these instructions from start to finish. Speak English (or the language they write in), keep it short and plain; do not use technical terms, and if you have to, explain them in one sentence.

This file is in the `app/` folder. All paths below are relative to the **root folder** (the one that contains `app/`, `Mac/` and the "Install with Claude" files). Run commands in the root folder.

## What Goal Islands is
A personal goals app. The user's goals for the year appear as islands that grow as they make progress. Every day it suggests tasks for the time they have; it also has a weekly routine, a calendar, a journal and news on topics they choose. The planning is done by the user's own Claude Code.

The app runs only on this computer (address: `http://127.0.0.1:4180`). The data is in the `data/` folder in the root folder. For planning, goals, task notes and journal entries are sent to the user's Claude account. If the user wants, they can also install a copy in their own Cloudflare account; then the data is synced there too (`app/cloud/SETUP.md`). News comes from Bing's public news feed. If the user wants, they can open the app on a phone on the same Wi-Fi with an address that contains a key; the app is not opened to the internet.

It also works without Claude Code: then it makes the daily plan by itself and the chats with Claude stay off.

## What is in the root folder
- `Install with Claude.exe`: offers to install Node.js and Claude Code, then opens Claude in this folder with the request "Install Goal Islands". This file most likely started you.
- `Install without Claude.exe`: setup without Claude. Offers to install Node.js, asks one question, opens the app.
- `Goal Islands.exe`: opens the app in its own window. The first time, it adds its own desktop and Start menu shortcuts.
- `README.txt`: a short guide for the user.
- `Mac/`: the same three files as `.command` versions for macOS.
- `app/`: the app itself and the helper scripts. If an exe does not open, the fallbacks are here: `Install with Claude.cmd`, `Install without Claude.cmd`, `Start.cmd`.

## Rules
- **Explain the plan first and get a yes.** Say what you will do in 4-5 points; do not install anything before the user agrees.
- **Ask before you install anything.** If Node.js or Claude Code is missing, say what you will install and from where, and wait for a yes.
- **Never ask for or type a password.** If an admin password or a sign-in is needed, the user does that step; you tell them where to click.
- **Outside this folder, do only this, and only if the user wants it:** the entry that starts the app with the computer (and on macOS a desktop alias).
- **Do not change the code in this folder.** You write only to the `data/` folder.
- **If a step fails,** say what happened in one plain sentence, do not guess; see "If something goes wrong" below.

## 1. Check the computer
If "Install with Claude" opened you, Node.js and Claude Code are already installed and signed in; just confirm each with one command and go to step 2.

1. Find out the operating system: Windows or macOS? If it is something else, tell the user this version was tested only on Windows and macOS.
2. **Node.js:** run `node --version`. It should be 20 or later.
   - Missing on Windows: suggest `winget install OpenJS.NodeJS.LTS`. If winget is not there, send the user to https://nodejs.org (LTS; they install it themselves). Check again in a new terminal afterwards.
   - Missing on macOS: if `brew --version` works, suggest `brew install node`; otherwise send the user to https://nodejs.org (LTS, macOS Installer). It may ask for the admin password; the user types it.
3. **The Claude Code command:** the app uses the `claude` command on the computer for planning. It should be in one of these places:
   - Windows: `%USERPROFILE%\.local\bin\claude.exe`
   - macOS: `~/.local/bin/claude`, `~/.claude/local/claude`, `/opt/homebrew/bin/claude` or `/usr/local/bin/claude`
   If it is in none of them, look on the PATH with `claude --version`.
   - If it is not there at all, tell the user: "The Claude Code inside the Claude app is not enough for this app; it also needs the command line version of Claude Code." The easiest way is to double-click `Install with Claude` in the root folder; it installs it. Or, with a yes from the user, run the official installer yourself: `irm https://claude.ai/install.ps1 | iex` in Windows PowerShell, `curl -fsSL https://claude.ai/install.sh | bash` on macOS.
   - After that, ask the user to open a terminal, type `claude` and sign in to their Claude account once. You cannot do this. When they are done, they can leave with `/exit`.
   - If the user does not want Claude Code, do not push: the app also works without AI. Say so in one sentence and go on.
   - If `claude` is somewhere else, write its full path to `data/settings.json` as `{"claude": "<full path>"}` (if the file exists, keep the other fields).
4. Claude Code counts against the user's Claude plan. Say so in one sentence: the app asks Claude at most 40 times a day, and this limit can be changed in Settings.

## 2. Choose the goals together
Ask the user what they want to reach this year. 3-6 goals is ideal. There are two kinds:
- **Goal:** something with a date and milestones (learning a language, an exam, a marathon).
- **Habit:** something without an end that repeats on certain days (reading 20 pages every day, walking three days a week). It appears on the Today page by itself on the chosen days; its island grows over the first 66 days and the streak is counted.

For each **goal**, settle the following; if the user does not know, suggest something and let them confirm. The field names in the file are Turkish and must stay exactly as written here; the values are in the user's language.
- **ad** (name): at most 24 characters ("Spanish", "Marathon", "Books").
- **aciklama** (description): at most 60 characters ("From A1 to B1", "Finish 42 km").
- **tarih** (target date): YYYY-MM-DD. If they do not know, one year from now.
- **ada** (how the island looks), one of these:
  `almanca` (a house with a German flag: German or another language, moving abroad; the flag is Germany's, tell the user), `tez` (a school with a clock tower: school, writing, research), `dovme` (a small shop with a heart: art, drawing, crafts, starting a business), `portfolyo` (a building of colorful blocks: design, work, career), `ehliyet` (a road, a car and a traffic light: driving license, travel), `kitap` (a tower of books: reading; it draws as many books as were read), `diger` (a garden with trees: everything else, such as sport, health, money).
- **esikler** (milestones): split the goal into 2-5 stages. Each has a name (`ad`) and a number of steps (`adim`). One step = one finished task for that goal. Work it out like this: the weeks for that stage × the days per week they will work. Give each stage 2-4 example tasks (`gorevler`: `ad` and minutes in `dakika`), written as an instruction: "Review 20 words", 15.
- **elle** (by hand): `true` only for goals that are counted, such as books. Then progress goes up with the number the user enters, not with tasks.

For each **habit**: `ad`, `aciklama`, `ada`, `"tur": "aliskanlik"` and `gorev` (what to do each time, how many minutes and on which days, `gunler`: 1 Monday … 7 Sunday).

If the user wants, also ask for 1-5 news topics to follow (a topic, a person or a site: "photography", "bbc.com").

Keep the conversation short: sum the goals up in a list and write the file once the user confirms.

## 3. Write the start file
The app opens in English. If the user wants Turkish, write `"dil": "tr"` to `data/settings.json` (if the file exists, keep the other fields); it can also be changed in Settings.

Write `data/start.json` as UTF-8 (create the folder if it is not there). The format is the same as in `app/example-start.json`:

```json
{
  "hedefler": [
    {
      "ad": "Spanish",
      "aciklama": "From A1 to B1",
      "tarih": "2027-12-31",
      "ada": "almanca",
      "esikler": [
        { "ad": "Finish A1", "adim": 24, "gorevler": [ { "ad": "Review 20 words", "dakika": 15 }, { "ad": "Study one topic from the book", "dakika": 30 } ] }
      ]
    },
    {
      "ad": "Reading",
      "aciklama": "A little every day",
      "ada": "kitap",
      "tur": "aliskanlik",
      "gorev": { "ad": "Read 20 pages", "dakika": 20, "gunler": [1, 2, 3, 4, 5, 6, 7] }
    }
  ],
  "konular": ["photography"]
}
```

The app reads this file only **the first time it opens**. If `data/data.json` already exists, the app has been opened before and the start file is not read. In that case do not delete or change `data.json`; tell the user they can add their goals on the "Goals" screen in the app.

## 4. Prepare macOS (macOS only)
Run this in the root folder:
```bash
chmod +x Mac/*.command app/*.sh
xattr -dr com.apple.quarantine . 2>/dev/null || true
```
macOS may say that files downloaded from the internet cannot be opened; the second line prevents that.

## 5. Start and check
- Windows: `Start-Process -FilePath ".\Goal Islands.exe"` (PowerShell). If the exe does not open: `cmd /c app\Start.cmd`.
- macOS: `open "Mac/Goal Islands.command"`.

Then check that `http://127.0.0.1:4180/api/ben` returns `{"uygulama":"hedef-adalari"}` (`curl.exe -s` on Windows, `curl -s` on macOS; `hedef-adalari` is the app's internal id). The app window should open. Ask the user whether their goals appear as islands.

On Windows the app opens in its own window (with the WebView2 component of Windows; if that is missing, in the default browser). On macOS it opens in a separate window without an address bar if Chrome or Edge is there, otherwise in the default browser.

## 6. Optional: start with the computer
Ask the user: "Should the app start in the background when the computer starts?"
- If yes, on Windows run `powershell -NoProfile -ExecutionPolicy Bypass -File app\start-with-computer.ps1`, on macOS `bash app/start-with-computer.sh`. To take it off, add `-Remove` to the same command on Windows, `--remove` on macOS.

On Windows, do nothing for the shortcuts; the app adds them the first time it opens. On macOS, ask: "Shall I put a shortcut on the desktop?"
- If yes, make an alias on the desktop: `osascript -e 'tell application "Finder" to make alias file to POSIX file "<full path>/Mac/Goal Islands.command" at desktop'`. If Finder asks for permission, tell the user to allow it.

## 7. Short tour for the user
At most 8 short points:
- **Today:** the main page is your islands; the short list for the day is on the Today card. Plan your day by choosing how much time you have; the tasks go straight to your islands (Claude picks them if it is there). Click the circle to finish a task, click the task to open its island.
- **Goals:** the milestones and weekly routine of each goal. With Claude you can ask "Set up a weekly routine for me". A new goal can also be a **Habit**.
- **Island panel:** click an island. Tasks (add, change, finish, time them), Notes, Program and Claude (if Claude is there; what Claude remembers is here too).
- **Notes:** the notes of all goals in one place; you can search and filter them and write notes without a goal. They are also written as files to the `Notes` folder. The journal is the second tab here.
- **Study program:** in the Program tab of an island. Write what you want to learn ("German A1 in three months, 30 minutes a day") or paste a program you have, and choose your days; the app splits it into days. Do not write a program to the start file yourself.
- **Summary:** tasks and minutes of this week and last week, the streak, an activity map and a card to share.
- **Settings:** the gear at the top right: language, reminders, times, phone, backup and version. When there is a new version, a green button appears next to it.
- **Phone:** turn it on in Settings; it opens on a phone on the same Wi-Fi with an address that contains a key. If Windows Firewall asks, allow "Private networks".
- **Cloud:** for opening it on the phone while the computer is off, the user installs a copy in their own Cloudflare account. If they want it, read `app/cloud/SETUP.md` and follow the steps. The user signs in to Cloudflare and pastes the key themselves; do not have the key written in the chat.
- **Backup:** Settings downloads and restores everything as one file. Before restoring, the current data is copied to `data/backup/`.

The state of the goals is also kept as a readable file for each goal in the `Notes/` folder. Daily backups are in `data/backup/`.

## If something goes wrong
- **"Claude Code was not found":** go back to point 3 of step 1; if needed, write the full path to `data/settings.json`.
- **"Claude could not answer":** has the user run `claude` in a terminal and signed in, and is there usage left on their plan? If `claude -p "hello"` works in a terminal, the app works too.
- **Windows does not open the exe and says it protected your PC:** SmartScreen warns because the files are not signed. The user can choose *More info* > *Run anyway*, or use the `.cmd` file with the same name in `app/`.
- **Another program uses port 4180:** start the app with `"Goal Islands.exe" --port=4181` (on macOS `node server.js --ac --port=4181` in the `app` folder) and tell the user the address. To keep it, add ` --port=4181` to the target of the desktop shortcut.
- **The window did not open but the server is running:** open `http://127.0.0.1:4180` in the browser.
- **It does not open on the phone:** is the phone on the same Wi-Fi, is the computer asleep, was the firewall allowed? If the address in Settings has changed, use the new one.
- **macOS says the file cannot be opened:** do step 4; if that does not help, tell the user to right-click the file and choose "Open".

## Update
On Windows the user goes to Settings > App > Check for updates and installs it (the green button next to the gear goes to the same place); the data is not touched. On a Mac they download the new zip from https://handmadeapps.pages.dev/ and replace only the `app` folder; the `data` folder stays. Files that are overwritten are backed up to `data/update-backup-<date>/`.

## Uninstall
Quit the app in Settings, remove the startup entry (step 6), then the user can delete the desktop shortcut and this folder. Deleting the folder also deletes the data; if they want, they can make a backup in Settings first. Do not delete anything yourself.
