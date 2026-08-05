// GLB dosyasının bounding box'ını, node adlarını ve dönüşümlerini yazdırır.
// Kullanım: node scripts/inspect-glb.mjs public/models/dosya.glb
import { readFileSync } from 'node:fs'
import { Matrix4, Vector3, Quaternion } from 'three'

const path = process.argv[2]
const buf = readFileSync(path)

const magic = buf.toString('ascii', 0, 4)
if (magic !== 'glTF') throw new Error('GLB değil')
const jsonLen = buf.readUInt32LE(12)
const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen))

const min = new Vector3(Infinity, Infinity, Infinity)
const max = new Vector3(-Infinity, -Infinity, -Infinity)

function nodeMatrix(node) {
  const m = new Matrix4()
  if (node.matrix) return m.fromArray(node.matrix)
  const t = node.translation ?? [0, 0, 0]
  const r = node.rotation ?? [0, 0, 0, 1]
  const s = node.scale ?? [1, 1, 1]
  return m.compose(
    new Vector3(...t),
    new Quaternion(...r),
    new Vector3(...s)
  )
}

function walk(nodeIdx, parentM, depth) {
  const node = json.nodes[nodeIdx]
  const m = parentM.clone().multiply(nodeMatrix(node))
  if (depth <= 2) {
    const s = new Vector3().setFromMatrixScale(m)
    console.log(
      `${'  '.repeat(depth)}- ${node.name ?? '(isimsiz)'}${node.mesh != null ? ' [mesh]' : ''} scale≈${s.x.toFixed(3)}`
    )
  }
  if (node.mesh != null) {
    for (const prim of json.meshes[node.mesh].primitives) {
      const acc = json.accessors[prim.attributes.POSITION]
      if (!acc.min || !acc.max) continue
      // 8 köşeyi dünya matrisiyle çevirip global bounds'a ekle
      for (let i = 0; i < 8; i++) {
        const corner = new Vector3(
          (i & 1 ? acc.max : acc.min)[0],
          (i & 2 ? acc.max : acc.min)[1],
          (i & 4 ? acc.max : acc.min)[2]
        ).applyMatrix4(m)
        min.min(corner)
        max.max(corner)
      }
    }
  }
  for (const c of node.children ?? []) walk(c, m, depth + 1)
}

const scene = json.scenes[json.scene ?? 0]
console.log('--- Node ağacı (ilk 3 seviye) ---')
for (const n of scene.nodes) walk(n, new Matrix4(), 0)

const size = new Vector3().subVectors(max, min)
const center = new Vector3().addVectors(min, max).multiplyScalar(0.5)
console.log('\n--- Bounds ---')
console.log('min   :', min.toArray().map((v) => v.toFixed(3)).join(', '))
console.log('max   :', max.toArray().map((v) => v.toFixed(3)).join(', '))
console.log('boyut :', size.toArray().map((v) => v.toFixed(3)).join(', '))
console.log('merkez:', center.toArray().map((v) => v.toFixed(3)).join(', '))

const wheelish = (json.nodes ?? [])
  .map((n) => n.name)
  .filter((n) => n && /wheel|tyre|tire|rim|jant|teker/i.test(n))
console.log('\nTekerlek benzeri node adları:', wheelish.length ? wheelish : 'yok')
console.log('Materyal sayısı:', (json.materials ?? []).length, '| Doku sayısı:', (json.textures ?? []).length)
