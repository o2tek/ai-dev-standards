// Example: a Fast-tier build with two placeholders.

// SBP-STUB id=STB-0001 plan=FEAT-2.1 tier=fast guards=yes returns=deny owner=WO-03 replace-by=medium
export function canReadBoard(user, board) {
  return false; // fails closed until real permission checks land
}

// SBP-STUB id=STB-0002 plan=FEAT-4.3 tier=fast guards=no returns=value owner=WO-03 replace-by=medium
export function suggestedPriority(task) {
  return 'normal'; // fixed default so the planner screen can render
}

export function summarize(items) {
  return items.slice(0, 3).map((i) => i.title).join(', ');
}
