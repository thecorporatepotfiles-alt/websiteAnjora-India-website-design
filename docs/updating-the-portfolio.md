# Updating the portfolio

This guide is for the ANJORA INDIA team. It explains how to add, change, hide
and delete projects on the website's Portfolio page, without any code. It
works on a computer and on a phone.

Only the portfolio can be changed here. For anything else on the website
(services, contact details, text on other pages), ask your developer.

The admin's own buttons follow your browser's language: on a phone set to
Hindi they appear in Hindi. This guide uses the English names. To change
the language: account icon (top right) → **Settings** → **Language** →
**User Interface Language**.

---

## 1. Open the admin

Go to **https://anjoraindia.com/admin/**

Until the website is live on anjoraindia.com, use the Render preview link
with `/admin/` at the end, for example
`https://anjora-india-xxxx.onrender.com/admin/`.

The free Render plan sleeps when nobody visits. If the page takes about a
minute to open, that is normal.

Tip: bookmark the page, or add it to your phone's home screen.

---

## 2. Sign in (once on each phone or computer)

The admin saves your changes into the website's code on GitHub. To allow
that, you sign in with a **GitHub access token**. A token is a long password
that only works for this website.

You need to be signed in to GitHub as the account that owns the website,
**thecorporatepotfiles-alt**. (Someone else? See "If you are not the owner"
below.)

1. Open the admin and tap **Sign In Using Access Token**.
2. In the box that opens, tap the link **GitHub user settings page**. GitHub
   opens a "New fine-grained personal access token" page. The name and the
   permission it needs are already filled in.
3. **Token name**: keep it, or type something like `ANJORA admin, my phone`.
4. **Expiration**: pick the longest option offered (for example 1 year).
   When it runs out, the admin asks you to sign in again with a new token.
5. **Repository access**: choose **Only select repositories**, then pick
   **websiteAnjora-India-website-design**.
6. **Permissions**: check that **Contents** says **Read and write**. Do not
   add anything else.
7. Tap **Generate token**, then confirm.
8. Copy the token. It starts with `github_pat_`. GitHub shows it only once.
9. Go back to the admin, paste the token into the box and tap **Sign In**.

You stay signed in on that browser. On another phone or computer, sign in
there once too, with a new token made the same way.

**Keep the token secret.** Anyone who has it can change the website.
Never send it by WhatsApp, email or chat, and never paste it anywhere except
the admin. If a token may have leaked, delete it on GitHub: your profile
picture → **Settings** → **Developer settings** → **Personal access tokens**
→ **Fine-grained tokens** → the token → **Delete**. Then make a new one.

### If you are not the owner

A team member whose own GitHub account has been added to the website as a
collaborator needs a different kind of token, because the website belongs to
someone else's account:

1. Open https://github.com/settings/tokens/new while signed in to your own
   GitHub account.
2. Type a note (for example `ANJORA admin`), pick an expiration, tick the
   **repo** box and tap **Generate token**.
3. Copy the token (it starts with `ghp_`) and paste it into the admin.

Ask your developer if you need to be added as a collaborator first.

---

## 3. Add a project

Only add real work that the client has agreed you can show. Never make up
clients, results, numbers or quotes.

1. Open **Projects** and tap **New** (on a phone: the round blue pencil
   button at the bottom).
2. Fill in the form. Fields with a red star are required.
   - **Project title**: the heading of the project page, up to 70
     characters. Example: "Festive campaign for Brand Name".
   - **Client**: the client's name, written the way they write it.
   - **Year**: when the work was done or launched, for example 2026.
   - **Kind of work**: Campaign, Brand identity, Event branding, Social &
     content, Design or Video.
   - **Services used**: tick at least one. Each one links to that service
     page.
   - **Short summary**: one or two sentences, 50 to 200 characters. It is
     shown on project cards and in Google results.
   - **Cover image** (optional but recommended): tick **Add Cover image**,
     then drop a picture on the box or tap **Browse**. Then fill in
     **Describe the cover image** (see "Image descriptions" below). Without a
     cover, the website shows a simple ANJORA-coloured panel.
   - **More images** (optional): tap **Add image** for each extra picture,
     up to 12, and describe each one. They appear on the project page in
     this order: use the up and down arrows on a picture to move it.
   - **Case study** (optional): the story of the project in short
     paragraphs, for example the challenge, the idea, what you made and the
     result. Use **Heading 2** (the ¶ menu) for section titles.
   - **Show on home page**: see section 5.
   - **Position**: see section 5. Leave it at 100 if you are not sure.
   - **Hide from website**: leave it off to publish. Turn it on to save the
     project without showing it yet, for example while you wait for the
     client's approval.
