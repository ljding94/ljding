# Editing the Blog

Posts live in `blog/posts/` as Markdown files. The homepage links to `/blog/`; posts have addresses such as `/blog/music-on-youtube/`.

The existing music entry links to Lijie's YouTube channel. It is an evergreen page without a publication date. Add individual performances as separate Music posts when you want to share a video and a few words about it.

## Add a post

Create `blog/posts/my-first-post.md`:

```markdown
+++
title = "My first post"
date = 2026-12-17
category = "Notes"
summary = "A short description for the blog index."
draft = true
+++

Write your post here in English or Chinese.

## A section

- A thought
- Another thought

[A useful link](https://example.com)
```

Replace the example title, date, summary, and body. Set `draft = false` or remove that line to publish the post in the generated pages. The filename becomes the URL slug; an optional `slug = "another-name"` overrides it. Keep slugs lowercase with hyphens. Dates use `YYYY-MM-DD`; omit `date` for an evergreen entry. Dated posts appear newest first, followed by undated entries.

English and Chinese work in titles, summaries, and body text. Markdown supports headings, links, images, lists, quotes, fenced code blocks, and tables. For images, use paths such as `/file/blog/my-photo.jpg` and put the image file at that path in the repository.

## Add a YouTube music post

Use `category = "Music"` and add `youtube = "VIDEO_ID"` to the metadata block. Replace `VIDEO_ID` with the 11-character ID from the video's YouTube URL, not the channel handle. The page will include a responsive, lazy-loaded video player from `youtube-nocookie.com`. Add the story, song name, or other notes in the Markdown body. Linking to a video or channel in ordinary Markdown works too.

## Rebuild and preview

```sh
uv run work/build-blog.py
python3 -m http.server 8027 --bind 127.0.0.1
```

Open [the local blog](http://127.0.0.1:8027/blog/). If a preview server is already running, only run the build command and refresh the page.

The builder uses Python 3.11+ and the pinned Markdown dependency declared in `work/build-blog.py`; `uv` manages that dependency. Commit the Markdown sources and generated HTML together when publishing. Hosting serves the generated HTML directly, with no runtime Markdown parser or build service required. Posts and navigation work without JavaScript. After renaming, removing, or drafting a post, rebuilding removes its previously generated page; `.generated.json` records which pages belong to the builder.
