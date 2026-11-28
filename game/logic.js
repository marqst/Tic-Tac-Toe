class Game {

    #table
    #onFinish
    #onTie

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
    ]
    #diagonals = [
        [0,4,8],
        [2,4,6],
    ];
    #startingSign = 'X'
    #sign = this.#startingSign;

    constructor(table, onFinish, onTie) {
        this.#table = table;
        this.#onFinish = onFinish;
        this.#onTie = onTie;
        this.#table.addEventListener('click', this.#handleClick)
    }

    #switchSign = (sign) => sign === 'X' ? 'O' : 'X';

    set #buttonsActive(flag) {
         this.#table.querySelectorAll('button').forEach(button => button.disabled = !flag);
    }

    #resetButtons = () => this.#table.querySelectorAll('button').forEach(button => button.textContent = '');

    #hasWon = sign => {
        for (const triple of [this.#rows,this.#columns,this.#diagonals]) {
            for (const cells of triple) {
                if (cells.every(cell => this.#boardArray[cell] === sign)) return true;
            }
        }
        return false;
    }

    #noWinner = () => this.#boardArray.every(cell => cell !== 0);
    
    #finishGame = (sign, finishCallback) => {
        this.#buttonsActive = false;
        if (finishCallback === undefined || typeof finishCallback !== 'function') {
            window.alert(`Sign ${sign} has won!`);
            return;
        }
        finishCallback(sign);
    }

    #gameTie = tieCallback => {
        this.#buttonsActive = false;
        if (tieCallback === undefined || typeof tieCallback !== 'function') {
            window.alert(`There is a Tie! No Winner`);
            return;
        }
        tieCallback();
    }

    #handleClick = ({target}) => {
        if(!target.matches('button')) return;
        target.textContent = this.#sign;
        target.disabled = true;
        this.#boardArray[target.id] = this.#sign;
        if (this.#hasWon(this.#sign)) {
            this.#finishGame(this.#sign, this.#onFinish);
            return;
        }
        if (this.#noWinner()) {
            this.#gameTie(this.#onTie);
            return;
        }
        this.#sign = this.#switchSign(this.#sign);
    }

    reset = () => {
        this.#buttonsActive = true;
        this.#resetButtons();
        this.#boardArray = this.#boardArray.map(i => 0);
        this.#sign = this.#startingSign;
    }
    
}

export default Game;