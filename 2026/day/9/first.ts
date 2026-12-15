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

while (process()) {
}

let price = 0;
for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
        const cell = map[row][col]
        if (cell === '#' || cell === '.') {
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

            const options = ALL_OPTIONS.filter(option => fits(option, row, col))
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