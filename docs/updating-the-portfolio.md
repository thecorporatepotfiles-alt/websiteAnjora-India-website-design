# Updating the portfolio

This guide is for the ANJORA INDIA team. It explains how to add, change, hide
and delete projects on the website's Portfolio page, without any code. It
works on a computer and on a phone.

Only the portfolio can be changed here. For anything else on the website
(services, contact details, text on other pages), ask your developer.

The admin's own buttons follow your browser's language: on a phone set to
Hindi they appear in Hindi. This guide uses the English names. To change
the language on a computer: your account picture (top right) →
**Settings** → **Language** → **User Interface Language**. On a phone:
**Menu** (≡, bottom right) → **Settings** → **Language**.

> **Everything you save can be seen on GitHub.** The admin stores the
> portfolio in the website's code on GitHub, and that code is public. Anyone
> who looks there can read every project, **including hidden ones and their
> pictures**, and deleted projects stay in its history. So only save work
> the client has already approved for public display. (If you need projects
> that are truly private until they go live, ask your developer to make the
> GitHub repository private.)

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
   opens in a **new tab**, on a "New fine-grained personal access token"
   page. The permission it needs is already filled in.
3. **Token name**: replace "Sveltia CMS" with a name for this phone or
   computer, for example `ANJORA admin, my phone` (up to 40 characters). Use
   a different name on each device, so you know which token to delete if a
   phone is lost.
4. **Expiration**: choose **90 days** (or **Custom** and a date up to a year
   ahead). Never choose **No expiration**. GitHub emails you before a token
   runs out; then the admin asks you to sign in again with a new one.
5. **Repository access**: choose **Only select repositories**, then pick
   **websiteAnjora-India-website-design**.
6. **Permissions**: check that **Contents** says **Read and write**. Do not
   add anything else.
7. Tap **Generate token**, then confirm.
8. Copy the token. It starts with `github_pat_`. GitHub shows it only once.
9. Switch back to the admin's tab, paste the token into the box and tap
   **Sign In**.

You stay signed in on that browser. On another phone or computer, sign in
there once too, with a new token made the same way.

**Keep the token secret.** Anyone who has it can change the website.
Never send it by WhatsApp, email or chat, and never paste it anywhere except
the admin. If a token may have leaked, or a phone is lost, delete that token
on GitHub: your profile picture → **Settings** → **Developer settings** →
**Personal access tokens** → **Fine-grained tokens** → the token →
**Delete**. Then make a new one.

### If you are not the owner

A team member whose own GitHub account has been added to the website as a
collaborator needs a different kind of token ("classic"), because the
website belongs to someone else's account:

1. Open https://github.com/settings/tokens/new while signed in to your own
   GitHub account.
2. Type a note (for example `ANJORA admin, my laptop`) and choose **90
   days** as the expiration (never **No expiration**).
3. Tick the **repo** box and tap **Generate token**.
4. Copy the token (it starts with `ghp_`) and paste it into the admin.

Be careful with this kind of token: it can change **every** repository your
GitHub account can change, not only this website. Use it only for this
admin, keep it secret, and delete it (GitHub → **Settings** → **Developer
settings** → **Personal access tokens** → **Tokens (classic)**) when you no
longer need it.

Ask your developer if you need to be added as a collaborator first.

---

## 3. Add a project

Only add real work that the client has approved for public display (see the
note at the top). Never make up clients, results, numbers or quotes.

1. Open **Projects** and tap **New** (on a phone: the round blue pencil
   button at the bottom).
2. Fill in the form. Fields with a red star must be filled in. The two
   switches, **Show on home page** and **Hide from website**, can stay off.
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
     then tap **Browse**. A **Select Image** window opens. For a new project
     it says "No files found", which is normal. Tap **Upload**, choose the
     picture, then tap **Insert**. (On a computer you can also drag a
     picture onto the box.) Then fill in **Describe the cover image** (see
     "Image descriptions" below). Without a cover, the website shows a
     simple ANJORA-coloured panel.
   - **More images** (optional): tap **Add image**, then **Browse** →
     **Upload** → choose the picture → **Insert**, and describe it. Repeat
     for each picture, up to 12. They appear on the project page in this
     order: to change it, use the ↑ and ↓ arrows on the picture's grey bar.
   - **Case study** (optional): the story of the project in short
     paragraphs, for example the challenge, the idea, what you made and the
     result. Press **Enter** to start a new paragraph (a line break made
     with Shift+Enter is joined into one line on the website). Use
     **Heading 2** (the ¶ menu) for section titles. If you copy text from
     Word or Google Docs, paste it as plain text (Ctrl+Shift+V, on a Mac
     Cmd+Shift+V) and add the headings again in the admin.
   - **Show on home page**: see section 5.
   - **Position**: see section 5. Leave it at 100 if you are not sure.
   - **Hide from website**: leave it off to publish. Turn it on to take a
     project off the website without deleting it (see section 6).
3. Tap **Save** (top right).

If something is missing or too long, the field turns red with a short
message, and the project is not saved until you fix it.

