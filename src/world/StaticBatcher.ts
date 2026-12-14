import * as THREE from 'three';
import { mergeBufferGeometries } from '../assets/environment/pixelCanvas';

interface BatchBucket {
  material: THREE.Material;
  castShadow: boolean;
  receiveShadow: boolean;
  renderOrder: number;
  geometries: THREE.BufferGeometry[];
  sourceGeometries: THREE.BufferGeometry[];
}

/**
 * Normalizes and bakes a mesh's transform relative to `rootGroup` into a cloned
 * geometry so shared AssetManager geometries are never mutated or prematurely disposed.
 */
function bakeRelativeGeometry(
  mesh: THREE.Mesh,
  relMatrix: THREE.Matrix4
): THREE.BufferGeometry {
  const clone = mesh.geometry.clone();

  // Normalize vertex attributes to [position, normal, uv] before merging
  const keepAttrs = new Set(['position', 'normal', 'uv']);
  for (const attrName of Object.keys(clone.attributes)) {
    if (!keepAttrs.has(attrName)) {
      clone.deleteAttribute(attrName);
    }
  }

  if (!clone.attributes.normal) {
    clone.computeVertexNormals();
  }
  if (!clone.attributes.uv) {
    const count = clone.attributes.position.count;
    clone.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }

  clone.applyMatrix4(relMatrix);

  // If transform has negative determinant (mirrored scale), flip triangle winding
  if (relMatrix.determinant() < 0 && clone.index) {
    const idx = clone.index;
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1);
      const c = idx.getX(i + 2);
      idx.setX(i + 1, c);
      idx.setX(i + 2, b);
    }
    idx.needsUpdate = true;
  }

  return clone;
}

/**
 * Merges static single-material child meshes under `rootGroup` into batched
 * per-material meshes while preserving PointLights, InstancedMeshes, excluded
 * animated objects (e.g. forge fire / locked barriers), shadow flags, and renderOrder.
 */
export function batchStaticMeshes(
  rootGroup: THREE.Group,
  disposables: THREE.BufferGeometry[],
  exclude: Set<THREE.Object3D> = new Set()
): void {
  rootGroup.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();

  const buckets = new Map<string, BatchBucket>();
  const removableMeshes: THREE.Mesh[] = [];
  const preservedNodes: THREE.Object3D[] = [];
  const nodeWorldMatrices = new Map<THREE.Object3D, THREE.Matrix4>();

  const isExcludedBranch = (obj: THREE.Object3D): boolean => {
    let curr: THREE.Object3D | null = obj;
    while (curr && curr !== rootGroup) {
      if (exclude.has(curr)) return true;
      curr = curr.parent;
    }
    return false;
  };

  rootGroup.traverse((obj) => {
    if (obj === rootGroup) return;

    if (obj instanceof THREE.Light || obj instanceof THREE.InstancedMesh || exclude.has(obj)) {
      preservedNodes.push(obj);
      nodeWorldMatrices.set(obj, new THREE.Matrix4().multiplyMatrices(invRoot, obj.matrixWorld));
      return;
    }

    if (isExcludedBranch(obj)) return;

    if (obj instanceof THREE.Mesh) {
      if (Array.isArray(obj.material)) {
        preservedNodes.push(obj);
        nodeWorldMatrices.set(obj, new THREE.Matrix4().multiplyMatrices(invRoot, obj.matrixWorld));
        return;
      }

      const relMatrix = new THREE.Matrix4().multiplyMatrices(invRoot, obj.matrixWorld);
      const mat = obj.material;
      const key = `${mat.uuid}|${obj.castShadow ? 1 : 0}|${obj.receiveShadow ? 1 : 0}|${obj.renderOrder}`;

      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = {
          material: mat,
          castShadow: obj.castShadow,
          receiveShadow: obj.receiveShadow,
          renderOrder: obj.renderOrder,
          geometries: [],
          sourceGeometries: [],
        };
        buckets.set(key, bucket);
      }

      bucket.geometries.push(bakeRelativeGeometry(obj, relMatrix));
      bucket.sourceGeometries.push(obj.geometry);
      removableMeshes.push(obj);
    }
  });

  if (removableMeshes.length === 0) return;

  // Re-attach preserved nodes (PointLights, animated fireMesh, barriers) directly to rootGroup
  for (const node of preservedNodes) {
    const rel = nodeWorldMatrices.get(node);
    if (!rel) continue;
    if (node.parent && node.parent !== rootGroup) {
      rootGroup.add(node);
      rel.decompose(node.position, node.quaternion, node.scale);
    }
  }

  // Clear old static sub-groups/meshes cleanly while keeping preserved nodes attached
  const toRemove = rootGroup.children.filter((c) => !preservedNodes.includes(c));
  for (const child of toRemove) {
    rootGroup.remove(child);
  }

  // Create one batched Mesh per material/shadow/renderOrder bucket
  let batchIdx = 0;
  for (const bucket of buckets.values()) {
    const mergedGeo = mergeBufferGeometries(bucket.geometries);
    disposables.push(mergedGeo);
    const mergedMesh = new THREE.Mesh(mergedGeo, bucket.material);
    mergedMesh.name = `${rootGroup.name}_Batch_${batchIdx++}`;
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    mergedMesh.renderOrder = bucket.renderOrder;
    mergedMesh.userData.sourceGeometries = bucket.sourceGeometries;
    rootGroup.add(mergedMesh);
  }
}
