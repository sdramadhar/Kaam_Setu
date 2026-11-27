import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { JsonFileRepository } from '../../packages/database/src/persistence.ts';

describe('Kaam Setu — Database Persistence & Service Restart Test Suite', () => {

  test('PERSIST-001: JsonFileRepository creates collection file and persists records across instances', () => {
    const testCollection = 'test_persistence_demo';
    const repo1 = new JsonFileRepository(testCollection, []);
    
    // Save record in instance 1
    const testItem = {
      id: 'rec_persist_001',
      name: 'Ramesh Civil Masonry',
      value: 85000,
    };
    repo1.save(testItem);

    assert.equal(repo1.findById('rec_persist_001')?.name, 'Ramesh Civil Masonry');

    // Simulate process restart by creating a new repository instance pointing to same file
    const repo2 = new JsonFileRepository(testCollection, []);
    const reloaded = repo2.findById('rec_persist_001');

    assert.ok(reloaded, 'Record must persist across repository restarts');
    assert.equal(reloaded?.id, 'rec_persist_001');
    assert.equal(reloaded?.name, 'Ramesh Civil Masonry');
    assert.equal(reloaded?.value, 85000);

    // Clean up test file
    repo2.deleteById('rec_persist_001');
    assert.equal(repo2.findById('rec_persist_001'), undefined);
  });

  test('PERSIST-002: Job repository preserves created job records across reloads', () => {
    const testJob = {
      id: `job_persist_${Date.now()}`,
      title: 'Structural Steel Fixer',
      trade: 'WELDER',
      wageOfferedPaise: 95000,
    };

    const repo1 = new JsonFileRepository('test_jobs', []);
    repo1.save(testJob);

    // Simulate service restart
    const repo2 = new JsonFileRepository('test_jobs', []);
    const loaded = repo2.findById(testJob.id);

    assert.ok(loaded);
    assert.equal(loaded?.title, 'Structural Steel Fixer');
    assert.equal(loaded?.wageOfferedPaise, 95000);

    // Clean up
    repo2.deleteById(testJob.id);
  });
});
