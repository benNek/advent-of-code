import getLines from "../../../helpers/readFile.ts";

const ORDER: Record<string, number> = {
    "r": 1,
    "o": 2,
    "y": 3,
    "g": 4,
    "b": 5,
    "v": 6
}
const COLORS = Object.keys(ORDER).length;

const lines = await getLines()

const input: string = lines[0];
let prev: number = 1

const sortedInput = input.split('').sort((a,b) => {
    if (ORDER[a] === 1) {
        return -1;
    }
    if (ORDER[b] === 1) {
        return 1;
    }

    return ORDER[b] - ORDER[a];
})

let distance = 0;
for (const c of sortedInput) {
    const curr = ORDER[c];
    distance += dist(curr, prev)

    prev = curr;
}

function dist(curr: int, prev: int) {
    return curr > prev ? curr - prev : COLORS - prev + curr;
}

console.log(distance)