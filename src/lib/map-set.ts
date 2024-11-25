export class MapSet<K, V> {
  private map: Map<K, Set<V>>;
  constructor(initMap?: Map<K, Set<V>>) {
    this.map = initMap ?? new Map();
  }

  add(key: K, value: V) {
    if (this.map.has(key)) {
      this.map.get(key)!.add(value);
    } else {
      this.map.set(key, new Set([value]));
    }
  }

  forEach(
    callbackFn: (value: Set<V>, key: K, map: Map<K, Set<V>>) => void,
    thisArg?: any,
  ) {
    return this.map.forEach(callbackFn, thisArg);
  }

  get(key: K): Set<V> | undefined {
    return this.map.get(key);
  }

  // useful for functional programming with .map()
  toArray(): Array<[K, Array<V>]> {
    return Array.from(this.map, ([key, set]) => [key, Array.from(set)]);
  }
}
