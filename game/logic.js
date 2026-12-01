"use strict";

class Game {

    #winningFields;
    #finished = false;

    #boardArray = [...Array(9)].map(i => 0);
    #rows = [
        [0,1,2],
        [3,4,5],
        [6,7,8],
    ];
    #columns = [
        [0,3,6],
        [1,4,7],
        [2,5,8],
    ];
    #diagonals = [
        [0,4,8],
        [2,4,6],
    ];
    #startingSign = 'X';
    #sign = this.#startingSign;
    #turn = 1;

    #eventBus
    
    constructor(eventBus) {
        this.#eventBus = eventBus;
    }
    
    setSign(id) {
        if (this.#boardArray[id] !== 0 || this.#finished) return;
        this.#boardArray[id] = this.#sign;
        this.#eventBus.emit('update-board', {id, sign: this.#sign});
        const turnResult = this.#hasWon(this.#sign);
        if (turnResult !== false) {
            this.#winningFields = turnResult;
            this.#gameWon();
            return;
        }
        if (this.#noWinner()) {
            this.#gameTie();
            return;
        }
        this.#changeTurn();
    }
    
    #switchSign = sign => sign === 'X' ? 'O' : 'X';
    #resetSign = () => {
        this.#sign = this.#startingSign;
        this.#turn = 1;
        this.#eventBus.emit('turn-changed',{sign: this.#sign});
    }
    
    #hasWon = sign => {
        for (const triple of [this.#rows,this.#columns,this.#diagonals]) {
            for (const cells of triple) {
                if (cells.every(cell => this.#boardArray[cell] === sign)) {
                    return cells;
                }
            }
        }
        return false;
    }
    
    #noWinner = () => this.#boardArray.every(cell => cell !== 0);
    
    #gameWon() {
        this.#finished = true;
        this.#eventBus.emit('game-won',{
            sign: this.#sign,
            fields: this.#winningFields,
        });
    }
        
    #gameTie() {
        this.#finished = true;
        this.#eventBus.emit('game-tie');
    }
            
    #changeTurn() {
        this.#sign = this.#switchSign(this.#sign);
        this.#turn++;
        this.#eventBus.emit('turn-changed',{sign: this.#sign});
    }
    
    reset() {
        this.#finished = false;
        this.#boardArray.fill(0);
        this.#resetSign();
        
    }
    
    get currentSign() {
        return this.#sign;
    }

    get startingSign() {
        return this.#startingSign;
    }
    get boardArray() {
        return this.#boardArray;
    }
    get rows() {
        return this.#rows;
    }
    get columns() {
        return this.#columns;
    }
    get diagonals() {
        return this.#diagonals;
    }

    get turn() {
        return this.#turn;
    }
         
}

export default Game;