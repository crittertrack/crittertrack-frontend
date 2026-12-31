// Runs by itself after `npx cap sync` / `npx cap copy` (see "capacitor:copy:after" in package.json).
// The photos of the Mousery Morningstar website are only shown on its own web address, so they are
// left out of the copy inside the Android app (about 36 MB). public/images itself is not touched.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const target = path.join(root, 'android/app/src/main/assets/public/images');
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => (entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));

if (fs.existsSync(target)) {
    const isWebsite = (file) => /src[\\/](components[\\/]pages[\\/]|Morningstar)/.test(file);
    const sources = files(path.join(root, 'src')).filter((file) => /\.(jsx?|css)$/.test(file))
        .map((file) => ({ website: isWebsite(file), text: fs.readFileSync(file, 'utf8') }));
    let count = 0;
    files(target).forEach((image) => {
        const users = sources.filter(({ text }) => text.includes(path.basename(image)));
        if (users.length && users.every(({ website }) => website)) {
            fs.unlinkSync(image);
            count += 1;
        }
    });
    console.log(`Left ${count} website photos out of the Android app.`);
}
