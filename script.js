import { Grid } from "./grid.js";
import { Tile } from "./tile.js";

const  gameBoard = document.getElementById('game-board');

const grid = new Grid(gameBoard);

grid.getRandomEmptyCell().linkTile(new Tile(gameBoard)); // создаем плитку и помещаем ее в случайную пустую клетку
grid.getRandomEmptyCell().linkTile(new Tile(gameBoard));
setupInputOne();

function setupInputOne() {
    window.addEventListener("keydown", handleInput, { once: true });
}
async function handleInput(event){
    switch(event.key) {
        case "ArrowUp":
            if(!canMoveUp()){
                setupInputOne();
                return;
            }
            await moveUp();
            break;
        case "ArrowDown":
            await moreDown();
            break;
        case "ArrowLeft":
            await moreLeft();
            break;
        case "ArrowRight":
            await moreRight();
            break;
        default:
            setupInputOne();
            return;
    }

    const randomCell = grid.getRandomEmptyCell();

    if (randomCell) {
    randomCell.linkTile(new Tile(gameBoard));
    }

    if (
    !canMoveUp() &&
    !canMoveDown() &&
    !canMoveLeft() &&
    !canMoveRight()
    ) {
    alert("Game Over");
    location.reload(); // автоматический рестарт
    return;
    }

    setupInputOne();
}

async function moveUp(){
    await slideTiles(grid.cellsGroupedByColumn);
}

async function moreDown(){
    await slideTiles(grid.cellsGroupedByReversedColumn);
}

async function moreLeft(){
    await slideTiles(grid.cellsGroupedByRow);
}

async function moreRight(){
    await slideTiles(grid.cellsGroupedByReversedRow);
}

async function slideTiles(groupedCells){
    const promises = [];
    groupedCells.forEach(group => slideTilesInGroup(group , promises));

    await Promise.all(promises);

    grid.cells.forEach(cell => {
        cell.hasTileForMerge() && cell.mergeTiles();
    });

}

function slideTilesInGroup(group , promises){
    for(let i = 1; i < group.length; i++){
        if(group[i].isEmpty()){
            continue;
        }

        const cellWithTile = group[i];
        let targetCell;
        let j = i - 1;
        while(j >= 0 && group[j].canAccept(cellWithTile.linkedTile)){
            targetCell = group[j];
            j--;
        }
        
        if(!targetCell){
            continue;
        }

        promises.push(cellWithTile.linkedTile.waitForTransitionEnd());
        if(targetCell.isEmpty()){
            targetCell.linkTile(cellWithTile.linkedTile);
        }else{
            targetCell.linkTileForMerge(cellWithTile.linkedTile);
        }
        cellWithTile.unlinkTile();
    }
}

function canMoveUp(){
    return canMove(grid.cellsGroupedByColumn);
}

function canMoveDown(){
    return canMove(grid.cellsGroupedByReversedColumn);
}

function canMoveLeft(){
    return canMove(grid.cellsGroupedByRow);
}

function canMoveRight(){
    return canMove(grid.cellsGroupedByReversedRow);
}

function canMove(groupedCells){
    return groupedCells.some(group => canMoveInGroup(group));
}

function canMoveInGroup(group){
    return group.some((cell, index) => {
        if(index === 0){
            return false;
        }
        if(cell.isEmpty()){
            return false;
        }
        const targetCell = group[index - 1];
        return targetCell.canAccept(cell.linkedTile);
    });
}
