# The Verification Frontier render report

## qa_render output

```json
{
  "desktop": {
    "svgs": 2,
    "unrendered": 0,
    "widths": [
      501,
      358
    ],
    "overallWidths": [
      501,
      752,
      358
    ],
    "overflowX": false,
    "scrollW": 1280,
    "clientW": 1280
  },
  "mobile": {
    "svgs": 2,
    "unrendered": 0,
    "widths": [
      342,
      342
    ],
    "overallWidths": [
      342,
      342,
      342
    ],
    "overflowX": false,
    "scrollW": 390,
    "clientW": 390
  },
  "errors": [
    "[desktop:console:warning] Simple Analytics: Set hostname on 127.0.0.1:8391. See https://docs.simpleanalytics.com/overwrite-domain-name",
    "[mobile:console:warning] Simple Analytics: Set hostname on 127.0.0.1:8391. See https://docs.simpleanalytics.com/overwrite-domain-name"
  ],
  "shots": [
    ".agent/drafts/astra-lesson/shots/desktop-figure-1.png",
    ".agent/drafts/astra-lesson/shots/desktop-figure-2.png",
    ".agent/drafts/astra-lesson/shots/desktop-figure-3.png",
    ".agent/drafts/astra-lesson/shots/desktop-full.png",
    ".agent/drafts/astra-lesson/shots/mobile-figure-1.png",
    ".agent/drafts/astra-lesson/shots/mobile-figure-2.png",
    ".agent/drafts/astra-lesson/shots/mobile-figure-3.png",
    ".agent/drafts/astra-lesson/shots/mobile-full.png"
  ]
}
```

## Summary

The Markdown has two Mermaid fences and the HTML has two matching Mermaid blocks. Both rendered at both viewports. Figure 2 is a separately counted inline SVG.

At 390 px the Mermaid widths were `[342, 342]`, and the maximum width across all three figures was 342 px. The mobile Figure 2 screenshot shows no overlapping labels.

Both viewports had zero unrendered blocks and zero horizontal overflow. The browser reported only the Simple Analytics localhost warning at each viewport.

## Screenshots

- [desktop-figure-1.png](shots/desktop-figure-1.png)
- [desktop-figure-2.png](shots/desktop-figure-2.png)
- [desktop-figure-3.png](shots/desktop-figure-3.png)
- [desktop-full.png](shots/desktop-full.png)
- [mobile-figure-1.png](shots/mobile-figure-1.png)
- [mobile-figure-2.png](shots/mobile-figure-2.png)
- [mobile-figure-3.png](shots/mobile-figure-3.png)
- [mobile-full.png](shots/mobile-full.png)