3. Tap **Save** (top right).

If something is missing or too long, the field turns red with a short
message, and the project is not saved until you fix it.

The website updates by itself **a few minutes** after you save (see
section 7).

The web address of the project is made from the title the first time you
save, for example `anjoraindia.com/portfolio/festive-campaign-for-brand-name/`.
It stays the same afterwards, even if you change the title, so links that
people have shared keep working.

### Images

- Use JPG, PNG or WebP. Photos from a phone work too.
- **Cover**: landscape, about 1600 × 1000 pixels or bigger.
- **More images**: landscape, portrait and square all work. Landscape
  pictures are shown full width, others two side by side.
- You do not need to resize anything. The admin shrinks big pictures and
  converts them to the WebP format before uploading, and the website makes
  fast versions for every screen size.
- One picture can be up to 5 MB after that conversion. If a picture is
  refused, export it smaller (for example 2000 pixels wide) and try again.
- Use real work only: no stock photos.

### Image descriptions

Each picture needs a short description: what the picture shows, in a few
words. It is read aloud to blind visitors and helps Google understand the
picture.

- Good: "Diwali billboard for Brand Name on a busy road"
- Not useful: "image1", "photo", "our work"

---

## 4. Change a project

1. Open **Projects** and tap the project.
2. Change what you need.
3. Tap **Save**.

To replace a picture, tap **Replace** under it. To remove one of the
**More images**, tap the bin icon (**Remove**) on that picture. To remove the
cover, untick **Add Cover image**.

To start a new project from an existing one: open it, tap the **⋮** menu at
the top right and choose **Duplicate**. Change the title and the details,
then save. The pictures are copied too.

---

## 5. Choose what shows first

- **Position**: lower numbers come first on the Portfolio page. For example
  give your best project 1, the next one 2, and so on. Projects with the same
  number are shown newest year first.
- **Show on home page**: the home page shows up to **3** projects with this
  turned on, the ones with the lowest Position. If no project has it turned
  on, the home page keeps its "coming soon" message, so turn it on for one to
  three of your best projects.

---

## 6. Hide or delete a project

**Hide** (you can bring it back any time):

1. Open the project and turn on **Hide from website**.
2. Tap **Save**.

The project disappears from the website but stays in the admin, marked
"Hidden" in the list. To show it again, turn **Hide from website** off and
save. The **Filter** menu above the list can show only hidden projects, or
only the ones on the website.

**Delete** (permanent):

1. Open the project.
2. Tap the **⋮** menu at the top right, then **Delete**, and confirm.

This deletes the project **and its pictures**. It cannot be undone in the
admin. (Your developer can still recover it from GitHub's history if
needed.) If you are not sure, hide it instead.

---

## 7. When will I see my change?

Every save goes to GitHub, and the website rebuilds itself. This usually
takes **3 to 5 minutes**. Then reload the page on the website.

Each project in the list has a small arrow icon on the right that opens its
page on the website. **Live Site** in the account menu (top right) opens the
website itself.

If a change does not appear after 10 minutes:

1. Reload the page (on a phone, pull down to refresh).
2. Open the Render dashboard (https://dashboard.render.com) →
   **anjora-india** → **Events**, and check whether the latest deploy failed.
   If a deploy fails, the previous version of the website stays online.
3. Send a screenshot to your developer.

---

## 8. Sign out

Tap the account icon at the top right, then **Sign Out**. Do this on any
phone or computer that other people use.

---

## Problems and fixes

| What you see | What to do |
|---|---|
| Sign-in fails, or "Bad credentials" | The token was copied incompletely, has expired or was deleted. Make a new one (section 2). |
| Signed in, but saving fails or projects do not load | The token does not include the website, or lacks **Contents: Read and write**. Make a new one and choose **Only select repositories** → **websiteAnjora-India-website-design**. |
| **Save** is grey | Nothing has changed yet, or a field is red. Fix the red fields. |
| A picture is refused | Use JPG, PNG or WebP under 5 MB (section 3, Images). |
| "Draft backup saved" | Normal. The admin keeps unsaved typing in case the page closes. Tap **Save** to publish. |
| The website did not change | Wait 5 minutes, then follow section 7. |
