import getLines from "../../../helpers/readFile.ts";

const TREE = "#"

const lines: string[] = await getLines()

const map = lines.map(line => line.split(""))

const trees: [number, number][] = []
for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
        if (map[row][col] === TREE) {
            trees.push([row, col])
        }
    }
}

let found = 0;
for (let i = 0; i < trees.length; i++) {
    const [aRow, aCol] = trees[i];
    for (let j = i + 1; j < trees.length; j++) {
        const [bRow, bCol] = trees[j];
        const dr = bRow - aRow;
        const dc = bCol - aCol;

        if (isTree(bRow - dc, bCol + dr) && isTree(aRow - dc, aCol + dr)) {
            found++;
        }
        if (isTree(bRow + dc, bCol - dr) && isTree(aRow + dc, aCol - dr)) {
            found++;
        }
    }
}

console.log(found / 4)

function isTree(row: number, col: number): boolean {
    return map[row]?.[col] === TREE
}
