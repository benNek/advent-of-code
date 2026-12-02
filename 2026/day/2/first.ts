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

const input = lines[0];
let prev: number = 1

let distance = 0;
for (const c of input) {
    const curr = ORDER[c];
    if (curr > prev) {
        distance += curr - prev;
    } else {
        distance += COLORS - prev + curr;
    }

    prev = curr;
}

console.log(distance)