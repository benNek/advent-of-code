import getLines from "../../../helpers/readFile.ts";
import {getHashKey, TWO_DIMENSIONAL_MOVEMENTS} from "../../../helpers/maps.ts";

const SHELTER = 'S';
const ROBOT = '@'
const WALL = '#'
const GROUP_SIZE = 3

type Maze = {
    size: number;
    shelter: number;
    move: number[][];
    cameFrom: number[][][];
}

type Lookup = {
    robots: number[];
    multipliers: number[];
    distance: Int32Array;
}

const puzzles = (await getLines()).join("\n").trim().split("\n\n").map(block => block.split("\n"))

let answer = 1
for (const puzzle of puzzles) {
    const mazes: Array<Maze> = []

    for (let currY = 0; currY < puzzle.length; currY++) {
        for (let currX = 0; currX < puzzle[currY].length; currX++) {
            if (puzzle[currY][currX] === ROBOT) {
                mazes.push(readMaze(puzzle, currX, currY))
            }
        }
    }

    answer *= fewestBroadcasts(mazes)
}

console.log(answer)

function fewestBroadcasts(mazes: Array<Maze>): number {
    const lookups = buildLookups(mazes)
    const start = mazes.map(() => 0)

    const estimate = (tiles: number[]) => {
        let most = 0
        for (const {robots, multipliers, distance} of lookups) {
            const index = robots.reduce((sum, robot, i) => sum + tiles[robot] * multipliers[i], 0)
            if (distance[index] === -1) return Infinity
            most = Math.max(most, distance[index])
        }
        return most
    }

    const queue: Array<Array<number[]>> = []
    const instructionsSoFar = new Map<string, number>([[start.join(","), 0]])
    queue[estimate(start)] = [start]

    for (let total = 0; total < queue.length; total++) {
        const states = queue[total] ?? []

        while (states.length > 0) {
            const tiles = states.pop()!
            const instructions = instructionsSoFar.get(tiles.join(","))!

            if (instructions + estimate(tiles) !== total) continue // found a quicker way here already

            if (tiles.every((tile, robot) => tile === mazes[robot].shelter)) {
                return instructions
            }

            for (let direction = 0; direction < TWO_DIMENSIONAL_MOVEMENTS.length; direction++) {
                const next = tiles.map((tile, robot) => mazes[robot].move[direction][tile])
                const key = next.join(",")
                const remaining = estimate(next)

                if (remaining === Infinity) continue
                if ((instructionsSoFar.get(key) ?? Infinity) <= instructions + 1) continue

                instructionsSoFar.set(key, instructions + 1)
                ;(queue[instructions + 1 + remaining] ??= []).push(next)
            }
        }
    }

    throw new Error("Robots can never all be in shelters at once")
}

function buildLookups(mazes: Array<Maze>): Array<Lookup> {
    const lookups: Array<Lookup> = []

    for (const robots of pickGroups(mazes.length, Math.min(GROUP_SIZE, mazes.length))) {
        const multipliers: number[] = []
        let combinations = 1
        for (const robot of robots) {
            multipliers.push(combinations)
            combinations *= mazes[robot].size
        }

        const distance = new Int32Array(combinations).fill(-1)
        const goal = robots.reduce((sum, robot, i) => sum + mazes[robot].shelter * multipliers[i], 0)
        distance[goal] = 0
        let current = [goal]

        for (let steps = 1; current.length > 0; steps++) {
            const next: number[] = []

            for (const index of current) {
                for (let direction = 0; direction < TWO_DIMENSIONAL_MOVEMENTS.length; direction++) {
                    // Every combination of tiles the group could have come from
                    let previous = [0]
                    robots.forEach((robot, i) => {
                        const tile = Math.floor(index / multipliers[i]) % mazes[robot].size
                        previous = previous.flatMap(sum => mazes[robot].cameFrom[direction][tile].map(from => sum + from * multipliers[i]))
                    })

                    for (const before of previous) {
                        if (distance[before] === -1) {
                            distance[before] = steps
                            next.push(before)
                        }
                    }
                }
            }

            current = next
        }

        lookups.push({robots, multipliers, distance})
    }

    return lookups
}

function pickGroups(count: number, size: number, from = 0): number[][] {
    if (size === 0) return [[]]

    const groups: number[][] = []
    for (let robot = from; robot < count; robot++) {
        for (const rest of pickGroups(count, size - 1, robot + 1)) {
            groups.push([robot, ...rest])
        }
    }
    return groups
}

function readMaze(map: string[], startX: number, startY: number): Maze {
    const tileIds = new Map<string, number>([[getHashKey(startX, startY), 0]])
    const tiles = [{x: startX, y: startY}]

    for (const {x, y} of tiles) {
        for (const [xOffset, yOffset] of TWO_DIMENSIONAL_MOVEMENTS) {
            const key = getHashKey(x + xOffset, y + yOffset)
            const cell = map[y + yOffset]?.[x + xOffset]
            if (cell !== undefined && cell !== WALL && !tileIds.has(key)) {
                tileIds.set(key, tiles.length)
                tiles.push({x: x + xOffset, y: y + yOffset})
            }
        }
    }

    const move = TWO_DIMENSIONAL_MOVEMENTS.map(([xOffset, yOffset]) =>
        tiles.map(({x, y}, id) => tileIds.get(getHashKey(x + xOffset, y + yOffset)) ?? id) // blocked by a wall: stay
    )

    const cameFrom = move.map(destinations => {
        const sources: number[][] = tiles.map(() => [])
        destinations.forEach((to, from) => sources[to].push(from))
        return sources
    })

    return {
        size: tiles.length,
        shelter: tiles.findIndex(({x, y}) => map[y][x] === SHELTER),
        move,
        cameFrom,
    }
}
