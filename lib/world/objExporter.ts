import * as THREE from 'three';

/**
 * Minimal dependency-free Wavefront .OBJ exporter for bringing the untextured
 * monochrome geometry directly into Blender for sculpting, baking, or refinement.
 */
export function exportObjectToObj(root: THREE.Object3D, objectFilterName?: string): string {
  root.updateMatrixWorld(true);
  const lines: string[] = [
    '# Calusa Coast — Monochrome Open-World Geometry Export',
    '# Units: meters, Right-handed Y-up (import in Blender with Forward: -Z, Up: Y)',
    '',
  ];

  let vertexOffset = 1;
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const normMat = new THREE.Matrix3();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (!obj.visible) return;
    if (obj.material instanceof THREE.ShadowMaterial) return;
    if (objectFilterName && !obj.name.includes(objectFilterName)) return;

    const geo = obj.geometry;
    const posAttr = geo.getAttribute('position');
    if (!posAttr) return;
    const normAttr = geo.getAttribute('normal');
    const index = geo.index;

    lines.push(`o ${obj.name || 'mesh'}`);
    normMat.getNormalMatrix(obj.matrixWorld);

    for (let i = 0; i < posAttr.count; i++) {
      v.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i)).applyMatrix4(obj.matrixWorld);
      lines.push(`v ${v.x.toFixed(3)} ${v.y.toFixed(3)} ${v.z.toFixed(3)}`);
    }

    if (normAttr) {
      for (let i = 0; i < normAttr.count; i++) {
        n.set(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i)).applyMatrix3(normMat).normalize();
        lines.push(`vn ${n.x.toFixed(3)} ${n.y.toFixed(3)} ${n.z.toFixed(3)}`);
      }
    }

    if (index) {
      for (let i = 0; i < index.count; i += 3) {
        const a = index.getX(i) + vertexOffset;
        const b = index.getX(i + 1) + vertexOffset;
        const c = index.getX(i + 2) + vertexOffset;
        if (normAttr) {
          lines.push(`f ${a}//${a} ${b}//${b} ${c}//${c}`);
        } else {
          lines.push(`f ${a} ${b} ${c}`);
        }
      }
    } else {
      for (let i = 0; i < posAttr.count; i += 3) {
        const a = i + vertexOffset;
        const b = i + 1 + vertexOffset;
        const c = i + 2 + vertexOffset;
        if (normAttr) {
          lines.push(`f ${a}//${a} ${b}//${b} ${c}//${c}`);
        } else {
          lines.push(`f ${a} ${b} ${c}`);
        }
      }
    }

    vertexOffset += posAttr.count;
    lines.push('');
  });

  return lines.join('\n');
}

export function triggerTextDownload(content: string, filename: string, mimeType = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
