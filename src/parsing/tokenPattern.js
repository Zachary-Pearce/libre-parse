export default class TokenPattern {
    /**
     * A token pattern object, this object contains the matcher, action, and state transition for any given tokeniser.
     * 
     * @param {RegExp} matcher - The regex expression to match the token.
     * @param {Number?} action - The action, if any, performed when the token is matched.
     */
    constructor(matcher, action = null) {
        this._matcher = matcher;
        this._action = action;
    }

    /**
     * The source of the matcher RegExp.
     * 
     * @returns {String} source
     */
    get source() {
        return this._matcher.source;
    }

    /**
     * The matcher RegExp.
     * 
     * @returns {RegExp} matcher
     */
    get matcher() {
        return this._matcher;
    }

    /**
     * The action, if any, to be performed.
     * 
     * null if no action to be performed.
     * 
     * @returns {Number} action
     */
    get action() {
        return this._action;
    }
}