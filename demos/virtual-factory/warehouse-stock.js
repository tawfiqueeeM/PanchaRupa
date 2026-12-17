export function warehouseRemainingStock(snapshot, isLive, policyKey, dispatchedKg = 0) {
  const policies = snapshot?.simulation?.policies;
  if (!isLive || snapshot?.overallStatus !== 'PASS' ||
      !policies || !Object.hasOwn(policies, policyKey)) return null;
  const closing = policies[policyKey]?.meanClosingInventoryKg;
  if (!Number.isFinite(closing) || closing < 0) return null;
  return Math.max(0, closing - dispatchedKg);
}
