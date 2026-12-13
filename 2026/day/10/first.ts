import getLines from "../../../helpers/readFile.ts";
import {getHashKey, Point, TWO_DIMENSIONAL_MOVEMENTS} from "../../../helpers/maps.ts";

const SHELTER = 'S';
const ROBOT = '@'
const WALL = '#'

const puzzles = (await getLines()).join("\n").trim().split("\n\n").map(block => block.split("\n"))

let answer = 1
for (const puzzle of puzzles) {
    const robots: Array<Point> = [];
    const shelters: Array<Point> = []

    for (let currY = 0; currY < puzzle.length; currY++) {
        for (let currX = 0; currX < puzzle[currY].length; currX++) {
            if (puzzle[currY][currX] === ROBOT) {
                robots.push({x: currX, y: currY})
            } else if (puzzle[currY][currX] === SHELTER) {
                shelters.push({x: currX, y: currY})
            }
        }
    }

    const distances: number[][] = []
    for (const robot of robots) {
        const reached = bfs(puzzle, robot)
        distances.push(shelters.map(shelter => reached[getHashKey(shelter.x, shelter.y)] ?? Infinity))
    }

    answer *= cheapestAssignment(distances, 0, new Set())
}

console.log(answer)

function bfs(map: string[], start: Point): Record<string, number> {
    const queue = [start]

    const steps: Record<string, number> = {}
    steps[getHashKey(start.x, start.y)] = 0

    while (queue.length > 0) {
        const {x, y} = queue.shift()!
        const currentSteps = steps[getHashKey(x, y)]

        for (const [xOffset, yOffset] of TWO_DIMENSIONAL_MOVEMENTS) {
            const nextX = x + xOffset;
            const nextY = y + yOffset;

            const cell = map[nextY]?.[nextX]
            const key = getHashKey(nextX, nextY)
            if (cell !== undefined && cell !== WALL && steps[key] === undefined) {
                steps[key] = currentSteps + 1
                queue.push({x: nextX, y: nextY})
            }
        }
    }

    return steps
}

function cheapestAssignment(distances: number[][], robot: number, usedShelters: Set<number>): number {
    if (robot === distances.length) {
        return 0
    }

    let best = Infinity
    for (let shelter = 0; shelter < distances[robot].length; shelter++) {
        if (usedShelters.has(shelter) || distances[robot][shelter] === Infinity) {
            continue
        }

        usedShelters.add(shelter)
        best = Math.min(best, distances[robot][shelter] + cheapestAssignment(distances, robot + 1, usedShelters))
        usedShelters.delete(shelter)
    }

    return best
}
