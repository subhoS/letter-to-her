# letter-to-her 💌

A highly creative, interactive, and beautiful Scrapbook-themed interactive proposal website. Created with love. 

## Features
- Interactive 3D polaroids and Washi tape UI (Scrapbook aesthetic)
- Floating die-cut stickers using Twemoji SVGs with custom tooltips
- Interactive "runaway" No button
- Massive multi-color confetti explosion upon clicking "Yes"
- Fully responsive on Desktop, Tablet, and Mobile devices

## How to Fork and Use for Yourself!

1. **Fork this repository** on GitHub.
2. **Add your own images**:
   Create a folder named `Photos-1-001/` in the root directory (it's ignored by default to keep personal photos private). Add your favorite memories in `.jpg` or `.png` format to this folder!
3. **Update the code**:
   Open `script.js` and update the `images` array at the top of the file to match the exact filenames you added to your `Photos-1-001` folder.
   *Example:*
   ```javascript
   const images = [
       'our-first-date.jpg',
       'vacation.png',
       // ...
   ];
   ```
4. **Deploy for free on Vercel**:
   Go to [Vercel](https://vercel.com), click "Add New Project", and import your forked GitHub repository. Vercel will instantly host it online for free!

Made with ❤️ and code.
