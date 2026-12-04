import { XMLParser } from 'fast-xml-parser';
import { isDBConnected } from '../config/db.js';
import Paper from '../models/Paper.js';
import { mockStore } from '../data/mockStore.js';

const ARXIV_API = 'https://export.arxiv.org/api/query';
const DEFAULT_LLM_QUERY =
  '(cat:cs.CL OR cat:cs.AI OR cat:cs.LG) AND (abs:LLM OR abs:"large language model" OR abs:reasoning OR abs:alignment OR abs:agent)';
const MAX_RESULTS = 30;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,
  trimValues: true,
  parseTagValue: false,
});

const toArray = (value) => (Array.isArray(value) ? value : value ? [value] : []);
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

function extractArxivId(rawId) {
  const value = clean(rawId);
  const absMatch = value.match(/\/abs\/(.+)$/);
  const candidate = absMatch ? absMatch[1] : value;
  return candidate.replace(/v\d+$/, '');
}

function paperIdFor(arxivId) {
  return `arxiv-${arxivId.replace(/[^A-Za-z0-9._-]/g, '-')}`;
}

function normalizeEntry(entry) {
  const arxivId = extractArxivId(entry?.id);
  const title = clean(entry?.title);
  const abstract = clean(entry?.summary);
  if (!arxivId || !title || !abstract) return null;

  const authors = toArray(entry.author)
    .map((author) => clean(author?.name))
    .filter(Boolean);
  const authorText =
    authors.length > 4 ? `${authors.slice(0, 3).join(', ')} et al.` : authors.join(', ');

  const published = clean(entry?.published);
  const year = Number(published.slice(0, 4)) || new Date().getFullYear();
  const primaryCategory = clean(entry?.primary_category?.['@_term']);
  const categories = toArray(entry.category)
    .map((category) => clean(category?.['@_term']))
    .filter(Boolean);
  const links = toArray(entry.link);
  const pdfLink = links.find(
    (link) => link?.['@_title'] === 'pdf' || link?.['@_type'] === 'application/pdf',
  );

  return {
    id: paperIdFor(arxivId),
    arxivId,
    title,
    authors: authorText,
    year,
    domain: 'LLM Frontier Research',
    abstract,
    venue: primaryCategory ? `arXiv / ${primaryCategory}` : 'arXiv',
    url: `https://arxiv.org/abs/${arxivId}`,
    pdfUrl: clean(pdfLink?.['@_href']),
    published,
    primaryCategory,
    categories,
    comment: clean(entry?.comment),
  };
}

function normalizeImport(raw) {
  const rawId = clean(raw?.arxivId || raw?.id).replace(/^arxiv-/, '');
  const arxivId = rawId.replace(/v\d+$/, '');
  if (!/^[A-Za-z0-9._/-]+$/.test(arxivId)) return null;

  const title = clean(raw?.title);
  const authors = clean(raw?.authors);
  const abstract = clean(raw?.abstract);
  const year = Number(raw?.year);
  if (!title || !authors || !abstract || !Number.isFinite(year)) return null;

  return {
    id: paperIdFor(arxivId),
    title,
    authors,
    year,
    domain: clean(raw?.domain) || 'LLM Frontier Research',
    abstract,
    venue: clean(raw?.venue) || 'arXiv',
    url: clean(raw?.url) || `https://arxiv.org/abs/${arxivId}`,
    dateAdded: new Date().toISOString(),
  };
}

/**
 * @desc   Search arXiv for frontier LLM research
 * @route  GET /api/arxiv/search
 * @access Public
 */
export const searchArxiv = async (req, res) => {
  const rawQuery = clean(req.query.q);
  const isAdvancedQuery =
    /(^|\s)(cat|abs|ti|au|all|id):/i.test(rawQuery) || /\b(AND|OR|ANDNOT)\b/.test(rawQuery);
  const searchQuery =
    rawQuery && !isAdvancedQuery ? `all:"${rawQuery.replace(/"/g, '')}"` : rawQuery || DEFAULT_LLM_QUERY;

  const requestedMax = Number(req.query.maxResults);
  const maxResults = Math.min(
    Math.max(Number.isFinite(requestedMax) ? requestedMax : 12, 1),
    MAX_RESULTS,
  );
  const sortBy = req.query.sortBy === 'relevance' ? 'relevance' : 'submittedDate';

  try {
    const url = new URL(ARXIV_API);
    url.searchParams.set('search_query', searchQuery);
    url.searchParams.set('start', '0');
    url.searchParams.set('max_results', String(maxResults));
    url.searchParams.set('sortBy', sortBy);
    url.searchParams.set('sortOrder', 'descending');

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'MARGIN Research Workspace (arXiv explorer)',
        Accept: 'application/atom+xml',
      },
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      return res.status(502).json({
        error: 'arXiv did not return a successful response. Please try again shortly.',
      });
    }

    const xml = await response.text();
    const parsed = parser.parse(xml);
    const papers = toArray(parsed?.feed?.entry)
      .map(normalizeEntry)
      .filter(Boolean);

    return res.status(200).json({
      query: searchQuery,
      count: papers.length,
      papers,
    });
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    return res.status(timedOut ? 504 : 502).json({
      error: timedOut
        ? 'arXiv took too long to respond. Please try again.'
        : 'Unable to reach arXiv right now. Please try again.',
    });
  }
};

/**
 * @desc   Import selected arXiv papers into the library
 * @route  POST /api/arxiv/import
 * @access Public
 */
export const importArxivPapers = async (req, res) => {
  const incoming = Array.isArray(req.body?.papers) ? req.body.papers : [];
  if (!incoming.length) {
    return res.status(400).json({ error: 'Select at least one arXiv paper to import.' });
  }

  const seen = new Set();
  const candidates = [];
  for (const raw of incoming) {
    const paper = normalizeImport(raw);
    if (!paper || seen.has(paper.id)) continue;
    seen.add(paper.id);
    candidates.push(paper);
  }

  if (!candidates.length) {
    return res.status(400).json({ error: 'None of the selected papers had valid metadata.' });
  }

  const imported = [];
  const skipped = [];

  try {
    for (const paper of candidates) {
      const existing = isDBConnected()
        ? await Paper.findOne({ id: paper.id })
        : mockStore.getPaperById(paper.id);

      if (existing) {
        skipped.push(paper.id);
        continue;
      }

      try {
        const created = isDBConnected()
          ? await Paper.create(paper)
          : mockStore.createPaper(paper);
        imported.push(created);
      } catch (error) {
        if (error?.code === 11000) {
          skipped.push(paper.id);
          continue;
        }
        throw error;
      }
    }

    return res.status(imported.length ? 201 : 200).json({
      imported: imported.length,
      skipped: skipped.length,
      skippedIds: skipped,
      papers: imported,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Unable to import arXiv papers into the library.',
      message: error.message,
    });
  }
};
