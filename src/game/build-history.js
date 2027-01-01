const clone = (value) => JSON.parse(JSON.stringify(value));

export function createLotHistory(limit = 30) {
  const past = [];
  const future = [];
  let last = "";
  return {
    capture(lot) {
      const snapshot = clone(lot);
      const fingerprint = JSON.stringify(snapshot);
      if (fingerprint === last) return;
      if (last) past.push(JSON.parse(last));
      if (past.length > limit) past.shift();
      last = fingerprint;
      future.length = 0;
    },
    reset(lot) {
      past.length = 0;
      future.length = 0;
      last = JSON.stringify(clone(lot));
    },
    undo(current) {
      if (!past.length) return null;
      future.push(clone(current));
      const snapshot = past.pop();
      last = JSON.stringify(snapshot);
      return clone(snapshot);
    },
    redo(current) {
      if (!future.length) return null;
      past.push(clone(current));
      const snapshot = future.pop();
      last = JSON.stringify(snapshot);
      return clone(snapshot);
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
  };
}
