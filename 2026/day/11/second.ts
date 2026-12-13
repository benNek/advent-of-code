import getLines from "../../../helpers/readFile.ts";

const IF_REGEX = /(.+) if acc ([<>]) (-?\d+)/
const SHIFT_REGEX = /acc = acc \+ (-?\d+)/
const MIRROR_REGEX = /acc = (-?\d+) - acc/
const TARGET = 2026;

type Range = { from: number; to: number; count: number }

const lines = await getLines()

let ranges: Range[] = [{ from: -Infinity, to: Infinity, count: 1 }]

for (const line of lines) {
    if (!line) continue

    let operation = line
    let passFrom = -Infinity
    let passTo = Infinity

    if (IF_REGEX.test(line)) {
        const match = IF_REGEX.exec(line)!
        operation = match.at(1)!;
        const sign = match.at(2)!;
        const threshold = Number(match.at(3)!);

        if (sign === ">") {
            passFrom = threshold + 1
        } else {
            passTo = threshold - 1
        }
    }

    const next: Range[] = []
    for (const range of ranges) {
        const start = Math.max(range.from, passFrom)
        const end = Math.min(range.to, passTo)

        if (start > end) {
            next.push(range)
            continue
        }

        next.push(move(operation, start, end, range.count))
        if (range.from < start) {
            next.push({ from: range.from, to: start - 1, count: range.count })
        }
        if (end < range.to) {
            next.push({ from: end + 1, to: range.to, count: range.count })
        }
    }

    ranges = merge(next)
}

const answer = ranges.find(range => range.from <= TARGET && TARGET <= range.to)
console.log(answer?.count ?? 0)

function move(operation: string, from: number, to: number, count: number): Range {
    if (SHIFT_REGEX.test(operation)) {
        const c = Number(SHIFT_REGEX.exec(operation)!.at(1)!)
        return { from: from + c, to: to + c, count }
    }

    const c = Number(MIRROR_REGEX.exec(operation)!.at(1)!)
    return { from: c - to, to: c - from, count }
}

function merge(ranges: Range[]): Range[] {
    const changes = new Map<number, number>()
    for (const { from, to, count } of ranges) {
        changes.set(from, (changes.get(from) ?? 0) + count)
        changes.set(to + 1, (changes.get(to + 1) ?? 0) - count)
    }

    const points = [...changes.keys()]
        .filter(point => changes.get(point) !== 0)
        .sort((a, b) => a - b)

    const result: Range[] = []
    let count = 0
    for (let i = 0; i < points.length - 1; i++) {
        count += changes.get(points[i])!
        if (count !== 0) {
            result.push({ from: points[i], to: points[i + 1] - 1, count })
        }
    }

    return result
}
