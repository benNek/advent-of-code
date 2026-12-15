import getLines from "../../../helpers/readFile.ts";

const ALL_OPTIONS = ['|', '-', 'F', '7', 'L', 'J']

const PRINT_TIME: Record<string, number> = {
    '|' : 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13
}

const CONNECTIONS: Record<string, string> = {
    '|': 'UD',
    '-': 'LR',
    'F': 'DR',
    '7': 'DL',
    'L': 'UR',
    'J': 'UL',
    '#': '',
}

const SIDES = [
    {side: 'U', opposite: 'D', rowOffset: -1, colOffset: 0},
    {side: 'D', opposite: 'U', rowOffset: 1, colOffset: 0},
    {side: 'L', opposite: 'R', rowOffset: 0, colOffset: -1},
    {side: 'R', opposite: 'L', rowOffset: 0, colOffset: 1},
]

const map = (await getLines()).map(line => line.split(""))
const total = map.flat().filter(cell => cell !== '#').length

while (process()) {
}

if (map.flat().includes('.')) {
    throw new Error("Some traces could not be deduced")
}

let price = 0;
for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
        const cell = map[row][col]
        if (cell === '#') {
            continue
        }

        price += PRINT_TIME[cell] * (1 + row + (col * 1000))
    }
}
console.log(price)

function process(): boolean {
    let changed = false
    for (let row = 0; row < map.length; row++) {
        for (let col = 0; col < map[row].length; col++) {
            const cell = map[row][col]
            if (ALL_OPTIONS.includes(cell) || cell === '#') {
                continue;
            }

            const options = getOptions(row, col).filter(option => !leadsToDeadEnd(option, row, col))
            if (options.length === 1) {
                map[row][col] = options[0]
                changed = true
            }
        }
    }

    return changed;
}

function fits(option: string, row: number, col: number): boolean {
    return SIDES.every(({side, opposite, rowOffset, colOffset}) => {
        const neighbour = map[row + rowOffset]?.[col + colOffset] ?? '#'
        if (neighbour === '.') return true

        return CONNECTIONS[option].includes(side) === CONNECTIONS[neighbour].includes(opposite)
    })
}

function getOptions(row: number, col: number): string[] {
    return ALL_OPTIONS.filter(option => fits(option, row, col) && !closesLoopEarly(option, row, col))
}

function closesLoopEarly(option: string, startRow: number, startCol: number): boolean {
    let row = startRow
    let col = startCol
    let exit = CONNECTIONS[option][0]
    let length = 0

    while (true) {
        const {opposite, rowOffset, colOffset} = SIDES.find(({side}) => side === exit)!
        row += rowOffset
        col += colOffset
        length++

        if (row === startRow && col === startCol) return length < total
        if (map[row][col] === '.') return false
        exit = CONNECTIONS[map[row][col]].replace(opposite, '')
    }
}

function leadsToDeadEnd(option: string, startRow: number, startCol: number): boolean {
    const placed = [[startRow, startCol]]
    map[startRow][startCol] = option
    let deadEnd = false

    for (let i = 0; i < placed.length && !deadEnd; i++) {
        for (const {rowOffset, colOffset} of SIDES) {
            const row = placed[i][0] + rowOffset
            const col = placed[i][1] + colOffset
            if (map[row]?.[col] !== '.') continue

            const options = getOptions(row, col)
            if (options.length === 0) {
                deadEnd = true
                break
            }
            if (options.length === 1) {
                map[row][col] = options[0]
                placed.push([row, col])
            }
        }
    }

    for (const [row, col] of placed) map[row][col] = '.'
    return deadEnd
}
