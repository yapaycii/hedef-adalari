# Set up Goal Islands in your own cloud

A copy of the app runs in **your own Cloudflare account**, so you can open it on your phone even when the computer is off. Nobody else's server is used and nobody else sees your data. Cloudflare's free plan is enough for one person, and it does not ask for a card.

It takes about 10 minutes. You do not have to do it: when your phone is on the same Wi-Fi at home, **Settings > Phone** is enough.

## Let Claude do it

Open Claude Code in this folder (`app/cloud`) and write:

> Read SETUP.md and set the app up in my Cloudflare account. Tell me when I need to sign in or paste a key.

## Do it yourself

1. [Create a free Cloudflare account](https://dash.cloudflare.com/sign-up) and confirm your email.
2. Open a command window in this folder. On Windows, type `cmd` in the folder's address bar and press Enter. On a Mac, type `cd ` in Terminal, drag the folder into the window and press Enter.
3. Connect your account. The browser opens; allow it:
   ```
   npx wrangler login
   ```
   If it asks "Ok to proceed?", type `y`.
4. Upload the app:
   ```
   npx wrangler deploy
   ```
   The first time, it asks you to choose a `workers.dev` name; type any name you like. The database is created by itself. At the end it prints an address like `https://goal-islands.<your-name>.workers.dev`; copy it.
5. Make a key. This key is your cloud password: keep it in your password manager and do not share it:
   ```
   node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
   ```
6. Give the key to the cloud. Paste it when asked and press Enter. It is not shown while you type:
   ```
   npx wrangler secret put ACCESS_KEY
   ```
7. In the app on your computer, enter the address and the key under **Settings > Phone > Cloud** and press **Connect to cloud**.
8. On your phone, open the address and enter the key. Choose **Add to Home Screen** in the browser menu.

## Good to know

- **What goes to the cloud:** goals, tasks, notes, journal entries, the shopping list, news and the daily mail report.
- **What does not:** your Gmail password, photos, your Claude account.
- **What does not work in the cloud:** planning and chatting with Claude, reading and sending mail, photos, reminders. These stay on the computer.
- While the computer is on, the two sides sync once a minute. Changes made in both places are merged. If the same field changed in both, the phone's version stays; the computer's earlier version is in `data/backup/before-sync.json`.

## Update

After you update the app on your computer, run `npx wrangler deploy` in this folder once more. The key and your data stay.

## If something goes wrong

- **"Setup is not finished: the ACCESS_KEY secret is missing":** step 6 was not done. Run the command and refresh the page.
- **The cloud is ready but empty:** step 7 was not done. The first data comes from the computer.
- **The computer says the cloud key was not accepted:** the keys are different. Do steps 5 and 6 again, disconnect on the computer and connect with the new key.
- **You lost your phone:** do steps 5 and 6 with a new key. Every device that used the old key is signed out.

## Remove it

On the computer, press **Disconnect from cloud**. If you do not want the copy in the cloud either, delete the `goal-islands` Worker and D1 database yourself in the [Cloudflare dashboard](https://dash.cloudflare.com). The data on your computer stays.
