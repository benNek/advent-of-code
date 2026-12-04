import getLines from "../../../helpers/readFile.ts";

const codes = await getLines();

let total = 0;
for (const code of codes) {
    total += calculateInstructions(code)
}

function calculateInstructions(code: string) {
    for (let length = 1; length < code.length; length++) {
        let works = true
        const memory = []

        for (let i = 0; i < code.length; i++) {
            const c = code[i]
            const col = i % length

            if (c === '?') continue
            if (!memory[col]) {
                memory[col] = c
            } else if (memory[col] != c) {
                works = false
                break
            }

        }

        if (works) {
            return length
        }
    }

    return code.length;
}

console.log(total)