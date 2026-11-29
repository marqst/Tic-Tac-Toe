"use strict";

class Game {

    #table;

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
    
    constructor(table) {
        this.#table = table;
        this.#table.addEventListener('click', this.#handleClick);
    }

    #emit(type, detail = {}) {
        this.#table.dispatchEvent(new CustomEvent(type, {
            detail,
            bubbles: true,
        }))
    }
    
    #handleClick = ({target}) => {
        const button = target.closest('button');
        if(!button) return;
        button.textContent = this.#sign;
        button.disabled = true;
        this.#boardArray[button.id] = this.#sign;
        if (this.#hasWon(this.#sign)) {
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
    #resetButtons = () => this.#table.querySelectorAll('button').forEach(button => button.textContent = '');
    
    set #buttonsActive(flag) {
        this.#table.querySelectorAll('button').forEach(button => button.disabled = !flag);
    }
    
    #hasWon = sign => {
        for (const triple of [this.#rows,this.#columns,this.#diagonals]) {
            for (const cells of triple) {
                if (cells.every(cell => this.#boardArray[cell] === sign)) return true;
            }
        }
        return false;
    }
    
    #noWinner = () => this.#boardArray.every(cell => cell !== 0);
    
    #gameWon = () => {
        this.#buttonsActive = false;
        this.#emit('game-won',{sign: this.#sign});
    }
        
    #gameTie = () => {
        this.#buttonsActive = false;
        this.#emit('game-tie');
    }
            
    #changeTurn = () => {
        this.#sign = this.#switchSign(this.#sign);
        this.#emit('turn-changed',{sign: this.#sign});
    }
    
    reset = () => {
        this.#buttonsActive = true;
        this.#resetButtons();
        this.#boardArray.fill(0);
        this.#sign = this.#startingSign;
        this.#emit('turn-changed',{sign: this.#sign});
    }
    
    get currentSign() {
        return this.#sign;
    }
    
}

export default Game;