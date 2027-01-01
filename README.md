# MirRaonaq.github.io

Personal website

Scout, the meerkat in the bottom-right corner, is a small dependency-free widget in [assets/scout](assets/scout). Click or tap him to open a guide to the Local Transcribe case study and design research, or pick **Surprise me** to jump to a featured project or research card. The guide closes when you select a destination, press Escape, or interact outside it. Scout rests in a still pose, responds to the cursor and dragging on desktop, and stays still when reduced motion is enabled.

The browser tab icon is a crop of Scout's idle frame. The homepage's [social preview image](assets/img/scout-share.jpg) uses his waving pose. Keep its Open Graph URL and dimensions in `index.html` in sync if you replace it.

The Core stack badges use local SVGs from [Devicon 2.18.0](https://github.com/devicons/devicon/tree/v2.18.0) ([MIT license](assets/img/stack/LICENSE)) and [Simple Icons 16.41.0](https://github.com/simple-icons/simple-icons/tree/16.41.0) (Model Context Protocol, CC0). Brand marks belong to their respective owners.

## Running chart

The homepage shows 365 days of manually published running totals. It doesn't connect to Strava or require credentials.

To update it, edit [`assets/data/running.json`](assets/data/running.json). Set `through` to the last date covered by your log (`YYYY-MM-DD`). Under `days`, add an entry like `"2026-07-12": {"miles": 4.2, "runs": 1}` for each date you want to include, using the total miles and number of runs for that day. Unlisted dates in the window display as zero. Leave `through` as `null` until you have totals to publish.

Publish only dates and totals you're comfortable making public. Don't add activity names, routes, or locations. Remove entries outside the 365-day window and merge the file update into `master` to publish it. The chart doesn't update automatically.

## Website analytics

The [Privacy page](privacy.html) is where visitors can choose **Allow analytics** or **Turn off analytics**. The choice is stored in the browser, and turning analytics off removes the site's Analytics cookies. The shared [GA4 loader](assets/js/analytics.js) loads the Google tag only on `https://www.mirraonaq.com` pages that include the script with `data-analytics-measure` and only after consent. The Privacy page uses the script without that attribute, so it can manage preferences without loading Google Analytics; the old Meeting Copilot redirect also stays untracked. New measured pages should include the flagged script and a Privacy link in the footer.

Keep enhanced measurement, Google signals, and advertising integrations off in the GA4 property. To compare visits by US state, use a GA4 exploration with **Region** as the row dimension, **Sessions** as the metric, and **Country** filtered to **United States**. The report represents opted-in traffic, not all visitors. After publishing, opt in on the production site and confirm a visit appears in GA4 Realtime.
