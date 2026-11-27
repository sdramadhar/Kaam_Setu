import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export class JsonFileRepository<T extends { id: string }> {
  private filePath: string;
  private memoryCache: Map<string, T> = new Map();
  private isLoaded: boolean = false;

  constructor(collectionName: string, initialSeed: T[] = []) {
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    this.init(initialSeed);
  }

  private init(initialSeed: T[]) {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const list: T[] = JSON.parse(raw);
        for (const item of list) {
          this.memoryCache.set(item.id, item);
        }
      } else {
        for (const item of initialSeed) {
          this.memoryCache.set(item.id, item);
        }
        this.saveToDisk();
      }
      this.isLoaded = true;
    } catch (err) {
      console.warn(`[JsonFileRepository] Falling back to initial seed for ${this.filePath}:`, err);
      for (const item of initialSeed) {
        this.memoryCache.set(item.id, item);
      }
      this.isLoaded = true;
    }
  }

  private saveToDisk() {
    try {
      const list = Array.from(this.memoryCache.values());
      fs.writeFileSync(this.filePath, JSON.stringify(list, null, 2), 'utf-8');
    } catch (err) {
      console.error(`[JsonFileRepository] Failed writing to ${this.filePath}:`, err);
    }
  }

  findAll(): T[] {
    return Array.from(this.memoryCache.values());
  }

  findById(id: string): T | undefined {
    return this.memoryCache.get(id);
  }

  save(item: T): T {
    this.memoryCache.set(item.id, item);
    this.saveToDisk();
    return item;
  }

  deleteById(id: string): boolean {
    const deleted = this.memoryCache.delete(id);
    if (deleted) this.saveToDisk();
    return deleted;
  }

  clear() {
    this.memoryCache.clear();
    this.saveToDisk();
  }
}
