---
# REFERENCE ONLY: files starting with "_" are ignored by the website.
#
# The easy way to add a project is the admin: https://anjoraindia.com/admin/
# (see docs/updating-the-portfolio.md). It writes exactly this format.
#
# By hand: create a folder named after the project, in lowercase letters,
# digits and hyphens, e.g. src/content/portfolio/festive-campaign-brand-name/
# (the folder name is the URL /portfolio/festive-campaign-brand-name/),
# copy this file into it as index.md, put the images next to it and fill in
# the fields. Rules (checked at build time, and in the admin):
#   title 1-70 characters · client 1-80 · summary up to 200 · year 2000-2099
#   category: campaign | identity | event | social | design | video
#   services: service file names from src/content/services
#   cover and each gallery image: an image file in the project folder plus
#   its alt text (1-150 characters, required whenever there is an image)
#   gallery: up to 12 images · order: lower numbers first (default 100)
# Text values are in double quotes, as the admin writes them: unquoted, a
# value such as 2025-01-26 would be read as a date and fail the build.
# Only publish real projects with the client's permission. Never invent
# clients, results or testimonials.
title: "Project title"
client: "Client name"
year: 2026
category: "identity"
services:
  - "branding-brand-identity"
summary: "One or two sentences describing the brief and what we made."
cover:
  image: "cover.webp"
  alt: "What the cover image shows"
gallery:
  - image: "detail-1.webp"
    alt: "What this image shows"
featured: false
order: 100
draft: true
---

Write the case study here: the challenge, the idea, what we made and the
outcome (only verified results). Use "## Heading" for section titles.
