import Article from '../models/Article.js';

const stopWords = new Set('the and for with that this from your have please help into when what where then were been are was can could would should does did not but our you'.split(' '));
const words = (text) => new Set((text.toLowerCase().match(/[a-z0-9]+/g) || []).filter((word) => word.length > 2 && !stopWords.has(word)));

export async function findBestArticle(text) {
  const articles = await Article.find().lean();
  const query = words(text);
  let best = null;
  for (const article of articles) {
    const corpus = words(`${article.title} ${article.content} ${article.tags.join(' ')}`);
    let overlap = 0;
    for (const word of query) if (corpus.has(word)) overlap++;
    const score = query.size ? overlap / Math.sqrt(query.size * Math.max(corpus.size, 1)) : 0;
    if (!best || score > best.score) best = { article, score };
  }
  return best && best.score >= 0.12 ? best : null;
}
