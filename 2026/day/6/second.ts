import getLines from "../../../helpers/readFile.ts";

type Point = [number, number]

const TARGETS: Record<string, Point> = {
    "1": [47, 30],
    "2": [29, 59],
    "3": [56, 35],
}
const QUERY = "2026"

const ORIENTATIONS: Array<(p: Point) => Point> = [
    ([x, y]) => [x, y],
    ([x, y]) => [-x, y],
    ([x, y]) => [x, -y],
    ([x, y]) => [-x, -y],
    ([x, y]) => [y, x],
    ([x, y]) => [-y, x],
    ([x, y]) => [y, -x],
    ([x, y]) => [-y, -x],
]

function buildGraph(lines: string[]): Record<string, Set<string>> {
    const adj: Record<string, Set<string>> = {}
    const connect = (a: string, b: string) => {
        (adj[a] ??= new Set()).add(b);
        (adj[b] ??= new Set()).add(a)
    }

    for (const raw of lines) {
        const line = raw.trim()
        if (!line) continue
        const [from, rest] = line.split('-')
        for (const to of rest.split(',')) {
            connect(from.trim(), to.trim())
        }
    }
    return adj
}

function bfs(adj: Record<string, Set<string>>, start: string): Record<string, number> {
    const dist: Record<string, number> = { [start]: 0 }
    const queue = [start]
    let head = 0

    while (head < queue.length) {
        const node = queue[head++]
        for (const neighbor of adj[node]) {
            if (neighbor in dist) continue
            dist[neighbor] = dist[node] + 1
            queue.push(neighbor)
        }
    }
    return dist
}

const lines = await getLines()
const adj = buildGraph(lines)
const corners = Object.keys(adj).filter(light => adj[light].size === 2)

const a = corners[0]
const distA = bfs(adj, a)
const side = Math.min(...corners.filter(c => c !== a).map(c => distA[c]))
const b = corners.find(c => c !== a && distA[c] === side)!
const distB = bfs(adj, b)

const local: Record<string, Point> = {}
for (const light of Object.keys(adj)) {
    const x = (distA[light] - distB[light] + side) / 2
    const y = (distA[light] + distB[light] - side) / 2
    local[light] = [x, y]
}

const anchors = Object.entries(TARGETS)
const [firstLight, firstTarget] = anchors[0]

for (const orient of ORIENTATIONS) {
    const [fx, fy] = orient(local[firstLight])
    const dx = firstTarget[0] - fx
    const dy = firstTarget[1] - fy

    const place = (light: string): Point => {
        const [x, y] = orient(local[light])
        return [x + dx, y + dy]
    }

    const fits = anchors.every(([light, [tx, ty]]) => {
        const [x, y] = place(light)
        return x === tx && y === ty
    })

    if (fits) console.log(place(QUERY))
}

