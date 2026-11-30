"use strict";

class EventBus extends EventTarget {

    constructor() {
        super();
    }

    emit(type, detail) {
        this.dispatchEvent(new CustomEvent(type, {
            detail,
            bubbles: true,
        }))
    }

    listen(type,callback) {
        this.addEventListener( type, callback )
    }
}

export default EventBus;