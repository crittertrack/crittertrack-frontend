const fs = require('fs');
const files = [
  'src/components/AnimalDetail/BreedingTabContent.jsx',
  'src/components/AnimalDetail/PedigreeTabContent.jsx',
  'src/components/AnimalDetail/RecordsTabContent.jsx',
  'src/components/AnimalDetail/ViewAnimalModalV2.jsx',
  'src/components/AnimalDetail/utils.js',
  'src/components/AnimalForm/BulkAnimalCreatePage.jsx',
  'src/components/AnimalForm/index.jsx',
  'src/components/AnimalList/LiteAnimalRow.jsx',
  'src/components/Litter/DetailsPage.jsx',
  'src/components/Litter/OverviewPage.jsx',
  'src/components/Litter/OffspringTab.jsx',
  'src/components/Litter/editor/sections/IdentityParentsSection.jsx',
  'src/components/Litter/editor/sections/StatsSection.jsx',
  'src/components/EnclosureModal.jsx',
  'src/components/FamilyTree/FamilyTreeView.jsx',
  'src/components/GooglePlayButton.jsx',
  'src/components/InstallPWA.jsx',
  'src/components/LatestNewsCard.jsx',
  'src/components/Marketplace.jsx',
  'src/components/Modals/TransferAnimalModal.jsx',
  'src/components/Notifications/Banners.jsx',
  'src/components/Notifications/NotificationBar.jsx',
  'src/components/Notifications/NotificationPanel.jsx',
  'src/components/Notifications/NotificationsHub.jsx',
  'src/components/PublicPages.jsx',
  'src/components/ReportPage.jsx',
  'src/components/ReservationsPage.jsx',
  'src/components/SuppliesPage.jsx',
  'src/app.jsx',
];
const skipLine = /console\.|className|import |from '|require\(|apiClient|localStorage|addEventListener|document\.|window\.|useRef|useState\(|useState\[|getFile|path:|url|\.test\(|test\.jsx|spec|describe\(|it\(|expect\(|jest|mock|icon:|size=\|key=\|Icon|lucide/i;
for (const f of files) {
  if (!fs.existsSync(f)) { console.log('MISSING: ' + f); continue; }
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  const out = [];
  lines.forEach((ln, i) => {
    if (skipLine.test(ln)) return;
    if (/\bt\(|i18nKey|Trans /.test(ln) && !/title=|placeholder=|label=|aria-label=|alt=/.test(ln)) {
      // line already translated; but check for non-t English JSX text too
    }
    // JSX text nodes with English words (not inside braces)
    const jsx = ln.match(/>\s*([A-Za-z][A-Za-z0-9'’&().,:\/!? -]*(?: [A-Za-z][A-Za-z0-9'’&().,:\/!? -]+)+)\s*</);
    if (jsx && !/\bt\(/.test(jsx[1])) {
      out.push(`${i + 1} [jsx] ${ln.trim().slice(0, 200)}`);
      return;
    }
    // quoted literals with 2+ English words
    const q = ln.match(/(['"])((?:[A-Z][A-Za-z']+|[a-z][a-z']+)(?:\s+(?:[A-Za-z][A-Za-z']+|[0-9]+)){1,}(?:[.,!?:;)])?)\1/);
    if (q && !/\bt\(['"]|i18nKey|defaultValue/.test(ln)) {
      out.push(`${i + 1} [str] ${ln.trim().slice(0, 200)}`);
    }
  });
  console.log('=== ' + f + ' ===');
  out.forEach((o) => console.log(o));
  console.log('');
}
