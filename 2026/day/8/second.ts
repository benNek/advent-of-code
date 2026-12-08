import getLines from "../../../helpers/readFile.ts";

const REGEX = /(.+): (.+)/

const lines = await getLines()

const seed = REGEX.exec(lines[0])?.at(2) || ""
const start = (parseInt(REGEX.exec(lines[1])?.at(2)!) ?? 0) + 100000000000000
const length = parseInt(REGEX.exec(lines[2])?.at(2)!) ?? 0

const end = start + length - 1
const PREFIX_LIMIT = Math.min(end, 1_000_000)

const chars = seed.split("")
let step = 1
while (chars.length < PREFIX_LIMIT) {
    const from = step - 1
    const to = Math.min(step + step - 1, chars.length)
    for (let i = to - 1; i >= from; i--) chars.push(chars[i])
    step++
}

const base = chars.length
const baseTri = (step - 1) * step / 2
const blockStart = (k: number) => base + (k - 1) * k / 2 - baseTri

const charAt = (p: number): string => {
    while (p >= base) {
        const t = p - base + baseTri
        let k = Math.floor((1 + Math.sqrt(1 + 8 * t)) / 2)
        while (blockStart(k) > p) k--
        while (blockStart(k + 1) <= p) k++
        const j = p - blockStart(k)
        p = (k - 1) + (k - 1 - j)
    }
    return chars[p]
}

let ans = ""
for (let p = start - 1; p < end; p++) ans += charAt(p)
console.log(ans)
