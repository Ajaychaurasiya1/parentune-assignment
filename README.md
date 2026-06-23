# Parentune Blog Page

A responsive blog page built with Next.js, React, TypeScript, and Tailwind CSS for the Parentune assignment.

The app fetches blog data from the Parentune API, renders the blog content in a mobile-first layout inspired by the provided Figma screenshots, and supports dynamic blog loading through `itemId`.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Next.js API Route
- Next.js Image Optimization

## Features

- Fetches blog data from the Parentune API
- Supports dynamic `itemId`
- Displays title, excerpt, content, cover image, author, published date, updated date, category, tags, views, and reading time
- Handles loading state with a skeleton UI
- Handles API errors with a retry option
- Responsive mobile and desktop layout
- Uses `next/image` for optimized images
- Includes basic Core Web Vitals considerations for LCP, INP, and CLS

## API Endpoint

The project uses this Parentune API:

```text
GET https://qa7.parentune.com/api/blog/blogs/v4/blog?itemId=11144
```

Required headers are added server-side in the Next.js API route:

```text
accept: application/json
accept-language: en-US,en;q=0.9
lang: en
guestuid: 8903d41a83f5a70e92a27f62755631f8
```

## Dynamic Blog ID

The page reads `itemId` from the URL query string.

Example:

```text
http://localhost:3000/?itemId=1000
```

This calls the local API route:

```text
/api/blog?itemId=1000
```

Then the server fetches:

```text
https://qa7.parentune.com/api/blog/blogs/v4/blog?itemId=1000
```

If no `itemId` is provided, the app uses `11144` as the default.

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Available Scripts

```bash
npm run dev
```

Starts the development server.

```bash
npm run build
```

Creates a production build.

```bash
npm run start
```

Starts the production server after building.

```bash
npm run lint
```

Runs ESLint checks.

## Project Structure

```text
app/
  api/blog/route.ts   Local API route that fetches Parentune blog data
  globals.css         Global styles and rendered blog HTML styles
  layout.tsx          Root app layout
  page.tsx            Home page

components/
  blog-page.tsx       Main responsive blog UI

lib/
  blog.ts             API fetcher, types, and response normalizer
```

## Data Normalization

The assignment response format and the real API response format are slightly different. The app normalizes both into a single `BlogPost` type in `lib/blog.ts`.

For example, the real API may return:

```text
description
bloggerName
bloggerAvatar
thumbNail
pDate
viewsCount
```

The UI receives a consistent shape:

```text
content
author
coverImage
publishedAt
views
```

## Core Web Vitals

- LCP: the main cover image uses `next/image` with `priority`.
- CLS: image containers use fixed dimensions or aspect ratios.
- INP: the page keeps interactions simple and avoids heavy client-side work.
- Loading UX: skeleton placeholders reserve space while data loads.

## Notes

The UI is based on the provided screenshots and manually shared Figma measurements. For exact pixel-perfect matching, all Figma inspect values such as typography, spacing, colors, and component dimensions should be applied section by section.
