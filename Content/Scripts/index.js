// Initialize game when page loads
let game;

window.addEventListener('load', async () => {
    try {
        game = new SlotGame();
        window.game = game;
        await game.init();
        console.log('Slot game initialized!');
    } catch (error) {
        console.error('Error initializing game:', error);
    }
});