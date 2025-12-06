// Path positions for the player piece to follow
const PATH_POSITIONS = [
  {x: 0, z: -0.6},  // 0: Top center
  {x: 0, z: -0.4},  // 1
  {x: 0, z: -0.2},  // 2
  {x: 0.2, z: 0},   // 3: Right turn
  {x: 0.4, z: 0},   // 4
  {x: 0.6, z: 0},   // 5: Right center
  {x: 0.4, z: 0},   // 6
  {x: 0.2, z: 0},   // 7
  {x: 0, z: 0.2},   // 8: Bottom turn
  {x: 0, z: 0.4},   // 9
  {x: 0, z: 0.6},   // 10: Bottom center
  {x: 0, z: 0.4},   // 11
  {x: 0, z: 0.2},   // 12
  {x: -0.2, z: 0},  // 13: Left turn
  {x: -0.4, z: 0},  // 14
  {x: -0.6, z: 0},  // 15: Left center
  {x: -0.4, z: 0},  // 16
  {x: -0.2, z: 0},  // 17
  {x: 0, z: 0},     // 18: CENTER - WIN!
]

const ludoGameComponent = {
  init() {
    console.log('🎲 Ludo Game: Initializing...')
    
    // Game state
    this.gameState = {
      boardPlaced: false,
      playerPosition: 0,
      isPlayerTurn: true,
      gameStarted: false,
    }

    // Get DOM elements
    this.groundPlane = document.getElementById('ground-plane')
    this.ludoBoard = document.getElementById('ludo-board')
    this.playerPiece = document.getElementById('player-piece')
    this.dice3D = document.getElementById('dice-3d')
    
    this.instructions = document.getElementById('instructions')
    this.hud = document.getElementById('hud')
    this.turnInfo = document.getElementById('turn-info')
    this.diceBtn = document.getElementById('dice-btn')
    this.diceResult = document.getElementById('dice-result')
    this.debug = document.getElementById('debug')

    // Bind methods to keep 'this' context
    this.handleTapToPlace = this.handleTapToPlace.bind(this)
    this.handleDiceRoll = this.handleDiceRoll.bind(this)
    this.movePlayer = this.movePlayer.bind(this)

    // Setup event listeners
    if (this.groundPlane) {
      this.groundPlane.addEventListener('click', this.handleTapToPlace)
      console.log('✅ Tap listener attached')
    }

    if (this.diceBtn) {
      this.diceBtn.addEventListener('click', this.handleDiceRoll)
      console.log('✅ Dice button listener attached')
    }

    if (this.debug) this.debug.textContent = 'Ready! Tap to place'
    console.log('✅ Ludo Game initialized')
  },

  handleTapToPlace(evt) {
    console.log('👆 Tap detected!')

    // Only place once
    if (this.gameState.boardPlaced) {
      console.log('⚠️ Board already placed')
      return
    }

    // Get the 3D position where user tapped
    const intersection = evt.detail?.intersection
    if (!intersection) {
      console.warn('⚠️ No intersection point found')
      if (this.debug) this.debug.textContent = 'Tap failed - try again'
      return
    }

    const {point} = intersection
    console.log('📍 Placing board at:', point)

    // Position the board at tap location
    this.ludoBoard.setAttribute('position', `${point.x} ${point.y} ${point.z}`)
    this.ludoBoard.setAttribute('visible', 'true')

    // Position the player piece on the board (starting position)
    this.playerPiece.setAttribute('position', `${point.x - 0.6} ${point.y + 0.1} ${point.z - 0.6}`)
    this.playerPiece.setAttribute('visible', 'true')

    // Position the dice near the board
    if (this.dice3D) {
      this.dice3D.setAttribute('position', `${point.x} ${point.y + 0.5} ${point.z + 0.5}`)
      this.dice3D.setAttribute('visible', 'true')
    }

    // Update game state and UI
    this.gameState.boardPlaced = true
    this.gameState.gameStarted = true

    if (this.instructions) this.instructions.style.display = 'none'
    if (this.hud) this.hud.style.display = 'block'
    if (this.turnInfo) this.turnInfo.textContent = 'Your turn - Roll the dice!'
    if (this.diceBtn) this.diceBtn.style.display = 'block'
    if (this.debug) this.debug.textContent = 'Board placed! Roll dice'

    console.log('✅ Board placed successfully!')
  },

  handleDiceRoll() {
    console.log('🎲 Dice button clicked!')

    if (!this.gameState.boardPlaced) {
      console.log('⚠️ Cannot roll: board not placed')
      if (this.debug) this.debug.textContent = 'Place board first!'
      return
    }

    if (!this.gameState.isPlayerTurn) {
      console.log('⚠️ Cannot roll: not player turn')
      return
    }

    // Generate random roll (1-6)
    const roll = Math.floor(Math.random() * 6) + 1
    console.log('🎲 Rolled:', roll)

    // Show dice result
    if (this.diceResult) {
      this.diceResult.textContent = `🎲 ${roll}`
      this.diceResult.style.display = 'block'
    }

    if (this.debug) this.debug.textContent = `Rolled: ${roll}`

    // Animate the 3D dice
    if (this.dice3D) {
      const randomRotation = {
        x: Math.random() * 360,
        y: Math.random() * 360,
        z: Math.random() * 360
      }
      this.dice3D.setAttribute('animation', 
        `property: rotation; to: ${randomRotation.x} ${randomRotation.y} ${randomRotation.z}; dur: 800; easing: easeOutQuad`)
    }

    // Disable button during animation
    if (this.diceBtn) this.diceBtn.disabled = true

    // Move player after animation
    setTimeout(() => {
      if (this.diceResult) this.diceResult.style.display = 'none'
      if (this.diceBtn) this.diceBtn.disabled = false
      this.movePlayer(roll)
    }, 1500)
  },

  movePlayer(steps) {
    console.log(`🚶 Moving player ${steps} steps from position ${this.gameState.playerPosition}`)

    // Update position
    this.gameState.playerPosition += steps

    // Get board position for offset calculation
    const boardPos = this.ludoBoard.getAttribute('position')
    let boardX = 0
    let boardY = 0
    let boardZ = 0

    if (boardPos) {
      if (typeof boardPos === 'string') {
        const parts = boardPos.split(' ')
        boardX = parseFloat(parts[0]) || 0
        boardY = parseFloat(parts[1]) || 0
        boardZ = parseFloat(parts[2]) || 0
      } else if (typeof boardPos === 'object') {
        boardX = boardPos.x || 0
        boardY = boardPos.y || 0
        boardZ = boardPos.z || 0
      }
    }

    // Check if player reached the end
    if (this.gameState.playerPosition >= PATH_POSITIONS.length - 1) {
      this.gameState.playerPosition = PATH_POSITIONS.length - 1

      // Get final position (center)
      const finalPos = PATH_POSITIONS[this.gameState.playerPosition]
      this.playerPiece.setAttribute('animation',
        `property: position; to: ${boardX + finalPos.x} ${boardY + 0.1} ${boardZ + finalPos.z}; dur: 1000; easing: easeInOutQuad`)

      // WIN!
      setTimeout(() => {
        console.log('🎉 Player won!')
        if (this.turnInfo) this.turnInfo.textContent = '🎉 You Won! Congratulations!'
        if (this.diceBtn) this.diceBtn.style.display = 'none'
        if (this.debug) this.debug.textContent = '🎉 You Won!'

        // Celebrate animation
        this.playerPiece.setAttribute('animation__jump',
          'property: position; to: 0 0.5 0; dur: 500; dir: alternate; loop: 3; easing: easeInOutQuad')
      }, 1200)

      return
    }

    // Get target position
    const targetPos = PATH_POSITIONS[this.gameState.playerPosition]

    // Animate piece to new position
    this.playerPiece.setAttribute('animation',
      `property: position; to: ${boardX + targetPos.x} ${boardY + 0.1} ${boardZ + targetPos.z}; dur: 1000; easing: easeInOutQuad`)

    if (this.debug) this.debug.textContent = `Position: ${this.gameState.playerPosition}`

    // Switch turns (simulate AI)
    this.gameState.isPlayerTurn = false
    if (this.turnInfo) this.turnInfo.textContent = 'AI is thinking...'

    // Simulate AI turn
    setTimeout(() => {
      const aiRoll = Math.floor(Math.random() * 6) + 1
      console.log('🤖 AI rolled:', aiRoll)
      if (this.turnInfo) this.turnInfo.textContent = `AI rolled ${aiRoll}`

      // Give turn back to player
      setTimeout(() => {
        this.gameState.isPlayerTurn = true
        if (this.turnInfo) this.turnInfo.textContent = 'Your turn - Roll the dice!'
      }, 1500)
    }, 2000)
  }
}

export {ludoGameComponent}