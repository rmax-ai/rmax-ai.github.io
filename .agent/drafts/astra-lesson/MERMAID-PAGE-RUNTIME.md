# The exact Mermaid page runtime for this note (byte-exact — do not "improve" it)

`notes/the-verification-frontier/index.html` already contains the `pre.mermaid` CSS rule (line ~129)
but has **no** Mermaid runtime. Add exactly this, and nothing else, for the runtime.

Insertion point: the end of `<body>`, immediately BEFORE the `<script>` block that starts
`window.footerThoughts = [`.

```html
    <script type="module">
      import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
      mermaid.initialize({
        startOnLoad: true,
        theme: 'base',
        maxTextWidth: 300,
        themeCSS: '.label foreignObject { overflow: visible; }',
        flowchart: {
          htmlLabels: true,
          useMaxWidth: true,
          wrappingWidth: 340,
          nodeSpacing: 40,
          rankSpacing: 45,
          padding: 10,
        },
        themeVariables: {
          background: 'transparent',
          primaryColor: '#1a1a2e',
          primaryBorderColor: '#7c3aed',
          primaryTextColor: '#e6eef8',
          lineColor: '#94a3b8',
          secondaryColor: '#16213e',
          tertiaryColor: '#0b1220',
          clusterBkg: 'transparent',
          clusterBorder: '#334155',
          edgeLabelBackground: '#0f1724',
          nodeBorder: '#334155',
          mainBkg: '#1a1a2e',
        }
      });
    </script>
```

## Embedding rules

- Markdown (`index.md`): a standard fenced block opening with three backticks + `mermaid`.
- HTML (`index.html`): `<pre class="mermaid">` flush-left at column 0, diagram content indented four
  spaces, closing `</pre>`. Diagram TEXT must be byte-identical between the two files, so a future
  converter run is a no-op for diagrams.
- No `<` and no raw `&` inside the HTML block — it is raw text to the HTML parser. `-->` is fine.
- No `<br/>` inside the HTML block: the parser turns it into an element and Mermaid reads
  `textContent`, so the break silently vanishes. `wrappingWidth: 340` handles wrapping.
- Do not add a per-diagram `%%{init}%%`: the page-level init above is the theme.

## Why the CDN ESM import is correct here

This is a static, hand-authored HTML page (no SvelteKit/Vite build step in this path), so a plain
`<script type="module">` with an ESM import from jsdelivr works as-is. The SvelteKit pitfall
(Vite wrapping dynamic `import()` in its preloader) does NOT apply to `notes/` pages. Do not
switch to a `mermaid.min.js` global — the note's other pages use the module form and consistency
matters for the site-wide smoke check.

## Verification that the runtime actually ran

A page with the script but a typo renders nothing and throws nothing visible. Assert in the browser:

```js
({ svgs: document.querySelectorAll('pre.mermaid svg').length,
   unrendered: [...document.querySelectorAll('pre.mermaid')].filter(p => !p.querySelector('svg')).length,
   errors: (window.__errs || []) })
```

`svgs` must equal the number of Mermaid figures; `unrendered` must be 0.
