// Tekerlek parçalarını bulur: wheel/tyre/rim materyalli mesh'lerin
// kök-frame bbox merkezlerini yazdırıp 4 kümeye ayırır.
// Kullanım: node scripts/inspect-wheels.mjs public/models/dosya.glb
import { readFileSync } from 'node:fs'
import { Matrix4, Vector3, Quaternion, Box3 } from 'three'

const buf = readFileSync(process.argv[2])
const jsonLen = buf.readUInt32LE(12)
const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen))

console.log('--- Tüm materyaller ---')
;(json.materials ?? []).forEach((m, i) => console.log(`${i}: ${m.name}`))

function nodeMatrix(node) {
  const m = new Matrix4()
  if (node.matrix) return m.fromArray(node.matrix)
  return m.compose(
    new Vector3(...(node.translation ?? [0, 0, 0])),
    new Quaternion(...(node.rotation ?? [0, 0, 0, 1])),
    new Vector3(...(node.scale ?? [1, 1, 1]))
  )
}

const WHEELISH = /wheel|tyre|tire|rim|brake|caliper/i
const parts = []

function walk(nodeIdx, parentM) {
  const node = json.nodes[nodeIdx]
  const m = parentM.clone().multiply(nodeMatrix(node))
  if (node.mesh != null) {
    for (const prim of json.meshes[node.mesh].primitives) {
      const acc = json.accessors[prim.attributes.POSITION]
      const mat = json.materials?.[prim.material]
      const tag = `${node.name ?? ''} | ${mat?.name ?? ''}`
      if (!WHEELISH.test(tag)) continue
      const box = new Box3()
      for (let i = 0; i < 8; i++) {
        box.expandByPoint(
          new Vector3(
            (i & 1 ? acc.max : acc.min)[0],
            (i & 2 ? acc.max : acc.min)[1],
            (i & 4 ? acc.max : acc.min)[2]
          ).applyMatrix4(m)
        )
      }
      const c = box.getCenter(new Vector3())
      const s = box.getSize(new Vector3())
      parts.push({ name: node.name, mat: mat?.name, c, s, box })
    }
  }
  for (const ch of node.children ?? []) walk(ch, m)
}

for (const n of json.scenes[json.scene ?? 0].nodes) walk(n, new Matrix4())

console.log(`\n--- Tekerlek benzeri parça sayısı: ${parts.length} ---`)

// x işareti (sol/sağ) ve z işareti (ön/arka) ile 4 küme
const clusters = { FL: [], FR: [], RL: [], RR: [] }
for (const p of parts) {
  const key = (p.c.z > 0 ? 'F' : 'R') + (p.c.x > 0 ? 'L' : 'R')
  clusters[key].push(p)
}
for (const [key, list] of Object.entries(clusters)) {
  if (!list.length) continue
  const avg = list.reduce((a, p) => a.add(p.c), new Vector3()).divideScalar(list.length)
  console.log(
    `\n${key}: ${list.length} parça, merkez ≈ (${avg.x.toFixed(4)}, ${avg.y.toFixed(4)}, ${avg.z.toFixed(4)})`
  )
  // rot-balans kontrolü: birleşik bbox merkezi gerçek göbek konumudur
  const union = new Box3()
  for (const p of list) union.union(p.box)
  const uc = union.getCenter(new Vector3())
  const us = union.getSize(new Vector3())
  console.log(
    `  union merkez: (${uc.x.toFixed(4)}, ${uc.y.toFixed(4)}, ${uc.z.toFixed(4)}) | boyut y×z: ${us.y.toFixed(4)}×${us.z.toFixed(4)} | ort.dan sapma y:${(uc.y - avg.y).toFixed(4)} z:${(uc.z - avg.z).toFixed(4)}`
  )
  const mats = [...new Set(list.map((p) => p.mat))]
  console.log('  materyaller:', mats.join(', '))
  const names = [...new Set(list.map((p) => p.name.replace(/\d+/g, '#')))].slice(0, 5)
  console.log('  isim kalıpları:', names.join(' | '))
}
