import getLines from "../../../helpers/readFile.ts";

const APPEND_REGEX = /\[(\d+)]/
const MULTIPLY_REGEX = /\[\*(\d+)]/
const DIVISION_REGEX = /\[\/(\d+)]/
const CONVERSION_REGEX = /\[(\d+)->(\d+)]/

type fn = (...args: any) =>  number;

const strInstructions = (await getLines())[0]

const instructions: fn[] = [];

for (const instruction of strInstructions.split(" ")) {
    if (APPEND_REGEX.test(instruction)) {
        const num = parseInt(APPEND_REGEX.exec(instruction)?.at(1)!, 10)
        instructions.push(append(num))
    } else if (MULTIPLY_REGEX.test(instruction)) {
        const num = parseInt(MULTIPLY_REGEX.exec(instruction)?.at(1)!, 10)
        instructions.push(multiply(num))
    } else if (DIVISION_REGEX.test(instruction)) {
        const num = parseInt(DIVISION_REGEX.exec(instruction)?.at(1)!, 10)
        instructions.push(divide(num))
    } else if (CONVERSION_REGEX.test(instruction)) {
        const matches = CONVERSION_REGEX.exec(instruction)!
        const from = matches[1]!
        const to = matches[2]!

        instructions.push(convert(from, to));
    } else if (instruction === '[oct]') {
        instructions.push(octal)
    } else if (instruction === '[bksp]') {
        instructions.push(backspace)
    }
}


const MAX_VALUE = 9999

const results = new Set<number>([0])
const queue = [0]

while (queue.length > 0) {
    const curr = queue.pop()
    for (const instruction of instructions) {
        const next = instruction(curr)
        if (!results.has(next) && next <= MAX_VALUE) {
            results.add(next)
            queue.push(next)
        }
    }
}

const sum = results.values().reduce((acc, curr) => acc + curr, 0)
console.log(sum)


function append(num: number): (curr: number) => number {
    return (curr) => {
        if (curr === 0) {
            return num
        }

        return curr * 10 + num
    }
}

function multiply(num: number): (curr: number) => number {
    return (curr) => curr * num
}

function divide(num: number): (curr: number) => number {
    return (curr) => Math.floor(curr / num)
}

function convert(from: string, to: string): (curr: number) => number  {
    return (curr) => parseInt(curr.toString(10).replaceAll(from, to), 10)
}

function octal(curr: number) {
    return parseInt(curr.toString(8), 10)
}

function backspace(curr: number): number {
    return Math.floor(curr / 10)
}