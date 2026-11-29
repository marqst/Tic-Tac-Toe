"use strict";

import template         from './template.html'  with {type: 'text'};
import winPopupTemplate from './win-popup.html' with {type: 'text'};
import tiePopupTemplate from './tie-popup.html' with {type: 'text'};
import style            from './style.css'      with {type: 'css'};
import Game             from './logic.js';

const sanitizer = new Sanitizer({
    elements:   ['h2','p','div','table','tbody','tr','td','button','span'],
    attributes: ['id','class','type','popover','popovertarget','popovertargetaction','hidden'],
});

class TicTacToeGame extends HTMLElement {

    #board;
    #currentPlayer;
    #reset;
    #game;

    #events = ['turn-changed','game-won','game-tie'];

    constructor() {
        super();
    }

    connectedCallback() {
        this.attachShadow({mode: 'open'});
        this.shadowRoot.setHTML(template,{sanitizer});
        this.shadowRoot.adoptedStyleSheets.push(style);

        this.#board         = this.shadowRoot.querySelector('#game-board');
        this.#currentPlayer = this.shadowRoot.querySelector('.current-player > span');
        this.#reset         = this.shadowRoot.querySelector('#reset')
        this.#game          = new Game(this.#board);
        
        this.#currentPlayer.textContent = this.#game.currentSign;

        this.#reset.addEventListener('click', ({target}) => {
            this.#game.reset();
            target.hidden = true;
        })

        for (const eventType of this.#events) {
            this.#board.addEventListener(eventType, ({type, detail}) => {
                switch(type) {
                    case 'turn-changed':
                        this.#currentPlayer.textContent = detail.sign;
                        break;
                    case 'game-won':
                        this.#finish(detail.sign);
                        break;
                    case 'game-tie':    
                        this.#tie();
                        break;
                }
            });
        }
    }

    #popup(template) {
        const winPopup = Object.assign(document.createElement('div'),{
            popover: 'manual',
            id: 'game-popup',
        })
        winPopup.setHTML(template,{sanitizer});
        winPopup.addEventListener('toggle', ({newState}) => {
            if (newState === 'closed') winPopup.remove();
        })
        winPopup.querySelector('#ok').addEventListener('click', () => {
            this.#reset.hidden = false;
        });
        winPopup.querySelector('#restart').addEventListener('click', () => {
            this.#game.reset();
            winPopup.hidePopover();
        });
        this.shadowRoot.append(winPopup);
        winPopup.showPopover();
    }

    #finish(sign) {
        const replacedTemplate = winPopupTemplate.replace('{{sign}}',sign);
        this.#popup(replacedTemplate);
    }

    #tie() {
       this.#popup(tiePopupTemplate);
    }

}

window.customElements.define('tictactoe-game',TicTacToeGame);