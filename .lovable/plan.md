

## Problem
The InsightCard (Operations Summary) stretches to fill the full height of the grid row, matching the alerts column height. It should instead be self-sized — stopping just below its content with padding — and align to the top of the alerts column.

## Changes

**1. `src/pages/intelligence/Watchdog.tsx` — line 68**
Change the grid container to use `items-start` so the InsightCard doesn't stretch:
```
<div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-component mb-section items-start">
```

**2. `src/components/InsightCard.tsx` — line 38**
Add `h-fit` to the Card className to ensure it only takes the height of its content:
```
"border-l-[3px] border-l-accent-brand bg-accent-brand/15 border-none backdrop-blur-md overflow-hidden h-fit"
```

This is a two-line change. The `items-start` on the grid prevents the right column from stretching to match the left column height, and `h-fit` ensures the card is intrinsically sized.

