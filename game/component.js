"use strict";

import template         from './template.html' with {type: 'text'};
import popupTemplate    from './popup.html'    with {type: 'text'};
import style            from './style.css'     with {type: 'css'};
import EventBus         from './eventBus.js';
import CpuPlayer        from './cpuPlayer.js';
import Game             from './logic.js';

const sanitizer = new Sanitizer({
    elements:   ['h2','p','div','table','tbody','tr','td','button','span'],
    attributes: ['id','class','type','popover','popovertarget','popovertargetaction','hidden','role'],
});

class TicTacToeGame extends HTMLElement {

    #board;
    #currentPlayer;
    #reset;
    #game;
    #eventBus;
    #cpuPlayer;
    #events = ['update-board','turn-changed','game-won','game-tie'];

    #finished = false;

    constructor() {
        super();
        this.#eventBus = new EventBus();
    }

    connectedCallback() {
        if (this.shadowRoot) return;
        this.attachShadow({mode: 'open'});
        this.shadowRoot.setHTML(template,{sanitizer});
        this.shadowRoot.adoptedStyleSheets.push(style);

        this.#board         = this.shadowRoot.querySelector('#game-board');
        this.#currentPlayer = this.shadowRoot.querySelector('.current-player > span');
        this.#reset         = this.shadowRoot.querySelector('#reset')
        this.#game          = new Game(this.#eventBus);
        const playerSign    = this.#game.startingSign === 'X' ? 'O' : 'X';
        this.#cpuPlayer     = new CpuPlayer(playerSign,this.#game.boardArray,this.#game.rows,this.#game.columns,this.#game.diagonals)
        
        this.#currentPlayer.textContent = this.#game.currentSign;

        this.#reset.addEventListener('click', () => {
            this.#resetBoard();
            this.#reset.hidden = true;
        })

        this.#board.addEventListener('click',({target}) => {
            const button = target.closest('button');
            if (!button || button.disabled) return;
            this.#game.setSign(button.id);
        })

        for (const eventType of this.#events) {
            this.#eventBus.listen(eventType, ({type, detail}) => {
                switch(type) {
                    case 'update-board':
                        const button = this.#board.querySelector(`button[id="${detail.id}"]`);
                        button.textContent = detail.sign;
                        button.disabled = true;
                        break;
                    case 'turn-changed':
                        this.#currentPlayer.textContent = detail.sign;
                        if (this.#game.turn % 2 === 0) {
                            this.#cpuPlayerMove();
                        }
                        break;
                    case 'game-won':
                        this.#finish(detail);
                        break;
                    case 'game-tie':    
                        this.#tie();
                        break;
                }
            });
        }
    }

    #disableBoard() {
        this.#board.querySelectorAll('button').forEach(button => button.disabled = true);
    }

    #enableBoard() {
        this.#board.querySelectorAll('button').forEach(button => button.disabled = button.textContent !== '');
    }

    #resetBoard() {
        this.#game.reset();
        this.#finished = false;
        this.#board.querySelectorAll('button').forEach(button => {
            button.textContent = '';
            button.classList.remove('winning');
            button.disabled = false;
        });
    }

    #cpuPlayerMove() {
        const cpuThinkingDelay = 3000;
        this.#disableBoard();
        window.setTimeout(() => {
            const cpuChoice = this.#cpuPlayer.calculatePossibleMoves();
            this.#game.setSign(cpuChoice);
            if (!this.#finished) this.#enableBoard();
        }, cpuThinkingDelay);
    }

    #popup(message) {
        const popup = Object.assign(document.createElement('div'),{
            popover: 'manual',
            id: 'game-popup',
            role: 'dialog',
        })
        popup.setHTML(popupTemplate,{sanitizer});
        popup.querySelector('.message').textContent = message;
        popup.addEventListener('toggle', ({newState}) => {
            if (newState === 'closed') popup.remove();
        })
        popup.querySelector('#ok').addEventListener('click', () => {
            this.#reset.hidden = false;
        });
        popup.querySelector('#restart').addEventListener('click', () => {
            this.#resetBoard();
            popup.hidePopover();
        });
        this.shadowRoot.append(popup);
        popup.showPopover();
    }

    #finish({sign, fields}) {
        for (const field of fields) {
            this.#board.querySelector(`button[id="${field}"]`).classList.add('winning');
        }
        this.#disableBoard();
        this.#finished = true;
        this.#popup(`Player ${sign} has Won!! Thank You for playing`);
    }

    #tie() {
        this.#disableBoard();
        this.#finished = true;
        this.#popup('There is a Tie! No Winner!! Thank You for playing');
    }

}

window.customElements.define('tictactoe-game',TicTacToeGame);