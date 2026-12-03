import getLines from "../../../helpers/readFile.ts";

const TREE = "#"
const UNKNOWN = -1;

const lines: string[] = await getLines()

const map = lines.map(line => line.split(""))

let squares = 0;
for (let row = 0; row < map.length; row++) {

    let prevTreeIndices = [];

    for (let col = 0; col < map[row].length; col++) {
        if (map[row][col] !== TREE) {
            continue
        }

        if (prevTreeIndices.length > 0) {

            for (const prevTreeIdx of prevTreeIndices) {
                if(isSquare(row, prevTreeIdx, col - prevTreeIdx, map)) {
                    squares++;
                }
            }
        }

        prevTreeIndices.push(col);
    }
}

console.log(squares)

function isSquare(startRow: number, startCol: number, length: number, map: string[][]) {
    // console.log('checking ', startRow, startCol, " with length " + length)
    if (startRow + length >= map.length) {
        return false;
    }

    return map[startRow + length][startCol] === TREE && map[startRow + length][startCol + length] === TREE
}