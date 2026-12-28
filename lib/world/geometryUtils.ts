import * as THREE from 'three';

/**
 * Collects procedural 3D sub-geometries and merges them into a single
 * non-indexed BufferGeometry containing only `position` and `normal` attributes.
 * This yields crisp flat/smooth architectural silhouettes at very low draw calls
 * and allows clean single-material monochrome clay rendering & OBJ export.
 */
export class PartCollector {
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

  addGeometry(
    geo: THREE.BufferGeometry,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    sx = 1,
    sy = 1,
    sz = 1,
    shade = 1.0
  ): void {
    this._pos.set(x, y, z);
    this._euler.set(rx, ry, rz);
    this._quat.setFromEuler(this._euler);
    this._scale.set(sx, sy, sz);
    this._mat.compose(this._pos, this._quat, this._scale);
    this.addGeometryMatrix(geo, this._mat, shade);
  }

  addGeometryMatrix(geo: THREE.BufferGeometry, matrix: THREE.Matrix4, shade = 1.0): void {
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

      // Rich achromatic vertical & underside AO falloff baked into vertex colors
      const undersideAo = this._n.y < -0.2 ? 0.62 : 1.0;
      const groundAo = this._v.y < 1.6 ? 0.78 + Math.max(0, this._v.y / 1.6) * 0.22 : 1.0;
      const c = Math.max(0.14, Math.min(1.06, shade * undersideAo * groundAo));
      this.colors.push(c, c, c);
    }

