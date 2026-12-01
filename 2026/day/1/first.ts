import getLines from "../../../helpers/readFile.ts";

const TO_FIND = 3;

const freqs: Map<string, number> = new Map()

const lines = await getLines()
for (const line of lines) {
    if (!freqs.has(line)) {
        freqs.set(line, 0)
    }

    freqs.set(line, freqs.get(line)! + 1)
}

const decreasingMap = new Map([...freqs.entries()].sort((a, b) => b[1] - a[1]))
let found = 0;

let product = 1;
for (const entry of decreasingMap.entries()) {
    product *= parseInt(entry[0], 10);
    found++;
    if (found === TO_FIND) {
        break;
    }
}

console.log(product)