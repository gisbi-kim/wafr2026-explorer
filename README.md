# WAFR 2026 Paper Explorer

The 17th World Symposium on the Algorithmic Foundations of Robotics took place in Oulu, Finland, June 15–17, 2026. This index covers the 42 papers in all ten [official paper sessions](https://algorithmic-robotics.org/program), checked December 27, 2026.

Each record links to the corresponding session page. Times are **session windows** in local Oulu time. No individual talk times are inferred. Author spellings come from the session lists and may vary for the same person. The programme does not list institutions or keywords alongside these entries. Keynotes, the open problems session and social events are excluded. No full text, supplementary files or abstracts are stored.

## Rebuild

Use Python 3.10 or later. The script reads the public HTML schedule and its ten linked session pages, checks session names, IDs and counts, and writes only metadata to `data.json`.

```sh
python -m pip install requests beautifulsoup4
python build.py
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). If the conference site changes, check the edition and session counts before refreshing the snapshot.

## Using the explorer

[Open the explorer](https://gisbi-kim.github.io/wafr2026-explorer/) · [All conferences](https://gisbi-kim.github.io/conference-explorers/) · [Trends](https://gisbi-kim.github.io/wafr2026-explorer/#trends)

Use the search box to match every entered word across the public metadata. Choose a filter or select a name, session or chart bar to narrow the list. Copy link preserves the view and filters. Bookmarks are kept in this browser only. CSV exports all matching rows across pages.

The charts count distinct records per exact label. Names can have variants or refer to different people. Title terms are lowercased words with a common-word exclusion list. Counts reflect the indexed snapshot. They do not estimate acceptance rates.

The static frontend uses `index.html`, `style.css`, `app.js`, the APRL theme and mascot, and `data.json`. GitHub Pages serves the root of `main`. To verify a refresh, compare the total and session filters with the source, test search and bookmarks, and check that the row count of a filtered CSV matches the displayed total.
