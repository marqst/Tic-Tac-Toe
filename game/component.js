"use strict";

import template         from './template.html'  with {type: 'text'};
import winPopupTemplate from './win-popup.html' with {type: 'text'};
import tiePopupTemplate from './tie-popup.html' with {type: 'text'};
import style            from './style.css'      with {type: 'css'};
import EventBus         from './eventBus.js';
import Game             from './logic.js';

const sanitizer = new Sanitizer({
    elements:   ['h2','p','div','table','tbody','tr','td','button','span'],
    attributes: ['id','class','type','popover','popovertarget','popovertargetaction','hidden','aria-role'],
});

class TicTacToeGame extends HTMLElement {

    #board;
    #currentPlayer;
    #reset;
    #game;
    #eventBus;

    #events = ['update-board','turn-changed','game-won','game-tie'];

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
        
        this.#currentPlayer.textContent = this.#game.currentSign;

        this.#reset.addEventListener('click', () => {
            this.#resetBoard()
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

    #resetBoard() {
        this.#game.reset();
        this.#board.querySelectorAll('button').forEach(button => {
            button.textContent = '';
            button.classList.remove('winning');
            button.disabled = false;
        });
    }

    #popup(template) {
        const winPopup = Object.assign(document.createElement('div'),{
            popover: 'manual',
            id: 'game-popup',
            'aria-role': 'dialog',
        })
        winPopup.setHTML(template,{sanitizer});
        winPopup.addEventListener('toggle', ({newState}) => {
            if (newState === 'closed') winPopup.remove();
        })
        winPopup.querySelector('#ok').addEventListener('click', () => {
            this.#reset.hidden = false;
        });
        winPopup.querySelector('#restart').addEventListener('click', () => {
            this.#resetBoard();
            winPopup.hidePopover();
        });
        this.shadowRoot.append(winPopup);
        winPopup.showPopover();
    }

    #finish({sign, fields}) {
        const replacedTemplate = winPopupTemplate.replace('{{sign}}',sign);
        for (const field of fields) {
            this.#board.querySelector(`button[id="${field}"]`).classList.add('winning');
        }
        this.#disableBoard();
        this.#popup(replacedTemplate);
    }

    #tie() {
        this.#disableBoard();
        this.#popup(tiePopupTemplate);
    }

}

window.customElements.define('tictactoe-game',TicTacToeGame);