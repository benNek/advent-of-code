import getLines from "../../../helpers/readFile.ts";

const KNOWN_POSITION_REGEX = /(.+) is at (\d+),(\d+)/
const OFFSET_POSITION_REGEX = /(.+) is (.\d+),(.\d+) from (.+)/
const BETWEEN_POSITION_REGEX = /(.+) is between (.+) and (.+)/

const TARGET = 'X'
const CONSTANT = 'CONSTANT'

type Equation = Map<string, number>

const xEquations: Array<Equation> = []
const yEquations: Array<Equation> = []

const lines = await getLines();
for (const line of lines) {
    if (KNOWN_POSITION_REGEX.test(line)) {
        const [, name, x, y] = KNOWN_POSITION_REGEX.exec(line)!
        xEquations.push(new Map([[name!, 1], [CONSTANT, Number(x)]]))
        yEquations.push(new Map([[name!, 1], [CONSTANT, Number(y)]]))
    } else if (OFFSET_POSITION_REGEX.test(line)) {
        const [, name, xOffset, yOffset, dependency] = OFFSET_POSITION_REGEX.exec(line)!
        xEquations.push(new Map([[name!, 1], [dependency!, -1], [CONSTANT, Number(xOffset)]]))
        yEquations.push(new Map([[name!, 1], [dependency!, -1], [CONSTANT, Number(yOffset)]]))
    } else if (BETWEEN_POSITION_REGEX.test(line)) {
        const [, name, a, b] = BETWEEN_POSITION_REGEX.exec(line)!
        xEquations.push(new Map([[name!, 2], [a!, -1], [b!, -1]]))
        yEquations.push(new Map([[name!, 2], [a!, -1], [b!, -1]]))
    } else if (line.trim()) {
        console.error("Invalid line found", line)
    }
}

console.log(solve(xEquations) + ',' + solve(yEquations))

function solve(equations: Array<Equation>): number {
    const solved = new Map<string, Equation>()

    for (const equation of equations) {
        for (const [name, known] of solved) {
            const factor = equation.get(name)
            if (factor) subtract(equation, known, factor)
        }

        const name = [...equation.keys()].find(key => key !== CONSTANT)
        if (!name) continue

        const coefficient = equation.get(name)!
        for (const [key, value] of equation) equation.set(key, value / coefficient)

        for (const known of solved.values()) {
            const factor = known.get(name)
            if (factor) subtract(known, equation, factor)
        }
        solved.set(name, equation)
    }

    return Math.round(solved.get(TARGET)!.get(CONSTANT) ?? 0)
}

function subtract(equation: Equation, other: Equation, factor: number) {
    for (const [key, value] of other) {
        const result = (equation.get(key) ?? 0) - factor * value
        if (Math.abs(result) < 1e-9) equation.delete(key)
        else equation.set(key, result)
    }
}
