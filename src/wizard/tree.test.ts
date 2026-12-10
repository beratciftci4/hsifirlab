import { describe, it, expect } from 'vitest';
import { tree, START } from './tree';
import { getTest } from '../tests/registry';

describe('Karar ağacı bütünlüğü', () => {
  it('her şık var olan bir düğüme gider', () => {
    for (const [id, node] of Object.entries(tree)) {
      if (node.kind !== 'q') continue;
      for (const o of node.options) expect(tree[o.next], `${id} → ${o.next}`).toBeDefined();
    }
  });

  it('tüm düğümler başlangıçtan erişilebilir', () => {
    const seen = new Set<string>();
    const stack = [START];
    while (stack.length) {
      const id = stack.pop()!;
      if (seen.has(id)) continue;
      seen.add(id);
      const n = tree[id];
      if (n.kind === 'q') stack.push(...n.options.map((o) => o.next));
    }
    expect([...Object.keys(tree)].filter((k) => !seen.has(k))).toEqual([]);
  });

  it('sonuçlardaki testId\'ler kayıtlı testlere karşılık gelir', () => {
    for (const n of Object.values(tree)) {
      if (n.kind === 'r' && n.testId) expect(getTest(n.testId), n.testId).toBeDefined();
    }
  });
});
