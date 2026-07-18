import fs from 'fs';
import path from 'path';

// Try to find the root directory of CME and resolve the mock DB path
function getDbPath(): string {
  // Always stored inside server/chroma/
  return path.resolve(__dirname, '../../chroma/chroma_mock_db.json');
}

const DB_PATH = getDbPath();

interface DbItem {
  id: string;
  embedding: number[];
  document: string;
  metadata: any;
}

interface DbData {
  collections: {
    [collectionName: string]: {
      items: DbItem[];
    };
  };
}

function readDb(): DbData {
  try {
    if (fs.existsSync(DB_PATH)) {
      const content = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('Error reading chroma mock DB:', e);
  }
  return { collections: {} };
}

function writeDb(data: DbData) {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing chroma mock DB:', e);
  }
}

function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * (b[i] || 0);
  }
  return sum;
}

function magnitude(a: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * a[i];
  }
  return Math.sqrt(sum);
}

function cosineSimilarity(a: number[], b: number[]): number {
  const magA = magnitude(a);
  const magB = magnitude(b);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct(a, b) / (magA * magB);
}

export class MockCollection {
  name: string;
  metadata: any;

  constructor(name: string, metadata: any = {}) {
    this.name = name;
    this.metadata = metadata;
  }

  private readItems(): DbItem[] {
    const db = readDb();
    if (!db.collections[this.name]) {
      db.collections[this.name] = { items: [] };
      writeDb(db);
    }
    return db.collections[this.name].items;
  }

  private writeItems(items: DbItem[]) {
    const db = readDb();
    db.collections[this.name] = { items };
    writeDb(db);
  }

  async upsert(params: {
    ids: string[];
    embeddings: number[][];
    documents: string[];
    metadatas: any[];
  }): Promise<void> {
    const items = this.readItems();
    const itemMap = new Map(items.map(item => [item.id, item]));

    for (let i = 0; i < params.ids.length; i++) {
      const id = params.ids[i];
      const embedding = params.embeddings[i];
      const document = params.documents[i];
      const metadata = params.metadatas[i];

      itemMap.set(id, { id, embedding, document, metadata });
    }

    this.writeItems(Array.from(itemMap.values()));
  }

  async get(params?: {
    where?: any;
    include?: string[];
  }): Promise<{ ids: string[]; documents?: string[]; metadatas?: any[] }> {
    const items = this.readItems();
    
    let filtered = items;
    if (params?.where) {
      const where = params.where;
      filtered = items.filter(item => {
        for (const key of Object.keys(where)) {
          const expected = where[key];
          const val = item.metadata?.[key];
          if (expected && typeof expected === 'object' && '$in' in expected) {
            const inList = expected['$in'];
            if (!Array.isArray(inList) || !inList.includes(val)) {
              return false;
            }
          } else {
            if (val !== expected) {
              return false;
            }
          }
        }
        return true;
      });
    }

    return {
      ids: filtered.map(item => item.id),
      documents: filtered.map(item => item.document),
      metadatas: filtered.map(item => item.metadata),
    };
  }

  async delete(params: { ids?: string[]; where?: any }): Promise<void> {
    let items = this.readItems();

    if (params.ids) {
      const idSet = new Set(params.ids);
      items = items.filter(item => !idSet.has(item.id));
    } else if (params.where) {
      const where = params.where;
      items = items.filter(item => {
        for (const key of Object.keys(where)) {
          const expected = where[key];
          const val = item.metadata?.[key];
          if (val === expected) {
            return false;
          }
        }
        return true;
      });
    }

    this.writeItems(items);
  }

  async count(): Promise<number> {
    return this.readItems().length;
  }

  async query(params: {
    queryEmbeddings: number[][];
    nResults: number;
    where?: any;
    include?: string[];
  }): Promise<{
    ids: string[][];
    documents: string[][];
    metadatas: any[][];
    distances: number[][];
  }> {
    const items = this.readItems();
    
    let filtered = items;
    if (params.where) {
      const where = params.where;
      filtered = items.filter(item => {
        for (const key of Object.keys(where)) {
          const expected = where[key];
          const val = item.metadata?.[key];
          if (expected && typeof expected === 'object' && '$in' in expected) {
            const inList = expected['$in'];
            if (!Array.isArray(inList) || !inList.includes(val)) {
              return false;
            }
          } else {
            if (val !== expected) {
              return false;
            }
          }
        }
        return true;
      });
    }

    const queryEmbedding = params.queryEmbeddings[0];
    if (!queryEmbedding) {
      return { ids: [[]], documents: [[]], metadatas: [[]], distances: [[]] };
    }

    const itemsWithDistance = filtered.map(item => {
      let sim = 0;
      if (item.embedding && queryEmbedding) {
        sim = cosineSimilarity(queryEmbedding, item.embedding);
      }
      const dist = 1 - sim;
      return { item, dist };
    });

    itemsWithDistance.sort((a, b) => a.dist - b.dist);

    const topItems = itemsWithDistance.slice(0, params.nResults);

    return {
      ids: [topItems.map(x => x.item.id)],
      documents: [topItems.map(x => x.item.document)],
      metadatas: [topItems.map(x => x.item.metadata)],
      distances: [topItems.map(x => x.dist)],
    };
  }
}

export type Collection = any;

export async function getCollection(sessionId: string): Promise<any> {
  const safeSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 63);
  return new MockCollection(`seeme_${safeSessionId}`);
}

export async function deleteCollection(sessionId: string): Promise<void> {
  const safeSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 63);
  const name = `seeme_${safeSessionId}`;
  const db = readDb();
  delete db.collections[name];
  writeDb(db);
}
