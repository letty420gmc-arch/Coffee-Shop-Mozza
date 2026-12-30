# Mozza Coffee

Website for Mozza Coffee, Santa Cruz de la Sierra. Live at https://mozza-coffee.vercel.app

- `site/index.html`: the main site. Scenes live in `site/js/s/`, styles in `site/site.css`.
- `site/mockups.html`: the fifteen design mockups, `c1-…` to `c15-…`.
- `site/js/data.js`: drinks, prices, hours, campuses and the WhatsApp number (`whatsapp`, still empty).
- `site/api/chat.mjs`: the receptionist. Uses the model named in the `CHAT_MODEL` environment variable on Vercel, or built-in answers without it.

Every push to the production branch deploys to Vercel. No build step.
