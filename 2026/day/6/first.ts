import getLines from "../../../helpers/readFile.ts";

const lines = await getLines()

const adj: Record<string, Array<string>> = {};
for (const line of lines) {
    const split = line.split('-')

    const from = split[0]

    for (const to of split[1].split(',')) {
        connect(adj, from, to)
    }
}

const corners: Array<string> = []
for (const node of Object.entries(adj)) {
    const [light, neighbors] = node;
    if (neighbors.length === 2) {
        corners.push(light)
    }
}

const distances: Record<string, Record<string, number>> = {}
for (const corner of corners) {
    distances[corner] = bfs(adj, corner)
}

for (const node of Object.entries(distances[corners[0]])) {
    const [key, distance] = node;
    let found = true;
    for (const corner of corners) {
        if (distances[corner][key] !== distance) {
            found = false;
            break;
        }
    }

    if (found) {
        console.log(key)
    }
}

function connect(adj: Record<string, Array<string>>, from: string, to: string) {
    if (!adj[from]?.length) {
        adj[from] = []
    }

    if (!adj[to]?.length) {
        adj[to] = []
    }

    adj[from].push(to)
    adj[to].push(from)
}

function bfs(adj: Record<string, Array<string>>, start: string): Record<string, number> {
    const dist: Record<string, number> = {}
    const queue = [start]
    const visited: Record<string, boolean> = {};
    visited[start] = true
    dist[start] = 0

    while (queue.length > 0) {
        const node = queue.shift()!;
        const currDist = dist[node]

        for (const neighbor of adj[node]) {
            if (visited[neighbor]) continue

            dist[neighbor] = currDist + 1
            queue.push(neighbor)
            visited[neighbor] = true
        }
    }

    return dist;
}