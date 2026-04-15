/**
 * Author: Lincoln Bunker
 * Date: 15 April 2026
 * Purpose: Logic for the matching game
 */

"use strict";

//variables for HTML elements
//gameDiv and startFormDiv
const gameDiv = document.getElementById('game');
const startFormDiv = document.getElementById('startForm');

//statsDiv
const statsDiv = document.createElement('div');
statsDiv.className = 'stats';
statsDiv.style.display = 'none';
gameDiv.appendChild(statsDiv);

//input elements
const symbolInput = document.getElementById('numSymbols');
const inputError = document.createElement('p');
symbolInput.parentNode.appendChild(inputError);
inputError.className = 'inputError';

//startButton
const startButton = document.getElementById('startButton');

//localStorage functions for high score
//update the highScore value in localStoage
const saveHighScore = (score) => {
    localStorage.setItem('highScore', score);
}

//retrieve the highScore from localStorage
const getHighScore = () => {
    return Number(localStorage.getItem('highScore')) || 0; //cast as a number, return 0 as a default
}

//variable to track the number of guesses
let guesses = 0;
const guessesDisplay = document.createElement('p');
guessesDisplay.innerHTML = 'Number of guesses: 0'; //inital value
guessesDisplay.style.display = "none" //initally hide
statsDiv.appendChild(guessesDisplay);

//variable for tracking the users high schore
let highScore = 0;
const highScoreDisplay = document.createElement('p');
highScoreDisplay.innerHTML = `High Score: ${getHighScore()}`; //will initially be 0, or otherwise the localStorage value
highScoreDisplay.style.display = "none"; //initally hide
statsDiv.appendChild(highScoreDisplay);

//variable for possible symbols to be used
const possibleSymbols = [
    '!',
    '@',
    '#',
    '$',
    '%',
    '^',
    '&',
    '*',
    '+'
];

//variables for handling card state
let firstCard = null;
let secondCard = null;
let boardLocked = false;

//variables for counting the number of matched pairs
let matchedPairs = 0;
let totalPairs = 0;

//event listener for getting the input value and starting the game
startButton.addEventListener('click', () => {
    const symbols = Number(symbolInput.value); //target symbolInput's value, cast as a Number
    totalPairs = symbols; //update totalPairs

    //reset and show the guesses
    guessesDisplay.innerHTML = 'Number of guesses: 0'; 
    guessesDisplay.style.display = "";
    guesses = 0; 
    
    statsDiv.style.display = "" //show the stats div
    highScoreDisplay.style.display = "none"; //hide the highscore

    matchedPairs = 0; //reset the amount of matched pairs

    if (symbols <= 1 || symbols === null) { //prevent generateBoard() function call
        inputError.innerHTML = "Symbols cannot be empty or less than 2";
        return;
    }
    try {
        clearBoard(); //clear the board, if any
        generateBoard(symbols); //generate the board based off of the users input

    } catch(error) {
        console.error('An error occured:', error);
        inputError.innerHTML = error.message;
    }
})

//event listener for form validation
symbolInput.addEventListener('input', () => {
    if (symbolInput.value == 0 || symbolInput.value == 1) {
        inputError.innerHTML = "Symbols must be greater than 1"; //symbols cannot 1
    } else if (symbolInput.value > 10) {
        inputError.innerHTML = "Symbols must be less than 10"; //symbols can't be more than 10
    } else {
        inputError.innerHTML = ""; //input is either 0, or in the valid range
    }
})

//function for generating the game board
const generateBoard = (symbols) => {
    const boardDiv = document.createElement('div'); //create an HTML element for the game board
    boardDiv.className = 'gameBoard'; //set its class name
    gameDiv.appendChild(boardDiv); //append boardDiv to gameDiv

    //variable for array to store each card div
    const cards = [];

    //iterate through the inputted number of symbols
    for (let i = 0; i < symbols; i++) {

        //create the first card
        const card1 = document.createElement('div'); //create a div element for the card
        card1.className = 'card'
        const card1Text = document.createElement('p'); //create a p element to set the symbol value
        card1.appendChild(card1Text); //add p element to the div as a child
        card1Text.innerHTML = possibleSymbols[i]; //assign the symbol as a the index of i from possibleSymbols
        card1.addEventListener('click', handleCardClick); //add event listener for handling when clicked
        cards.push(card1); //add card1 to the card array

        //repeat with the second card
        const card2 = document.createElement('div');
        card2.className = 'card'
        const card2Text = document.createElement('p');
        card2.appendChild(card2Text);
        card2Text.innerHTML = possibleSymbols[i];
        card2.addEventListener('click', handleCardClick);
        cards.push(card2)
    }

    shuffle(cards); //shuffle the array of all of the card elements
    
    //iterate through the newly shuffled array
    cards.forEach(card => {
        boardDiv.appendChild(card) //append each indiviudal card element to boardDiv
    });

    //styling logic for the number of cards
    const totalCards = symbols * 2;
    const cols = Math.ceil(Math.sqrt(totalCards)); //use Math.ceil() so there's always enough columns to fit all the cards
    boardDiv.style.gridTemplateColumns = `repeat(${cols}, 80px)`; //documentation I used for repeat() https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/repeat
}

