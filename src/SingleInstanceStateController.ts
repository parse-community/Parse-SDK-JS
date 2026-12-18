import * as ObjectStateMutations from "./ObjectStateMutations";

import type { Op } from "./ParseOp";
import type ParseObject from "./ParseObject";
import type {
  AttributeMap,
  ObjectCache,
  OpsMap,
  State,
} from "./ObjectStateMutations";

// Use Object.create(null) to create an object without prototype chain
// This prevents prototype pollution attacks
let objectState: Record<string, Record<string, State>> = Object.create(null);

export function getState(obj: ParseObject): State | null {
  const classData = objectState[obj.className];
  if (classData) {
    return classData[obj.id!] || null;
  }
  return null;
}

export function initializeState(obj: ParseObject, initial?: State): State {
  let state = getState(obj);
  if (state) {
    return state;
  }
  if (!objectState[obj.className]) {
    // Use Object.create(null) for nested objects too
    objectState[obj.className] = Object.create(null);
  }
  if (!initial) {
    initial = ObjectStateMutations.defaultState();
  }
  state = objectState[obj.className][obj.id!] = initial;
  return state;
}

export function removeState(obj: ParseObject): State | null {
  const state = getState(obj);
  if (state === null) {
    return null;
  }
  delete objectState[obj.className][obj.id!];
  return state;
}

export function getServerData(obj: ParseObject): AttributeMap {
  const state = getState(obj);
  if (state) {
    return state.serverData;
  }
  return {};
}

export function setServerData(obj: ParseObject, attributes: AttributeMap) {
  const serverData = initializeState(obj).serverData;
  ObjectStateMutations.setServerData(serverData, attributes);
}

export function getPendingOps(obj: ParseObject): OpsMap[] {
  const state = getState(obj);
  if (state) {
    return state.pendingOps;
  }
  return [{}];
}

export function setPendingOp(obj: ParseObject, attr: string, op?: Op) {
  const pendingOps = initializeState(obj).pendingOps;
  ObjectStateMutations.setPendingOp(pendingOps, attr, op);
}

export function pushPendingState(obj: ParseObject) {
  const pendingOps = initializeState(obj).pendingOps;
  ObjectStateMutations.pushPendingState(pendingOps);
}

export function popPendingState(obj: ParseObject): OpsMap {
  const pendingOps = initializeState(obj).pendingOps;
  return ObjectStateMutations.popPendingState(pendingOps);
}

export function mergeFirstPendingState(obj: ParseObject) {
  const pendingOps = getPendingOps(obj);
  ObjectStateMutations.mergeFirstPendingState(pendingOps);
}

export function getObjectCache(obj: ParseObject): ObjectCache {
  const state = getState(obj);
  if (state) {
    return state.objectCache;
  }
  return {};
}

export function estimateAttribute(obj: ParseObject, attr: string): any {
  const serverData = getServerData(obj);
  const pendingOps = getPendingOps(obj);
  return ObjectStateMutations.estimateAttribute(
    serverData,
    pendingOps,
    obj,
    attr
  );
}

export function estimateAttributes(obj: ParseObject): AttributeMap {
  const serverData = getServerData(obj);
  const pendingOps = getPendingOps(obj);
  return ObjectStateMutations.estimateAttributes(serverData, pendingOps, obj);
}

export function commitServerChanges(
  obj: ParseObject,
  changes: AttributeMap,
  dotNotation?: boolean
) {
  const state = initializeState(obj);
  ObjectStateMutations.commitServerChanges(
    state.serverData,
    state.objectCache,
    changes,
    dotNotation
  );
}

export function enqueueTask(
  obj: ParseObject,
  task: () => Promise<any>
): Promise<void> {
  const state = initializeState(obj);
  return state.tasks.enqueue(task);
}

export function clearAllState() {
  objectState = Object.create(null);
}

export function duplicateState(source: { id: string }, dest: { id: string }) {
  dest.id = source.id;
}