The website updates by itself **a few minutes** after you save (see
section 7).

### The project's web address

The web address of the project is made from the title the first time you
save, for example `anjoraindia.com/portfolio/festive-campaign-for-brand-name/`.
It stays the same afterwards, even if you change the title, so links that
people have shared keep working.

A title written only in Hindi (Devanagari) letters would get a random
address such as `/portfolio/e15a0ba515d5/`. For such a title, or to choose
a shorter address, set it yourself **before the first save**:

- On a computer: tap the **Slug** icon (a label shape) on the right edge of
  the screen. On a phone: tap **⋮** (top right) → **Slug**.
- Tap the pencil, type the address in lowercase English letters, numbers
  and hyphens (for example `diwali-campaign-2025`), then tap **✓** (or
  press Enter).
- Then tap **Save**. After the first save the address can no longer be
  changed.

### Images

- Use JPG, PNG or WebP. Photos from a phone work too.
- **Cover**: landscape, at least 2000 pixels wide. Keep the main subject in
  the middle: project cards show the cover trimmed to a 4:3 shape, and link
  previews on WhatsApp or LinkedIn trim the top and bottom.
- **More images**: landscape, portrait and square all work. Landscape
  pictures are shown full width, others two side by side.
- You do not need to resize anything. The admin shrinks big pictures and
  converts them to the WebP format before uploading, and the website makes
  fast versions for every screen size.
- One picture can be up to 5 MB after that conversion. If a picture is
  refused, export it smaller (for example 2000 pixels wide) and try again.
- Use real work only: no stock photos.
- Add pictures only from inside a project. You can ignore the **Assets**
  tab (the picture icon): files uploaded there are not shown on the
  website. It also lists a file called `_TEMPLATE.md`, a note for your
  developer: leave it alone.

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

To replace a picture, tap **Replace** next to it. To remove one of the
**More images**, tap the **✕** at the right end of that picture's grey bar.
To remove the cover, untick **Add Cover image**.

To start a new project from an existing one: open it, tap the **⋮** menu at
the top right and choose **Duplicate** (on a computer: **Duplicate
Entry**). Change the title and the details, then save. The pictures are
copied too.

### If you leave before saving

Nothing reaches the website until you tap **Save**. The ← arrow at the top
left and closing the tab both leave the project **without asking**. What
you typed is kept on that phone or computer only: the admin shows "Draft
backup saved.", and the next time you open the same project (or tap **New**
again) it asks **Restore Draft**. Tap **Restore** to carry on where you
stopped, then **Save**. **Discard** throws those changes away.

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

Hidden is not private: a hidden project and its pictures can still be seen
on GitHub (see the note at the top).

**Delete**:

1. Open the project.
2. Tap the **⋮** menu at the top right, then **Delete** (on a computer:
   **Delete Entry**), and confirm with **Delete**.

This deletes the project **and its pictures** from the admin and the
website. It cannot be undone in the admin. It stays in GitHub's history,
where your developer can still recover it, and where anyone who looks can
still find it. If you are not sure, hide it instead.

---

## 7. When will I see my change?

Every save goes to GitHub, and the website rebuilds itself. This usually
takes **3 to 5 minutes**. Then reload the page on the website.

Each project in the list has a small arrow icon on the right that opens its
page on the website. For a **new** project it opens the home page until
the rebuild has finished: that is normal, wait a few minutes and try again.

**Live Site** opens the website itself. On a computer it is in the account
menu (your picture, top right). On a phone, tap **Menu** (≡, bottom right).

If a change does not appear after 10 minutes:

1. Reload the page (on a phone, pull down to refresh).
2. Open the Render dashboard (https://dashboard.render.com) →
   **anjora-india** → **Events**, and check whether the latest deploy failed.
   If a deploy fails, the previous version of the website stays online.
3. Send a screenshot to your developer.

---

## 8. Sign out

On a computer, tap your account picture at the top right, then **Sign
Out**. On a phone, tap **Menu** (≡) at the bottom right, then **Sign Out**.
Do this on any phone or computer that other people use.

---

## Problems and fixes

| What you see | What to do |
|---|---|
| "The provided token is invalid. Please check and try again." | The token was copied incompletely, has expired or was deleted. Make a new one (section 2). |
| "You don’t have access to…" or "You don’t have write access to…" the repository | The token does not include the website, or Contents is not "Read and write". Make a new one: **Only select repositories** → **websiteAnjora-India-website-design**, **Contents: Read and write**. |
| **Save** is grey | Nothing has changed yet. |
| "One field has an error. Please correct it to save the entry." (or "… fields have errors …") | Scroll to the field marked in red, fix it, and tap **Save** again. |
| A picture is refused | Use JPG, PNG or WebP under 5 MB (section 3, Images). |
| "Draft backup saved." or **Restore Draft** | Your unsaved typing was kept. Tap **Restore** to continue, then **Save** (section 4). |
| A new project's arrow icon opens the home page | The website has not finished rebuilding. Wait a few minutes (section 7). |
| The website did not change | Wait 5 minutes, then follow section 7. |