    if (src !== geo) src.dispose();
  }

  /**
   * Adds a box anchored at bottom-center (y is the bottom face) for clean ground seating.
   */
  addBoxBottom(w: number, h: number, d: number, x = 0, y = 0, z = 0, ry = 0, shade = 1.0): void {
    const g = new THREE.BoxGeometry(w, h, d);
    this.addGeometry(g, x, y + h * 0.5, z, 0, ry, 0, 1, 1, 1, shade);
    g.dispose();
  }

  /**
   * Adds a box centered at (x, y, z).
   */
  addBox(w: number, h: number, d: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, shade = 1.0): void {
    const g = new THREE.BoxGeometry(w, h, d);
    this.addGeometry(g, x, y, z, rx, ry, rz, 1, 1, 1, shade);
    g.dispose();
  }

  /**
   * Adds a cylinder anchored at bottom-center.
   */
  addCylBottom(
    rt: number,
    rb: number,
    h: number,
    segs: number,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    shade = 1.0
  ): void {
    const g = new THREE.CylinderGeometry(rt, rb, h, segs);
    this.addGeometry(g, x, y + h * 0.5, z, rx, ry, rz, 1, 1, 1, shade);
    g.dispose();
  }

  /**
   * Adds a cylinder centered at (x, y, z).
   */
  addCyl(
    rt: number,
    rb: number,
    h: number,
    segs: number,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    shade = 1.0
  ): void {
    const g = new THREE.CylinderGeometry(rt, rb, h, segs);
    this.addGeometry(g, x, y, z, rx, ry, rz, 1, 1, 1, shade);
    g.dispose();
  }

  /**
   * Adds a hipped roof over rectangle (w x d) with base at y, peak height h, ridge ratio.
   */
  addHippedRoof(w: number, d: number, h: number, x = 0, y = 0, z = 0, ry = 0, addTileRibs = true): void {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const isWide = w >= d;
    const ridgeHalf = isWide ? Math.max(0.2, (w - d) * 0.42) : Math.max(0.2, (d - w) * 0.42);

    const p0: [number, number, number] = [-hw, 0, -hd];
    const p1: [number, number, number] = [hw, 0, -hd];
    const p2: [number, number, number] = [hw, 0, hd];
    const p3: [number, number, number] = [-hw, 0, hd];

    const r0: [number, number, number] = isWide ? [-ridgeHalf, h, 0] : [0, h, -ridgeHalf];
    const r1: [number, number, number] = isWide ? [ridgeHalf, h, 0] : [0, h, ridgeHalf];

    const verts: number[] = [];
    const pushTri = (a: [number, number, number], b: [number, number, number], c: [number, number, number]) => {
      verts.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    };

    if (isWide) {
      // North slope (-Z)
      pushTri(p1, p0, r0);
      pushTri(p1, r0, r1);
      // South slope (+Z)
      pushTri(p3, p2, r1);
      pushTri(p3, r1, r0);
      // West hip (-X)
      pushTri(p0, p3, r0);
      // East hip (+X)
      pushTri(p2, p1, r1);
    } else {
      // West slope (-X)
      pushTri(p0, p3, r1);
      pushTri(p0, r1, r0);
      // East slope (+X)
      pushTri(p2, p1, r0);
      pushTri(p2, r0, r1);
      // North hip (-Z)
      pushTri(p1, p0, r0);
      // South hip (+Z)
      pushTri(p3, p2, r1);
    }
    // Bottom soffit cap
    pushTri(p0, p1, p2);
    pushTri(p0, p2, p3);

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.computeVertexNormals();
    this.addGeometry(g, x, y, z, 0, ry, 0);
    g.dispose();

    // Fascia eave trim slab
    this.addBox(w + 0.25, 0.24, d + 0.25, x, y - 0.1, z, 0, ry, 0);

    // Ridge cap bar
    if (isWide) {
      this.addBox(ridgeHalf * 2 + 0.2, 0.22, 0.26, x, y + h, z, 0, ry, 0);
    } else {
      this.addBox(0.26, 0.22, ridgeHalf * 2 + 0.2, x, y + h, z, 0, ry, 0);
    }

    // Subtle stepped horizontal tile-rib courses catching crisp monochrome sunlight
    if (addTileRibs && h > 1.2) {
      const cos = Math.cos(ry);
      const sin = Math.sin(ry);
      const steps = 4;
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const cw = lerpVal(w, isWide ? ridgeHalf * 2 + 0.4 : 0.4, t);
        const cd = lerpVal(d, isWide ? 0.4 : ridgeHalf * 2 + 0.4, t);
        const cy = y + h * t;
        // Local offset is zero so rotation is clean
        void cos;
        void sin;
        this.addBox(cw, 0.09, cd, x, cy, z, 0, ry, 0);
      }
    }
  }

  /**
   * Adds a gabled roof running along X (span w) with width d and peak height h.
   */
  addGabledRoof(w: number, d: number, h: number, x = 0, y = 0, z = 0, ry = 0): void {
    const shape = new THREE.Shape();
    const hd = d * 0.5;
    shape.moveTo(-hd, 0);
    shape.lineTo(hd, 0);
    shape.lineTo(0, h);
    shape.closePath();

    const ext = new THREE.ExtrudeGeometry(shape, {
      depth: w,
      bevelEnabled: false,
    });
    ext.translate(0, 0, -w * 0.5);
    ext.rotateY(Math.PI * 0.5);
    ext.computeVertexNormals();
    this.addGeometry(ext, x, y, z, 0, ry, 0);
    ext.dispose();

    // Fascia & ridge cap
    const slopeLen = Math.hypot(hd, h) + 0.45;
    const slopeAngle = Math.atan2(h, hd);
    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    const placeSlope = (side: number) => {
      const lz = side * hd * 0.5;
      const wx = x + lz * sin;
      const wz = z + lz * cos;
      this.addBox(w + 0.7, 0.22, slopeLen, wx, y + h * 0.5 + 0.08, wz, side * slopeAngle, ry, 0);
    };
    placeSlope(1);
    placeSlope(-1);
    this.addBox(w + 0.85, 0.24, 0.34, x, y + h + 0.16, z, 0, ry, 0);
  }

  addSegmentBox(
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    width: number,
    height: number,
    shade = 1.0
  ): void {
    const start = new THREE.Vector3(ax, ay, az);
    const end = new THREE.Vector3(bx, by, bz);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    if (len < 0.001) return;

    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(1, 0, 0),
      dir.normalize()
    );
    const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(len, height, width));
    const g = new THREE.BoxGeometry(1, 1, 1);
    this.addGeometryMatrix(g, mat, shade);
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

function lerpVal(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function buildRoadRibbon(
  points: [number, number][],
  width: number,
  yOffset: number,
  heightAt: (x: number, z: number) => number,
  thickness = 1.6
): THREE.BufferGeometry {
  // Sample 2D path first, then query terrain height at every dense vertex so roads hug hills!
  const curve2D = new THREE.CatmullRomCurve3(
    points.map(([px, pz]) => new THREE.Vector3(px, 0, pz))
  );
  const segs = Math.max(40, points.length * 24);
  const pts2D = curve2D.getPoints(segs);
  const pts = pts2D.map((p) => new THREE.Vector3(p.x, heightAt(p.x, p.z) + yOffset, p.z));
  const collector = new PartCollector();
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    collector.addSegmentBox(a.x, a.y - thickness * 0.5, a.z, b.x, b.y - thickness * 0.5, b.z, width, thickness, 0.96);
  }
  return collector.toBufferGeometry();
}
