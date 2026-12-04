import { Lexer } from "./lexer.js";

export default class Transition {
    /**
     * @param {Object.<number, number>?} table - The transition table, default is empty to be filled.
     */
    constructor(table = null) {
        this._transitionTable = table || {};
    }

    /**
     * The transition table of the token while lexer is in the current state.
     * 
     * @returns {Object.<number, number>} transitionTable
     */
    get transitionTable() {
        return this._transitionTable;
    }

    /**
     * Add an entry to the transition table.
     * 
     * This will cause the lexer to transition when the given symbol is tokenised.
     * 
     * @param {Number} symbol - The symbol to transition on.
     * @param {Number} newState - The lexer mode to transition to.
     */
    addEntry(symbol, newState) {
        this._transitionTable[symbol] = newState;
    }

    /**
     * Gets the new lexer state based on the triggering token type.
     * 
     * Returns null if token cannot cause transition.
     * 
     * @param {Number} token_t - The triggering token type.
     * @param {Number} ctx - The token type that began this state.
     * @returns {Number?} newMode
     */
    getNewState(token_t, ctx) {
        if (this._canTransition(token_t, ctx)) {
            return this._transitionTable[token_t];
        }

        return null;
    }

    /**
     * Checks if the current token can cause a transition.
     * 
     * @param {Number} token_t - The token type triggering the transition.
     * @param {Number} ctx - The token type that began this state.
     * @returns {Boolean} canTransition
     */
    _canTransition(token_t, ctx) {
        if (this._transitionTable[token_t] === Transition.RETURN_SAME) {
            return token_t === ctx ? true : false;
        } else {
            return true;
        }
    }

    /**
     * Returns the string representation of the transition table.
     * 
     * @returns {String} Transition Table
     */
    toString() {
        let string = "";
        for (const [symbol, newState] of Object.entries(this._transitionTable)) {
            let stateName = "RETURN";
            for (const mode in Lexer.MODES) {
                if (Lexer.MODES[mode] === newState) {
                    stateName = mode;
                }
            }
            string += `${symbol} -> ${stateName}\n`;
        }

        return string;
    }
}

/**
 * @type {Number} - Builtin Transition Types.
 */

/**
 * Exit the current state by returning to the previous one.
 */
Transition.RETURN = -1;

/**
 * Conditionally exit the current state by returning to the previous one.
 * 
 * Exits the state only when the tokenised symbol is the symbol that commenced the original state transition.
 */
Transition.RETURN_SAME = -2;