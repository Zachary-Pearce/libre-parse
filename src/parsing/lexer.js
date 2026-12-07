import Token, { emptyToken } from "./token.js";
import TokenPattern from "./tokenPattern.js";
import { logTime } from "../utils/debug.js";
import Transition from "./transition.js";

export class Lexer {
    /**
     * A token lexer.
     * 
     * @param {Object.<number, TokenPattern>} tokenisers - A Dict of tokenisers using token patterns to recognise tokens.
     * @param {Object.<number, Transition>?} transitionTables - Transition tables by state.
     * @param {Number?} startMode - The starting mode of the lexer, defaults to Lexer.MODES.DEFAULT.
     */
    constructor(tokenisers, transitionTables = {}, startMode = Lexer.MODES.DEFAULT) {
        this.tokenisers = tokenisers;
        this.transitionTables = transitionTables;
        
        this.ctx = Token.EMPTY;
        this.mode = startMode;
        this.stack = [];
        this.cursor = 0;
    }

    /**
     * Jump the cursor to point to a new position in the text.
     * 
     * @param {Number} pos - The index position to jump to.
     */
    jump(pos) {
        this.cursor = pos;
    }

    /**
     * Get the next token from the source text.
     * 
     * @param {String} source - The source text.
     * @returns {Token} The generated token.
     */
    getNextToken(source) {
        if (this.cursor >= source.length) {
            //mark the end of the file
            return new Token("$", Token.EOF, this.cursor, this.cursor);
        }

        const tokeniser = this.tokenisers[this.mode];
        const transitionTable = this.transitionTables[this.mode] || null;
        for (const [type, pattern] of Object.entries(tokeniser)) {
            let regex = new RegExp(pattern.source, "yi");
            regex.lastIndex = this.cursor;

            let action = pattern.action;
            const match = regex.exec(source);
            if (match) {
                const tokenText = match[0];
                const start = this.cursor;
                const end = start + tokenText.length;

                if (transitionTable) {
                    const newState = transitionTable.getNewState(Number(type), this.ctx);
                    if (newState) { this._transition(newState, Number(type)); }
                }

                this.cursor = end;
                return action == Lexer.SKIP ? emptyToken : new Token(
                    tokenText, Number(type), start, end
                );
            }
        }

        //if there is an error, recover from it
        return logTime("Error Recovered", () => this.recover(source.slice(this.cursor)));
    }

    /**
     * Recover from errors by skipping past unrecognised characters.
     * 
     * @param {String} snip - The portion of source text starting from the error position
     * @return {Token} The error token.
     */
    recover(snip) {
        let start = this.cursor;
        const matcherSource = Object.values(this.tokenisers[this.mode]).map((r) => r.source).join("|");
        const masterRegex = new RegExp(matcherSource, "gi");

        const match = masterRegex.exec(snip);
        const end = match ? match.index : snip.length;
        this.cursor += end;
        return new Token(snip.slice(0, end), Token.ERROR, start, this.cursor);
    }

    /**
     * Tokenise the entire source text.
     * 
     * @param {String} source - The source text.
     * @returns {Array<Token>} The generated tokens.
     */
    tokeniseAll(source) {
        let newToken = null, tokens = [];
        do {
            newToken = this.getNextToken(source);
            if (newToken.type != Token.EMPTY) {
                tokens.push(newToken);
            }
        } while (newToken.type != Token.EOF);

        return tokens;
    }

    /**
     * Transition to a new lexer state.
     * 
     * @param {Number} newState - The state to transition to.
     * @param {Number} token_t - The token type triggering the transition.
     */
    _transition(newState, token_t) {
        if (newState === -1 || newState === -2) {
            //if we are leaving a state...
            this.mode = this.stack.pop();
        } else {
            //if we are entering a state...
            this.ctx = token_t;
            this.stack.push(this.mode);
            this.mode = newState;
        }
    }
}

/**
 * @type {Number} Lexer Modes
 */
Lexer.MODES = {
    /**
     * USER0 is a user-defined lexer mode.
     */
    USER0: 0,

    /**
     * USER1 is a user-defined lexer mode.
     */
    USER1: 1,

    /**
     * DEFAULT is the default lexer mode.
     */
    DEFAULT: 2,

    /**
     * STRING is the lexer mode entered when a string marker is tokenised.
     * 
     * This is intended for use when tokenising strings that may include reserved characters or spaces.
     */
    STRING: 3
};

/**
 * @type {Number} Token Actions
 * 
 * These determine what should happens with a token once it is recognised.
 */

/**
 * Token should not be added to the token stream.
 */
Lexer.SKIP = 0;