import getLines from "../../../helpers/readFile.ts";

const KNOWN_POSITION_REGEX = /(.+) is at (\d+),(\d+)/
const OFFSET_POSITION_REGEX = /(.+) is (.\d+),(.\d+) from (.+)/
const BETWEEN_POSITION_REGEX = /(.+) is between (.+) and (.+)/

const TARGET = 'SHOVEL'

type Point = {
    x?: number,
    y?: number,
    xOffset?: number,
    yOffset?: number,
    dependencies: Array<string>
}

const points: Record<string, Point> = {}

const lines = await getLines();
for (const line of lines) {
    if (KNOWN_POSITION_REGEX.test(line)) {
        const match = KNOWN_POSITION_REGEX.exec(line)!
        const name = match.at(1)!
        const x = parseInt(match.at(2)!, 10)
        const y = parseInt(match.at(3)!, 10)
        points[name] = {
            x, y, dependencies: []
        }
    } else if (OFFSET_POSITION_REGEX.test(line)) {
        const match = OFFSET_POSITION_REGEX.exec(line)!
        const name = match.at(1)!
        const xOffset = parseInt(match.at(2)!, 10)
        const yOffset = parseInt(match.at(3)!, 10)
        const dependency = match.at(4)!

        points[name] = {
            xOffset, yOffset, dependencies: [dependency]
        }
    } else if (BETWEEN_POSITION_REGEX.test(line)) {
        const match = BETWEEN_POSITION_REGEX.exec(line)!
        const name = match.at(1)!
        const a = match.at(2)!
        const b = match.at(3)!

        points[name]= {
            dependencies: [a, b]
        }
    } else {
        console.error("Invalid line found", line)
    }
}

const [x, y] = coords(points, TARGET)
console.log(x + ',' + y)

function coords(points: Record<string, Point> , node: string): [number, number] {
    const point = points[node]
    if (point.x !== undefined && point.y !== undefined) {
        return [point.x, point.y]
    }

    if (point.xOffset !== undefined && point.yOffset !== undefined) {
        const [x, y] = coords(points, point.dependencies[0]!)
        return [x + point.xOffset!, y + point.yOffset!]
    }

    const [xA, yA] = coords(points, point.dependencies[0]!)
    const [xB, yB] = coords(points, point.dependencies[1]!)

    return [(xA + xB) / 2, (yA + yB) / 2]
}


