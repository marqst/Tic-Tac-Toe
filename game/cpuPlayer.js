"use strict";

class CpuPlayer {

    #playerSign;
    #oppositeSign;
    #boardArray;
    #rows;
    #columns;
    #diagonals;
    
    constructor(playerSign,boardArray,rows,columns,diagonals) {
        this.#playerSign = playerSign;
        this.#oppositeSign = this.#playerSign === 'X' ? 'O' : 'X';  
        this.#boardArray = boardArray;
        this.#rows = rows;
        this.#columns = columns;
        this.#diagonals = diagonals;
    }

    calculatePossibleMoves() {
        let applicable = [];
        let preferable = [];
        let desirable  = [];
        let winning    = [];

        
        for (const triple of [this.#rows, this.#columns, this.#diagonals]) {
            for (const cells of triple) {
                for(const [idx,cell] of cells.entries()) {
                    if (this.#boardArray[cell] === 0) {
                        if (idx === 0) {
                            if (this.#boardArray[cells[1]] === 0 && this.#boardArray[cells[2]] === 0) applicable.push(cell);
                            if (this.#boardArray[cells[1]] === this.#playerSign || this.#boardArray[cells[1]] === this.#oppositeSign) preferable.push(cell);
                            if (this.#boardArray[cells[1]] === this.#oppositeSign && this.#boardArray[cells[2]] === this.#oppositeSign) desirable.push(cell); 
                            if (this.#boardArray[cells[1]] === this.#playerSign && this.#boardArray[cells[2]] === this.#playerSign) winning.push(cell);
                        }
                        
                        if (idx === 1) {
                            if (this.#boardArray[cells[0]] === 0 && this.#boardArray[cells[2]] === 0) applicable.push(cell);
                            if (this.#boardArray[cells[0]] === this.#playerSign || this.#boardArray[cells[0]] === this.#oppositeSign ||
                                this.#boardArray[cells[2]] === this.#playerSign || this.#boardArray[cells[2]] === this.#oppositeSign) preferable.push(cell);
                            if (this.#boardArray[cells[0]] === this.#oppositeSign && this.#boardArray[cells[2]] === this.#oppositeSign) desirable.push(cell); 
                            if (this.#boardArray[cells[0]] === this.#playerSign && this.#boardArray[cells[2]] === this.#playerSign) winning.push(cell);
                        }
                    
                            
                        if (idx == 2) {
                            if (this.#boardArray[cells[0]] === 0 && this.#boardArray[cells[1]] === 0) applicable.push(cell);
                            if (this.#boardArray[cells[1]] === this.#playerSign || this.#boardArray[cells[1]] === this.#oppositeSign) preferable.push(cell);
                            if (this.#boardArray[cells[0]] === this.#oppositeSign && this.#boardArray[cells[1]] === this.#oppositeSign) desirable.push(cell);     
                            if (this.#boardArray[cells[0]] === this.#playerSign && this.#boardArray[cells[1]] === this.#playerSign) winning.push(cell);
                        }
                        
                    }
                }
            }
        }
            
        if (this.#boardArray[4] === 0) preferable.push(4);
        
        applicable = [...new Set(applicable)];
        preferable = [...new Set(preferable)];
        desirable  = [...new Set(desirable)];
        winning    = [...new Set(winning)];

        for (const table of [winning,desirable,preferable,applicable]) {
            if (table.length > 0) {
                const idx = Math.floor(Math.random() * table.length);
                return table[idx];
            }
        }
    }
}

export default CpuPlayer;