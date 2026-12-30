# Design rules

Every screen follows these. They draw on the design guides in [Figma's resource library](https://www.figma.com/resource-library/design-basics/), mainly the ones on UI principles, visual hierarchy and typography.

| Principle | In this app |
|---|---|
| **Hierarchy** | Each page has named sections with a clear header. The most used thing comes first. Page title, section header, row title and helper text each have one size. |
| **Progressive disclosure** | Detail sits in a closed row with a title and a one-line summary. Only one form is open at a time. |
| **Consistency** | Reuse the header, tile, row, card and chip styles in `css/style.css`. A new style needs a reason. |
| **Contrast** | Text is at least 4.5:1 against its background, in light and dark. One main button per form, everything else quieter. |
| **Accessibility** | Tap targets are at least 40 px high. Colour never carries meaning alone, there is always a word with it. Everything works with a keyboard and a screen reader. |
| **Proximity** | Things used together sit together. Delete and remove stay away from Save. |
| **Alignment** | One column of cards on one left edge. Tiles sit on a three-column grid with equal gaps. |

## Week strip

Seven days across, no sideways scrolling. One dot per activity: grey for done, green for coming up from history, blue for advised. The key, the day's list and the screen reader label always give the word too. Sources for a session stay behind "Where it's from".

## Forms and feedback

- Inputs start empty. **Never show an old value as if it were today's.** The last reading sits above the box with its date.
- Buttons say what they do: "Save weight", not "Submit".
- Every save shows a short confirmation. Every error says how to fix it.
- Use two or three font weights at most, and no text under 12 px.
