# Setup

Do this once, on a computer. In every address below, replace `USERNAME` with your GitHub username.

## 1. Put the code on GitHub

1. Sign in at https://github.com, or create a free account.
2. Go to https://github.com/new. Name the repository `readiness`, choose **Public**, and create it.
3. On the new page, choose **uploading an existing file**.
4. Unzip the download. Open the `readiness` folder, select everything **inside** it and drag it onto the page.
5. Choose **Commit changes**.

`index.html` should be at the top level of the repository, not inside another folder.

## 2. Turn on the website

1. In the repository, open **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`, then **Save**.
4. Wait a few minutes, then open `https://USERNAME.github.io/readiness/`.

The app works now, without Drive sync.

## 3. Create a Google client ID

1. Go to https://console.cloud.google.com/auth/overview/personal and sign in with the Google account whose Drive you want to use. Only that account will be able to sign in to your copy.
2. Choose **Web application**.
3. If it asks for **Authorized JavaScript origins**, add `https://USERNAME.github.io`. Leave off `/readiness` and any final slash. Redirect URIs aren't used, so leave them blank if it lets you.
4. Accept the terms and choose **Continue**.
5. Copy the **Client ID**, which ends in `.apps.googleusercontent.com`. You don't need the client secret. Never put it in the repository.
6. If step 3 didn't ask for origins, open https://console.cloud.google.com/auth/clients, choose the client, add the origin there and save.
7. Open https://console.cloud.google.com/apis/library/drive.googleapis.com. Check the same project is selected at the top, and choose **Enable** if it isn't already on.

If the personal page isn't offered to you, set up **Google Auth Platform** with audience **External**, create a **Web application** client with the same origin, and publish the app to **In production**. If it stays in **Testing**, access expires every 7 days.

## 4. Add the client ID

1. In your repository, open `js/config.js` and choose the pencil icon.
2. Paste the client ID between the quotes, so it reads `const GOOGLE_CLIENT_ID = '1234-abc.apps.googleusercontent.com';`
3. Choose **Commit changes** and wait a few minutes.

The client ID is meant to be public. It only works from your web address.

## 5. Start using it

1. Open `https://USERNAME.github.io/readiness/` on your phone. In Chrome, use the menu to add it to your home screen.
2. On the **Log** page, choose **Connect Google Drive** and allow access.
3. If you used the earlier single-file version, choose **Restore** and pick your backup file.
4. Load your Gadgetbridge export and fill in **Your details**.
5. On any other device, open the same address and choose **Get my data from Google Drive**.

## If something goes wrong

| You see | Try |
|---|---|
| `origin_mismatch` | Check the origin in step 3 matches exactly. Changes can take from 5 minutes to a few hours. |
| `client_user_mismatch` | Sign in with the Google account that created the client ID. |
| "The Drive API isn't turned on" | Do step 3.7. |
| "Your browser blocked the Google window" | Allow pop-ups for your site. |
| "Not set up on this copy of the app" | Check step 4, wait a few minutes, then reload. |
| 404 page | Check `index.html` is at the top level and Pages is on. |

## Keep private

Everything in the repository is public. Never upload a Gadgetbridge export, a log backup or a client secret to it.
