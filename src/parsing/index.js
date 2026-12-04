import Parser from './parser.js';
import { Lexer } from './lexer.js';
import Token from './token.js';
import TokenPattern from './tokenPattern.js';
import Transition from './transition.js';
import { logTime } from '../utils/debug.js';
import * as fs from 'fs';

const parseTable = {
    1: {
        17: [2, 16, 1],
        0: [Token.EMPTY]
    },
    2: {
        17: [7, 33, 14]
    },
    3: {
        16: [16],
        17: [17],
        18: [18],
        19: [19],
        20: [20],
        21: [21],
        22: [22],
        23: [23],
        24: [24],
        25: [25],
        26: [26],
        27: [27],
        28: [28],
        29: [29],
        30: [30],
        31: [31],
        32: [32],
        33: [33],
        35: [35]
    },
    4: {
        16: [16],
        17: [17],
        18: [18],
        19: [19],
        20: [20],
        21: [21],
        22: [22],
        23: [23],
        24: [24],
        25: [25],
        26: [26],
        27: [27],
        28: [28],
        29: [29],
        30: [30],
        31: [31],
        32: [32],
        33: [33],
        34: [34]
    },
    5: {
        16: [3, 5],
        17: [3, 5],
        18: [3, 5],
        19: [3, 5],
        20: [3, 5],
        21: [3, 5],
        22: [3, 5],
        23: [3, 5],
        24: [3, 5],
        25: [3, 5],
        26: [3, 5],
        27: [3, 5],
        28: [3, 5],
        29: [3, 5],
        30: [3, 5],
        31: [3, 5],
        32: [3, 5],
        33: [3, 5],
        34: [Token.EMPTY],
        35: [3, 5]
    },
    6: {
        16: [4, 6],
        17: [4, 6],
        18: [4, 6],
        19: [4, 6],
        20: [4, 6],
        21: [4, 6],
        22: [4, 6],
        23: [4, 6],
        24: [4, 6],
        25: [4, 6],
        26: [4, 6],
        27: [4, 6],
        28: [4, 6],
        29: [4, 6],
        30: [4, 6],
        31: [4, 6],
        32: [4, 6],
        33: [4, 6],
        34: [4, 6],
        35: [Token.EMPTY]
    },
    7: {
        17: [17, 8]
    },
    8: {
        16: [Token.EMPTY],
        17: [17, 8],
        18: [18, 8],
        20: [20, 8],
        22: [Token.EMPTY],
        24: [Token.EMPTY],
        26: [Token.EMPTY],
        27: [Token.EMPTY],
        28: [Token.EMPTY],
        29: [Token.EMPTY],
        30: [Token.EMPTY],
        31: [Token.EMPTY],
        32: [Token.EMPTY],
        33: [Token.EMPTY]
    },
    9: {
        34: [34, 5, 34],
        35: [35, 6, 35]
    },
    10: {
        17: [7],
        21: [21, 14, 22],
        23: [23, 14, 24],
        25: [25, 14, 26],
        34: [9],
        35: [9]
    },
    11: {
        16: [Token.EMPTY],
        22: [Token.EMPTY],
        24: [Token.EMPTY],
        26: [Token.EMPTY],
        27: [27],
        28: [28],
        29: [29],
        30: [30, 10],
        31: [Token.EMPTY],
        32: [Token.EMPTY]
    },
    12: {
        17: [10, 11, 13],
        21: [10, 11, 13],
        23: [10, 11, 13],
        25: [10, 11, 13],
        34: [10, 11, 13],
        35: [10, 11, 13]
    },
    13: {
        16: [Token.EMPTY],
        22: [Token.EMPTY],
        24: [Token.EMPTY],
        26: [Token.EMPTY],
        31: [31, 12],
        32: [Token.EMPTY]
    },
    14: {
        17: [12, 15],
        21: [12, 15],
        23: [12, 15],
        25: [12, 15],
        34: [12, 15],
        35: [12, 15]
    },
    15: {
        16: [Token.EMPTY],
        22: [Token.EMPTY],
        24: [Token.EMPTY],
        26: [Token.EMPTY],
        32: [32, 14]
    }
};

const tokenRegex = {
    2: {
        15: new TokenPattern(/\s+/, Lexer.SKIP),
        16: new TokenPattern(/[;.]/),
        17: new TokenPattern(/[A-Za-z]/),
        18: new TokenPattern(/[0-9]/),
        19: new TokenPattern(/[<> \n\t\r\f\b]/),
        20: new TokenPattern(/\_{1}/),
        21: new TokenPattern(/\({1}/),
        22: new TokenPattern(/\){1}/),
        23: new TokenPattern(/\[{1}/),
        24: new TokenPattern(/\]{1}/),
        25: new TokenPattern(/\{{1}/),
        26: new TokenPattern(/\}{1}/),
        27: new TokenPattern(/\?{1}/),
        28: new TokenPattern(/\*{1}/),
        29: new TokenPattern(/\+{1}/),
        30: new TokenPattern(/\-{1}/),
        31: new TokenPattern(/\|{1}/),
        32: new TokenPattern(/\,{1}/),
        33: new TokenPattern(/\={1}/),
        34: new TokenPattern(/\'{1}/),
        35: new TokenPattern(/\"{1}/)
    },
    3: {
        16: new TokenPattern(/[;.]/),
        17: new TokenPattern(/[A-Za-z]/),
        18: new TokenPattern(/[0-9]/),
        19: new TokenPattern(/[<> \n\t\r\f\b]/),
        20: new TokenPattern(/\_{1}/),
        21: new TokenPattern(/\({1}/),
        22: new TokenPattern(/\){1}/),
        23: new TokenPattern(/\[{1}/),
        24: new TokenPattern(/\]{1}/),
        25: new TokenPattern(/\{{1}/),
        26: new TokenPattern(/\}{1}/),
        27: new TokenPattern(/\?{1}/),
        28: new TokenPattern(/\*{1}/),
        29: new TokenPattern(/\+{1}/),
        30: new TokenPattern(/\-{1}/),
        31: new TokenPattern(/\|{1}/),
        32: new TokenPattern(/\,{1}/),
        33: new TokenPattern(/\={1}/),
        34: new TokenPattern(/\'{1}/),
        35: new TokenPattern(/\"{1}/)
    }
};

const transitionTable = {
    2: new Transition({34: Lexer.MODES.STRING, 35: Lexer.MODES.STRING}),
    3: new Transition({34: Transition.RETURN_SAME, 35: Transition.RETURN_SAME})
};

const source = fs.readFileSync('/home/zach/Documents/libre-parse/examples/test.ebnf', 'utf8');
const lexer = new Lexer(tokenRegex, transitionTable);

const tokens = lexer.tokeniseAll(source);

const startSymbol = 1;
const parser = new Parser(tokens, parseTable, startSymbol);
logTime("Parsing Complete", () => parser.parse());

// const nodeVisited = (node) => {
//     console.log(node.val);
// };

// parser.ast.on('nodeVisited', nodeVisited);
// parser.ast.traverse();
// parser.ast.off('nodeVisited', nodeVisited);