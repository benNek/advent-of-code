import getLines from "../../../helpers/readFile.ts";

const REGEX = /(.+): (.+)/

const lines = await getLines()

const seed = REGEX.exec(lines[0])?.at(2) || ""
const start = parseInt(REGEX.exec(lines[1])?.at(2)!) ?? 0
const length = parseInt(REGEX.exec(lines[2])?.at(2)!) ?? 0

let step = 1;

let str = seed;
while (str.length < start + length) {
    str = str + str.substring(step - 1, step + step - 1).split("").reverse().join("")
    step++;
}

const ans = str.substring(start - 1, start + length - 1);
console.log(ans)