//function for shuffling an array
//Stack Overflow Reference I used: 
//https://stackoverflow.com/questions/2450954/how-to-randomize-shuffle-a-javascript-array#:~:text=58%20Answers,coolaj86
const shuffle = (array) => {
    let currentIndex = array.length; //variable for the length of the array

    //use a while loop to itereate the number of times of the array lenght
    while (currentIndex != 0) {
        let randomIndex = Math.floor(Math.random() * currentIndex); //get a random index
        currentIndex = currentIndex - 1; //subtract current index by 1, decrementing 

        //and swap it with the current element.
        [array[currentIndex], array[randomIndex]] = [
        array[randomIndex], array[currentIndex]];
    }
} 

//function for handling when two cards are clicked
const handleCardClick = (e) => {
    const clickedCard = e.currentTarget;

    if (boardLocked){ //prevents from clicking more than two cards at a time
        return;
    }
    if (clickedCard === firstCard) { //prevent double clicking the same card
        return;
    }
    if (clickedCard.classList.contains('matched')) { //prevent already found pairs
        return;
    }

    clickedCard.classList.add('flipped'); //flip it

    if (!firstCard) { //if no card has been selected
        firstCard = clickedCard; //store this value as first card
        return;
    }

    secondCard = clickedCard; //store this value as second card
    boardLocked = true; //prevent more clicks during checking

    checkForMatch(); //call function for seeing if the cards are a match
};

//function for checking if the cards match
const checkForMatch = () => {
    const firstSymbol = firstCard.textContent; //get the first card
    const secondSymbol = secondCard.textContent; //get the scond card

    if (firstSymbol === secondSymbol) {
        //the cards match, add the class 'matched' to them so the user knows that they are
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');

        matchedPairs = matchedPairs + 1; //increment the number of matched pairs
        guesses = guesses + 1; //increment the number of guesses
        guessesDisplay.innerHTML = `Number of guesses: ${guesses}`; //update the HTML

        if (matchedPairs === totalPairs) { //all the pairs have been matched
            
            const currentHighScore = getHighScore(); //get the users current high score
            if (guesses < currentHighScore || currentHighScore === 0) { //check to see if they beat their current high score
                saveHighScore(guesses); //if they did, update the localStorage
                highScoreDisplay.innerHTML = `High Score: ${guesses}`; //update the HTML
            }

            finishedGame(); //call finishedGame()
        }

        resetTurn(); //start a new turn
    } else {
        //not a match, flip the cards over after a small delay
        setTimeout(() => {
            //remove the 'flipped' class from each card so that they turn back over
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');
            resetTurn();
        }, 800);
        guesses++; //increment the number of guesses
        guessesDisplay.innerHTML = `Number of guesses: ${guesses}`; //update the HTML
    }
};

//function for a new turn
const resetTurn = () => {
    //reset the state variables
    firstCard = null;
    secondCard = null;
    boardLocked = false;
};

//function for clearing the board
const clearBoard = () => {
    //clear board safely
    const oldBoard = document.querySelector('.gameBoard');
    const oldFinishedMessage = document.querySelector('.finishedContainer')
    if (oldBoard) {
        oldBoard.remove();
    }
    if (oldFinishedMessage) {
        oldFinishedMessage.remove();
    }
}

//function to display win message
const finishedGame = () => {
    document.querySelector('.gameBoard').remove(); //remove the game board
    highScoreDisplay.style.display = ""; //display the high score

    //create the finishedDiv
    const finishedDiv = document.createElement('div');
    finishedDiv.className = 'finishedContainer';
    gameDiv.appendChild(finishedDiv);

    //create the finishedText
    const finishedText = document.createElement('p');
    finishedText.innerHTML = "You finished! Congrats!";
    finishedDiv.appendChild(finishedText);

    //create the restartButton
    const restartButton = document.createElement('button');
    restartButton.innerHTML = "Restart Game"
    finishedDiv.appendChild(restartButton)

    //add an event listener to restartButton
    restartButton.addEventListener('click', () => {
        finishedDiv.remove(); //remove the finished div
        highScoreDisplay.style.display = "none"; //hide the highscore display
        
        //reset state variables
        matchedPairs = 0;
        guesses = 0;
        guessesDisplay.innerHTML = "Number of guesses: 0"
        firstCard = null;
        secondCard = null;
        boardLocked = false;

        clearBoard(); //clear the board

        //restart cleanly using current input
        const symbols = Number(symbolInput.value);
        totalPairs = symbols;

        generateBoard(symbols); //call generateBoard()
    })
}