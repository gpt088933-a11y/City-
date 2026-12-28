import * as THREE from 'three';
import type { ColorRGB } from './types';

/**
 * High-speed BufferGeometry collector supporting BOTH realistic multi-tone
 * NYC architectural palettes AND instant single-neutral-gray clay override!
 * Bakes subtle vertical & underside ambient occlusion into vertex colors so
 * skyscrapers, brownstones, bridges, and trees read with crisp Cycles-like depth.
 */
export class NycGeoBuilder {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];

  private readonly _mat = new THREE.Matrix4();
  private readonly _pos = new THREE.Vector3();
  private readonly _quat = new THREE.Quaternion();
  private readonly _euler = new THREE.Euler();
  private readonly _scale = new THREE.Vector3();
  private readonly _normalMat = new THREE.Matrix3();
  private readonly _v = new THREE.Vector3();
  private readonly _n = new THREE.Vector3();

  addGeo(
    geo: THREE.BufferGeometry,
    color: ColorRGB,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    sx = 1,
    sy = 1,
    sz = 1,
    aoBoost = 1.0
  ): void {
    this._pos.set(x, y, z);
    this._euler.set(rx, ry, rz);
    this._quat.setFromEuler(this._euler);
    this._scale.set(sx, sy, sz);
    this._mat.compose(this._pos, this._quat, this._scale);
    this.addGeoMatrix(geo, this._mat, color, aoBoost);
  }

  addGeoMatrix(geo: THREE.BufferGeometry, matrix: THREE.Matrix4, color: ColorRGB, aoBoost = 1.0): void {
    const src = geo.index ? geo.toNonIndexed() : geo;
    if (!src.getAttribute('normal')) {
      src.computeVertexNormals();
    }
    const posAttr = src.getAttribute('position');
    const normAttr = src.getAttribute('normal');
    if (!posAttr || !normAttr) {
      if (src !== geo) src.dispose();
      return;
    }

    this._normalMat.getNormalMatrix(matrix);
    const count = posAttr.count;
    for (let i = 0; i < count; i++) {
      this._v.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i)).applyMatrix4(matrix);
      this.positions.push(this._v.x, this._v.y, this._v.z);

      this._n.set(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i)).applyMatrix3(this._normalMat).normalize();
      this.normals.push(this._n.x, this._n.y, this._n.z);

      const underAo = this._n.y < -0.25 ? 0.72 : 1.0;
      const baseAo = this._v.y < 7.0 && this._v.y >= 4.0 ? 0.88 + ((this._v.y - 4.0) / 3.0) * 0.12 : 1.0;
      const k = Math.max(0.2, Math.min(1.25, aoBoost * underAo * baseAo));
      this.colors.push(
        Math.min(1.0, color.r * k),
        Math.min(1.0, color.g * k),
        Math.min(1.0, color.b * k)
      );
    }

    if (src !== geo) src.dispose();
  }

  addBoxBottom(w: number, h: number, d: number, color: ColorRGB, x = 0, y = 0, z = 0, ry = 0, ao = 1.0): void {
    const g = new THREE.BoxGeometry(w, h, d);
    this.addGeo(g, color, x, y + h * 0.5, z, 0, ry, 0, 1, 1, 1, ao);
    g.dispose();
  }

  addBox(w: number, h: number, d: number, color: ColorRGB, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, ao = 1.0): void {
    const g = new THREE.BoxGeometry(w, h, d);
    this.addGeo(g, color, x, y, z, rx, ry, rz, 1, 1, 1, ao);
    g.dispose();
  }

  addCylBottom(
    rt: number,
    rb: number,
    h: number,
    segs: number,
    color: ColorRGB,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    ao = 1.0
  ): void {
    const g = new THREE.CylinderGeometry(rt, rb, h, segs);
    this.addGeo(g, color, x, y + h * 0.5, z, rx, ry, rz, 1, 1, 1, ao);
    g.dispose();
  }

  addCyl(
    rt: number,
    rb: number,
    h: number,
    segs: number,
    color: ColorRGB,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    ao = 1.0
  ): void {
    const g = new THREE.CylinderGeometry(rt, rb, h, segs);
    this.addGeo(g, color, x, y, z, rx, ry, rz, 1, 1, 1, ao);
    g.dispose();
  }

  addSegment(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    width: number,
    height: number,
    color: ColorRGB,
    ao = 1.0
  ): void {
    const s = new THREE.Vector3(ax, ay, az);
    const e = new THREE.Vector3(bx, by, bz);
    const dir = new THREE.Vector3().subVectors(e, s);
    const len = dir.length();
    if (len < 0.01) return;
    const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.normalize());
    const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(len, height, width));
    const g = new THREE.BoxGeometry(1, 1, 1);
    this.addGeoMatrix(g, mat, color, ao);
    g.dispose();
  }

  addTube(
    points: THREE.Vector3[],
    radius: number,
    tubularSegs: number,
    radialSegs: number,
    color: ColorRGB,
    ao = 1.0
  ): void {
    const curve = new THREE.CatmullRomCurve3(points);
    const g = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);
    this.addGeo(g, color, 0, 0, 0, 0, 0, 0, 1, 1, 1, ao);
    g.dispose();
  }

  get vertexCount(): number {
    return this.positions.length / 3;
  }

  toBufferGeometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }
}

export function shadeColor(base: ColorRGB, factor: number): ColorRGB {
  return {
    r: Math.max(0, Math.min(1, base.r * factor)),
    g: Math.max(0, Math.min(1, base.g * factor)),
    b: Math.max(0, Math.min(1, base.b * factor)),
  };
}
