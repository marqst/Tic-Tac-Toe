"use strict";

import template from './template.html' with {type: 'text'};
import winPopupTemplate from './win-popup.html' with {type: 'text'};
import tiePopupTemplate from './tie-popup.html' with {type: 'text'};
import style from './style.css' with {type: 'css'};
import Game from './logic.js';

const sanitizer = new Sanitizer({
    elements:   ['h2','p','div','table','tbody','tr','td','button'],
    attributes: ['id','class','type','popover','popovertarget','popovertargetaction','command','commandfor'],
});


class TicTacToeGame extends HTMLElement {

    constructor() {
        super();
    }

    connectedCallback() {
        this.attachShadow({mode: 'open'});
        this.shadowRoot.setHTML(template,{sanitizer});
        this.shadowRoot.adoptedStyleSheets.push(style);
        this.game = new Game(this.shadowRoot.querySelector('#game-board'), this.finish.bind(this),this.tie.bind(this));
    }

    popup(template) {
        const winPopup = Object.assign(document.createElement('div'),{
            popover: 'manual',
            id: 'game-popup',
        })
        winPopup.setHTML(template,{sanitizer});
        winPopup.addEventListener('toggle', ({newState}) => {
            if (newState === 'closed') winPopup.remove();
        })
        winPopup.querySelector('#restart').addEventListener('click', () => {
            this.game.reset();
            winPopup.hidePopover();
        });
        document.body.append(winPopup);
        winPopup.showPopover();
    }

    finish(sign) {
        const replacedTemplate = winPopupTemplate.replace('{{sign}}',sign);
        this.popup(replacedTemplate);
    }

    tie() {
       this.popup(tiePopupTemplate);
    }

}

window.customElements.define('tictactoe-game',TicTacToeGame);