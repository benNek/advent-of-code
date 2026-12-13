import getLines from "../../../helpers/readFile.ts";

const IF_REGEX = /(.+) if (.+)/

const lines = await getLines()

let acc = 2026
for (const line of lines) {
    if (IF_REGEX.test(line)) {
        const match = IF_REGEX.exec(line)!

        const operation = match.at(1)!;
        const condition = match.at(2)!;

        if (eval(condition)) {
            eval(operation)
        }
    } else {
        eval(line)
    }
}

console.log(acc)
