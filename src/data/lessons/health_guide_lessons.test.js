import { HEALTH_GUIDE_ARTICLES, HEALTH_GUIDE_SOURCES } from './health_guide_lessons';
import nl from './translations/nl';
import fr from './translations/fr';
import de from './translations/de';
import italian from './translations/it';
import es from './translations/es';
import pl from './translations/pl';

const texts = ({ title, description, guide }) => [title, description, ...guide.urgent, ...guide.signs, ...guide.actions, ...guide.vet, ...Object.values(guide.species)];

test.each(HEALTH_GUIDE_ARTICLES.map((article) => [article.id, article]))('%s is translated, has sources and gives no doses', (id, article) => {
    expect(article.guide.sources.length).toBeGreaterThan(0);
    article.guide.sources.forEach((key) => expect(HEALTH_GUIDE_SOURCES[key].url).toMatch(/^https:/));
    texts(article).forEach((text) => {
        expect(nl[text]).toBeTruthy();
        expect(fr[text]).toBeTruthy();
        expect(de[text]).toBeTruthy();
        expect(italian[text]).toBeTruthy();
        expect(es[text]).toBeTruthy();
        expect(pl[text]).toBeTruthy();
        expect(text).not.toMatch(/\d\s*(mg|ml|mcg|µg|drops)\b/i);
    });
});
