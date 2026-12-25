# IronPulse Fitness Club — Premium Gym, Dhanmondi, Dhaka

A bold, dark, premium gym website: membership plans with monthly/yearly pricing, a searchable class schedule, certified trainers, a BMI calculator, free-trial booking with reference ID, member stories, FAQ, contact form, newsletter, an **AI Assistant** chatbot (Bangla + English), and a **separate Admin Panel** page with its own dashboard design.

## Live link
https://rayhanislam09ri.github.io/ironpulse-fitness/

## Run locally
Open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Admin Panel (separate page)
This project keeps the admin panel on its **own page** (`admin.html`), with a sidebar dashboard design:

1. Open the website and tap the big orange **🔐 Admin Panel** button at the top-right of the header (also in the footer) — or open `admin.html` directly.
2. Demo password: `admin123`
3. Dashboard: live stats (plans, classes, trainers, bookings, unread messages, subscribers) and latest trial bookings.
4. Manage **Membership Plans**, **Classes** and **Trainers** (add / edit / delete).
5. **Trial Bookings**: confirm or cancel bookings that visitors make on the website.
6. **Messages / Inbox**: read contact-form messages, see newsletter subscribers.
7. **Settings**: club name, phone, email, address, opening hours and the announcement bar.

Everything saves in `localStorage`, so admin changes appear on the main website immediately (same browser). A "Reset Demo Data" button in Settings restores the original content.

## AI Assistant
Tap the **💬 AI Assistant** button at the bottom-right. It answers from the website's own data — plan prices, today's classes, trainers, ladies-only hours, address, opening hours and free-trial booking — in Bangla or English, with quick-question buttons.

## Features
- Membership plans with monthly/yearly toggle (yearly = 2 months free)
- Class schedule with day + category filters and live search
- Trainers, BMI calculator with advice, member-stories slider
- Free-trial booking with validation and instant reference ID
- FAQ accordion, contact form, newsletter — all wired to the Admin Panel
- Responsive phone + laptop, reveal animations, SEO/meta, PWA manifest, custom 404

## Tech
HTML5, CSS3 (custom properties, grid, animations), vanilla JavaScript, `localStorage`. No build step.

## Structure
```
index.html            Main website
admin.html            Separate Admin Panel (demo password: admin123)
404.html              Custom not-found page
css/style.css         All styles (site + admin)
js/app.js             Site logic + shared data layer
manifest.webmanifest  PWA manifest
robots.txt / sitemap.xml
README.md
```
