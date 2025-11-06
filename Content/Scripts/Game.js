class SlotGame {
    constructor() {
        this.app = null;
        this.reels = [];
        this.currentBet = 1;
        this.balance = 1000;
        this.winAmount = 0;
        this.isSpinning = false;
        this.symbolSize = { width: 120, height: 120 };
        this.reelSpacing = 130;
        this.reelStartX = 600;
        this.reelStartY = 300;
        this.numReels = 5;
        this.numRows = 3;

        this.paylines = [
            [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
            [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1]],
            [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]],
            [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0]],
            [[0, 2], [1, 1], [2, 0], [3, 1], [4, 2]],
            [[0, 0], [1, 1], [2, 0], [3, 1], [4, 0]],
            [[0, 2], [1, 1], [2, 2], [3, 1], [4, 2]],
            [[0, 2], [1, 1], [2, 0], [3, 0], [4, 0]],
            [[0, 0], [1, 0], [2, 0], [3, 1], [4, 2]],
            [[0, 0], [1, 1], [2, 1], [3, 2], [4, 2]]
        ];
    }

    async init() {
        this.app = new PIXI.Application({
            width: 1920,
            height: 1080,
            backgroundColor: 0x87CEEB,
            resolution: window.devicePixelRatio || 1,
            autoDensity: true
        });

        this.app.renderer.view.style.position = 'absolute';
        this.app.renderer.view.style.top = '0';
        this.app.renderer.view.style.left = '0';
        this.app.renderer.view.style.width = '100%';
        this.app.renderer.view.style.height = '100%';

        document.body.appendChild(this.app.view);

        await this.createBackground();

        await this.createUI();
        await this.loadSpineAnimations();
        await this.createReels();
        await this.createSpinButton();
        this.createMultiplierWheel();
        await this.createWinnersWheel();
        await this.loadGameState();
    }

    async createBackground() {
        const bgContainer = new PIXI.Container();

        const sky = new PIXI.Graphics();
        sky.beginFill(0x87CEEB);
        sky.drawRect(0, 0, 1920, 600);
        sky.endFill();
        bgContainer.addChild(sky);

        const ground = new PIXI.Graphics();
        ground.beginFill(0x90EE90);
        ground.drawRect(0, 600, 1920, 480);
        ground.endFill();
        bgContainer.addChild(ground);

        this.app.stage.addChild(bgContainer);

        try {
            const loader = new PIXI.Loader();

            return new Promise((resolve) => {
                loader.add('background', 'Content/Images/background.jpg');

                loader.load((loader, resources) => {
                    if (resources.background && resources.background.texture) {
                        const bgSprite = new PIXI.Sprite(resources.background.texture);
                        bgSprite.width = 1920;
                        bgSprite.height = 1080;

                        sky.visible = false;
                        ground.visible = false;

                        bgContainer.addChildAt(bgSprite, 0);
                    } else {
                        console.log('bg urevss');
                    }
                    resolve();
                });
            });
        } catch (error) {
            console.log('bg error:', error.message);
        }
    }

    async createUI() {
        const uiContainer = new PIXI.Container();

        await this.loadFont();

        const panelStyle = {
            fontFamily: 'Intro-Regular, Arial',
            fontSize: 32,
            fill: 0xFFFFFF,
            fontWeight: 'bold',
            align: 'center'
        };

        const labelStyle = {
            fontFamily: 'Intro-Regular, Arial',
            fontSize: 24,
            fill: 0x90EE90,
            fontWeight: 'bold',
            align: 'center'
        };

        const panelWidth = 300;
        const panelHeight = 120;
        const panelY = 900;
        const borderRadius = 15;

        const panelBgColor = 0x4A4A4A;
        const panelBgAlpha = 0.7;
        const borderColor = 0x87CEEB;

        const balancePanel = this.createPanel(50, panelY, panelWidth, panelHeight, panelBgColor, panelBgAlpha, borderColor, borderRadius);
        uiContainer.addChild(balancePanel);

        const balanceLabel = new PIXI.Text('BALANCE', labelStyle);
        balanceLabel.anchor.set(0.5);
        balanceLabel.x = 50 + panelWidth / 2;
        balanceLabel.y = panelY + 25;
        uiContainer.addChild(balanceLabel);

        this.balanceText = new PIXI.Text('1000.00 EUR', panelStyle);
        this.balanceText.anchor.set(0.5);
        this.balanceText.x = 50 + panelWidth / 2;
        this.balanceText.y = panelY + 65;
        uiContainer.addChild(this.balanceText);

        const winPanel = this.createPanel(810, panelY, panelWidth, panelHeight, panelBgColor, panelBgAlpha, borderColor, borderRadius);
        uiContainer.addChild(winPanel);

        const winLabel = new PIXI.Text('WIN', labelStyle);
        winLabel.anchor.set(0.5);
        winLabel.x = 810 + panelWidth / 2;
        winLabel.y = panelY + 25;
        uiContainer.addChild(winLabel);

        this.winText = new PIXI.Text('0.00 EUR', panelStyle);
        this.winText.anchor.set(0.5);
        this.winText.x = 810 + panelWidth / 2;
        this.winText.y = panelY + 65;
        uiContainer.addChild(this.winText);

        const betPanel = this.createPanel(1570, panelY, panelWidth, panelHeight, panelBgColor, panelBgAlpha, borderColor, borderRadius);
        uiContainer.addChild(betPanel);

        const betLabel = new PIXI.Text('BET', labelStyle);
        betLabel.anchor.set(0.5);
        betLabel.x = 1570 + panelWidth / 2;
        betLabel.y = panelY + 25;
        uiContainer.addChild(betLabel);

        this.betText = new PIXI.Text('1.00 EUR', panelStyle);
        this.betText.anchor.set(0.5);
        this.betText.x = 1570 + panelWidth / 2;
        this.betText.y = panelY + 65;
        uiContainer.addChild(this.betText);

        this.app.stage.addChild(uiContainer);
    }

    createPanel(x, y, width, height, bgColor, bgAlpha, borderColor, borderRadius) {
        const panel = new PIXI.Graphics();

        panel.beginFill(bgColor, bgAlpha);
        panel.drawRoundedRect(0, 0, width, height, borderRadius);
        panel.endFill();

        panel.lineStyle(2, borderColor);
        panel.drawRoundedRect(0, 0, width, height, borderRadius);

        panel.x = x;
        panel.y = y;

        return panel;
    }

    async loadFont() {
        return new Promise((resolve) => {
            if (document.fonts && document.fonts.check) {
                const fontFace = new FontFace('Intro-Regular', `url(Content/Fonts/Intro-Regular.otf)`);

                fontFace.load().then((loadedFont) => {
                    document.fonts.add(loadedFont);
                    console.log('fonti chaitvirta');
                    resolve();
                }).catch((error) => {
                    console.log('font error:', error);
                    resolve();
                });
            } else {
                const style = document.createElement('style');
                style.textContent = `
                    @font-face {
                        font-family: 'Intro-Regular';
                        src: url('Content/Fonts/Intro-Regular.otf') format('opentype');
                        font-weight: normal;
                        font-style: normal;
                    }
                `;
                document.head.appendChild(style);
                setTimeout(resolve, 100);
            }
        });
    }

    async loadSpineAnimations() {
        const loader = PIXI.Loader.shared;
        loader.reset();

        loader.add('multiplier_atlas_page_multiplayer.png', 'Content/Images/Spines/Multiplayer/multiplayer.png');
        loader.add('win_atlas_page_wins.png', 'Content/Images/Spines/Win/wins.png');
        loader.add('chicken_atlas_page_chiken.png', 'Content/Images/Spines/Box/chiken.png');
        loader.add('farm_atlas_page_ferma.png', 'Content/Images/Spines/Box/ferma.png');

        await new Promise((resolve) => {
            loader.load(() => {
                console.log('chaloaddnen');
                resolve();
            });
            loader.onError.add(() => {
                console.log('ragac resursi uberavsssss');
                resolve();
            });
        });

        loader.add({
            name: 'multiplier',
            url: 'Content/Images/Spines/Multiplayer/multiplayer.json',
            metadata: {
                spineAtlasFile: 'Content/Images/Spines/Multiplayer/multiplayer.atlas.txt'
            }
        });

        loader.add({
            name: 'win',
            url: 'Content/Images/Spines/Win/wins.json',
            metadata: {
                spineAtlasFile: 'Content/Images/Spines/Win/wins.atlas.txt'
            }
        });

        loader.add({
            name: 'chicken',
            url: 'Content/Images/Spines/Box/chiken.json',
            metadata: {
                spineAtlasFile: 'Content/Images/Spines/Box/chiken.atlas.txt'
            }
        });

        loader.add({
            name: 'farm',
            url: 'Content/Images/Spines/Box/ferma.json',
            metadata: {
                spineAtlasFile: 'Content/Images/Spines/Box/ferma.atlas.txt'
            }
        });

        return new Promise((resolve) => {
            loader.load((loader, resources) => {
                if (resources.multiplier && resources.multiplier.spineData) {
                    this.multiplierSpine = new PIXI.spine.Spine(resources.multiplier.spineData);
                    this.multiplierSpine.autoUpdate = true;
                    this.multiplierSpine.visible = true;
                    console.log('multiplier wheel loaded');
                    try {
                        const animations = this.multiplierSpine.state.data.skeletonData.animations;
                        console.log('animations:', animations.map(a => a.name));
                    } catch (e) {
                        console.log('animation errors:', e);
                    }
                } else {
                    console.log('multiplier not loadingggggg');
                }

                if (resources.win && resources.win.spineData) {
                    this.winSpine = new PIXI.spine.Spine(resources.win.spineData);
                    this.winSpine.scale.set(1.2);
                    this.winSpine.autoUpdate = true;
                    this.winSpine.visible = false;
                    this.winSpine.zIndex = 1000;

                    this.app.stage.addChild(this.winSpine);

                    try {
                        this.winSpine.updateTransform();
                        const bounds = this.winSpine.getBounds();
                        if (bounds.width > 0 && bounds.height > 0) {
                            this.winSpine.x = 960 - bounds.width / 2 - bounds.x;
                            this.winSpine.y = 540 - bounds.height / 2 - bounds.y;
                            console.log('win big animation pos:', this.winSpine.x, this.winSpine.y);
                        } else {
                            this.winSpine.x = 960;
                            this.winSpine.y = 540;
                        }
                    } catch (e) {
                        this.winSpine.x = 960;
                        this.winSpine.y = 540;
                        console.log('board error:', e);
                    }
                } else {
                    console.log('win animation not loadedddd');
                }

                if (resources.chicken && resources.chicken.spineData) {
                    this.chickenSpineData = resources.chicken.spineData;
                }

                if (resources.farm && resources.farm.spineData) {
                    this.farmSpineData = resources.farm.spineData;
                }

                resolve();
            });

            loader.onError.add((error) => {
                console.log('err:', error);
                resolve();
            });
        });
    }

    playWinAnimation(winAmount) {
        if (!this.winSpine) {
            return;
        }

        this.app.stage.addChild(this.winSpine);
        this.winSpine.visible = true;

        let animationName;
        if (winAmount >= 100) {
            animationName = 'super start';
        } else if (winAmount >= 50) {
            animationName = 'fantastic start';
        } else if (winAmount >= 20) {
            animationName = 'big start';
        } else {
            animationName = 'nice start';
        }

        if (!this.winSpine.state.hasAnimation(animationName)) {
            const availableAnims = this.winSpine.state.data.skeletonData.animations;
            if (availableAnims.length > 0) {
                animationName = availableAnims[0].name;
            }
        }

        const entry = this.winSpine.state.setAnimation(0, animationName, false);
        entry.timeScale = 5;

        this.winSpine.state.addListener({
            complete: (entry) => {
                if (entry.animation.name === animationName) {
                    setTimeout(() => {
                        this.winSpine.visible = false;
                    }, 100);
                }
            }
        });
    }


    selectBet(bet) {
        this.currentBet = bet;
        this.betText.text = `${bet.toFixed(2)} EUR`;

        this.betButtons.forEach(({ button, bet: betValue }) => {
            button.clear();
            const isSelected = betValue === bet;
            button.beginFill(isSelected ? 0x00FF00 : 0x444444);
            button.lineStyle(2, 0xFFFFFF);
            button.drawRoundedRect(0, 0, 80, 40, 5);
            button.endFill();
        });
    }

    async createReels() {
        const reelsContainer = new PIXI.Container();
        reelsContainer.x = this.reelStartX;
        reelsContainer.y = this.reelStartY;

        const loader = new PIXI.Loader();

        const sharedLoader = PIXI.Loader.shared;
        if (sharedLoader.resources['boardFrame'] && sharedLoader.resources['boardFrame'].texture) {
            this.addReelElements(reelsContainer, sharedLoader.resources['boardFrame'], sharedLoader.resources['topWheel']);
            this.app.stage.addChild(reelsContainer);
            return;
        }

        return new Promise((resolve) => {
            loader.add('boardFrame', 'Content/Images/charcho.png');
            loader.add('topWheel', 'Content/Images/Layer685.png');

            loader.load((loader, resources) => {
                this.addReelElements(reelsContainer, resources.boardFrame, resources.topWheel);
                this.app.stage.addChild(reelsContainer);
                resolve();
            });

            loader.onError.add((error) => {
                this.addReelElements(reelsContainer, null, null);
                this.app.stage.addChild(reelsContainer);
                resolve();
            });
        });
    }

    addReelElements(reelsContainer, boardFrameResource, topWheelResource) {
        const framePadding = 150;
        const frameWidth = this.numReels * this.reelSpacing + framePadding;
        const frameHeight = this.numRows * this.symbolSize.height + framePadding;

        if (boardFrameResource && boardFrameResource.texture && boardFrameResource.texture.valid) {
            const frameSprite = new PIXI.Sprite(boardFrameResource.texture);

            const scaleX = frameWidth / frameSprite.texture.width;
            const scaleY = frameHeight / frameSprite.texture.height;
            const scale = Math.max(scaleX, scaleY) * 1.1;

            frameSprite.scale.set(scale);

            const frameOffsetX = -(frameSprite.width - (this.numReels * this.reelSpacing)) / 2;
            const frameOffsetY = -(frameSprite.height - (this.numRows * this.symbolSize.height)) / 2;
            frameSprite.x = frameOffsetX;
            frameSprite.y = frameOffsetY;

            reelsContainer.addChildAt(frameSprite, 0);
        } else {
            console.log('failed to load aqqqqq1');
            const frame = new PIXI.Graphics();
            frame.lineStyle(5, 0x8B4513, 1);
            frame.drawRoundedRect(-10, -10,
                this.numReels * this.reelSpacing + 20,
                this.numRows * this.symbolSize.height + 20,
                10);
            reelsContainer.addChild(frame);
        }

        if (topWheelResource && topWheelResource.texture && topWheelResource.texture.valid) {
            const topWheel = new PIXI.Sprite(topWheelResource.texture);
            topWheel.anchor.set(0.5, 0);
            topWheel.x = (this.numReels * this.reelSpacing) / 2;
            topWheel.y = -235;
            if (topWheel.texture.width > 0 && topWheel.texture.height > 0) {
                const targetWheelWidth = this.numReels * this.reelSpacing * 1.2;
                const targetWheelHeight = 230;
                const scaleX = targetWheelWidth / topWheel.texture.width;
                const scaleY = targetWheelHeight / topWheel.texture.height;
                const scale = Math.min(scaleX, scaleY);
                topWheel.scale.set(scale);
            }

            reelsContainer.addChildAt(topWheel, reelsContainer.children.length);
        } else {
            console.log('failed to load top wheel image');
        }

        for (let i = 0; i < this.numReels; i++) {
            const reel = new Reel(i, this.symbolSize, this.numRows, this.chickenSpineData);
            reel.container.x = i * this.reelSpacing;
            reelsContainer.addChild(reel.container);
            this.reels.push(reel);
        }
    }

    async createSpinButton() {
        const buttonContainer = new PIXI.Container();
        buttonContainer.x = 1600;
        buttonContainer.y = 500;

        const sharedLoader = PIXI.Loader.shared;
        if (sharedLoader.resources['spinButton'] && sharedLoader.resources['spinButton'].texture) {
            const button = new PIXI.Sprite(sharedLoader.resources['spinButton'].texture);
            button.anchor.set(0.5);
            button.interactive = true;
            button.buttonMode = true;

            if (button.texture.width > 0 && button.texture.height > 0) {
                const targetSize = 160;
                const scale = targetSize / Math.max(button.texture.width, button.texture.height);
                button.scale.set(scale);
            }

            button.on('pointerdown', () => {
                if (!this.isSpinning) {
                    this.spin();
                }
            });

            buttonContainer.addChild(button);
            this.spinButton = button;
            this.app.stage.addChild(buttonContainer);
            return;
        }

        const loader = new PIXI.Loader();
        return new Promise((resolve) => {
            loader.add('spinButton', 'Content/Images/BUTTONS.png');

            loader.load((loader, resources) => {
                let button;

                if (resources.spinButton && resources.spinButton.texture && resources.spinButton.texture.valid) {
                    button = new PIXI.Sprite(resources.spinButton.texture);
                    button.anchor.set(0.5);
                    button.interactive = true;
                    button.buttonMode = true;

                    if (button.texture.width > 0 && button.texture.height > 0) {
                        const targetSize = 160;
                        const scale = targetSize / Math.max(button.texture.width, button.texture.height);
                        button.scale.set(scale);
                    }

                    console.log('Spin button image loaded successfully');
                } else {
                    console.log('Failed to load spin button image, using placeholder');
                    button = new PIXI.Graphics();
                    button.beginFill(0x00AA00);
                    button.lineStyle(4, 0xFFFFFF);
                    button.drawCircle(0, 0, 80);
                    button.endFill();
                    button.interactive = true;
                    button.buttonMode = true;

                    const buttonText = new PIXI.Text('SPIN', {
                        fontFamily: 'Arial',
                        fontSize: 32,
                        fill: 0xFFFFFF,
                        fontWeight: 'bold',
                        stroke: 0x000000,
                        strokeThickness: 3
                    });
                    buttonText.anchor.set(0.5);
                    button.addChild(buttonText);
                    this.spinButtonText = buttonText;
                }

                button.on('pointerdown', () => {
                    if (!this.isSpinning) {
                        this.spin();
                    }
                });

                buttonContainer.addChild(button);
                this.spinButton = button;
                if (!this.spinButtonText) {
                    this.spinButtonText = new PIXI.Text('', {
                        fontFamily: 'Arial',
                        fontSize: 32,
                        fill: 0xFFFFFF,
                        fontWeight: 'bold'
                    });
                    this.spinButtonText.anchor.set(0.5);
                    this.spinButtonText.visible = false;
                    buttonContainer.addChild(this.spinButtonText);
                }
                this.app.stage.addChild(buttonContainer);
                resolve();
            });

            loader.onError.add((error) => {
                console.log('Error loading spin button:', error);
                const button = new PIXI.Graphics();
                button.beginFill(0x00AA00);
                button.lineStyle(4, 0xFFFFFF);
                button.drawCircle(0, 0, 80);
                button.endFill();
                button.interactive = true;
                button.buttonMode = true;

                const buttonText = new PIXI.Text('SPIN', {
                    fontFamily: 'Arial',
                    fontSize: 32,
                    fill: 0xFFFFFF,
                    fontWeight: 'bold',
                    stroke: 0x000000,
                    strokeThickness: 3
                });
                buttonText.anchor.set(0.5);
                button.addChild(buttonText);
                this.spinButtonText = buttonText;

                button.on('pointerdown', () => {
                    if (!this.isSpinning) {
                        this.spin();
                    }
                });

                buttonContainer.addChild(button);
                this.spinButton = button;
                this.app.stage.addChild(buttonContainer);
                resolve();
            });
        });
    }

    createMultiplierWheel() {
        const wheelContainer = new PIXI.Container();
        const centerX = this.reelStartX + (this.numReels * this.reelSpacing) / 2;
        wheelContainer.x = centerX;
        wheelContainer.y = this.reelStartY - 150;

        if (this.multiplierSpine) {
            this.multiplierSpine.scale.set(0.5);
            this.multiplierSpine.visible = true;
            this.multiplierSpine.autoUpdate = true;
            wheelContainer.addChild(this.multiplierSpine);

            try {
                this.multiplierSpine.updateTransform();
                const bounds = this.multiplierSpine.getBounds();
                if (bounds.width > 0 && bounds.height > 0) {
                    this.multiplierSpine.x = -bounds.width * 2 - 280;
                    this.multiplierSpine.y = -bounds.height / 2 + 25;
                    this.multiplierSpine.zIndex = 99999;
                } else {
                    this.multiplierSpine.x = 0;
                    this.multiplierSpine.y = 0;
                }
            } catch (e) {
                this.multiplierSpine.x = 0;
                this.multiplierSpine.y = 0;
            }

            console.log('borblis coordinetes:', wheelContainer.x, wheelContainer.y);
        } else {
            const wheel = new PIXI.Graphics();
            wheel.beginFill(0xFFD700);
            wheel.lineStyle(5, 0x8B4513);
            wheel.drawCircle(0, 0, 60);
            wheel.endFill();
            wheelContainer.addChild(wheel);
        }

        this.multiplierWheel = wheelContainer;
        this.app.stage.addChild(wheelContainer);
    }

    async createWinnersWheel() {
        const loader = new PIXI.Loader();

        return new Promise((resolve) => {
            loader.add('winners', 'Content/Images/Winners.png');

            loader.load((loader, resources) => {
                if (resources.winners && resources.winners.texture) {
                    this.winnersWheel = new PIXI.Sprite(resources.winners.texture);
                    this.winnersWheel.anchor.set(0.5);
                    this.winnersWheel.zIndex = 100;

                    const targetSize = 660;
                    const scale = targetSize / Math.max(this.winnersWheel.texture.width, this.winnersWheel.texture.height);
                    this.winnersWheel.scale.set(scale);

                    const wheelWidth = this.winnersWheel.width;
                    const wheelHeight = this.winnersWheel.height;
                    const wheelRadius = Math.max(wheelWidth, wheelHeight) / 2;

                    const sectorPercentage = 0.21;
                    const sectorAngle = (Math.PI * 2) * sectorPercentage;

                    const startAngle = -Math.PI / 2 - sectorAngle / 2;
                    const endAngle = -Math.PI / 2 + sectorAngle / 2;

                    const mask = new PIXI.Graphics();
                    mask.beginFill(0xFFFFFF);

                    mask.moveTo(0, 0);
                    mask.arc(0, 0, wheelRadius, startAngle, endAngle, false);
                    mask.lineTo(0, 0);
                    mask.endFill();

                    this.winnersWheel.mask = mask;

                    const wheelContainer = new PIXI.Container();
                    wheelContainer.addChild(mask);
                    wheelContainer.addChild(this.winnersWheel);

                    const centerX = this.reelStartX + (this.numReels * this.reelSpacing) / 2;
                    wheelContainer.x = centerX;
                    wheelContainer.y = this.reelStartY + 140;

                    this.winnersWheelContainer = wheelContainer;
                    this.winnersWheelSprite = this.winnersWheel;

                    wheelContainer.visible = true;

                    this.winnersWheelSprite.rotation = 0;

                    this.winnersWheelRotationSpeed = 0;
                    this.winnersWheelRotationTicker = null;

                    this.winnersWheelMultiplierMap = [2, 4, 2, 5, 1, 3, 4, 2, 5, 2, 4, 1, 3, 5];
                    this.winnersWheelNumSegments = 14;
                    this.winnersWheelDegreesPerSegment = 360 / this.winnersWheelNumSegments;

                    this.app.stage.addChild(wheelContainer);
                } else {
                    console.log('borbali ar itvirt');
                }
                resolve();
            });

            loader.onError.add((error) => {
                console.log('Error loading Winners wheel:', error);
                resolve();
            });
        });
    }

    async loadGameState() {
        const state = await GetBoard();
        this.balance = state.Balance;
        this.winAmount = state.UserWin;
        this.updateUI();
        this.updateReels(state.Baraban);
    }

    updateUI() {
        this.balanceText.text = `${this.balance.toFixed(2)} EUR`;
        this.winText.text = `${this.winAmount.toFixed(2)} EUR`;
        this.betText.text = `${this.currentBet.toFixed(2)} EUR`;
    }

    updateReels(barabanData) {
        for (let i = 0; i < this.numReels; i++) {
            const reelSymbols = [];
            for (let j = 0; j < this.numRows; j++) {
                const index = i * this.numRows + j;
                reelSymbols.push(barabanData[index]);
            }
            this.reels[i].setSymbols(reelSymbols);
        }
    }

    async spin() {
        if (this.isSpinning) return;

        this.isSpinning = true;
        this.winAmount = 0;
        this.updateUI();
        this.spinButton.interactive = false;

        this.startMultiplierWheel();

        this.startWinnersWheel();

        this.reels.forEach(reel => {
            reel.startSpin(this.app);
        });

        const apiPromise = GetBoard(this.currentBet);

        const result = await apiPromise;

        setTimeout(() => {
            this.stopMultiplierWheel(result.Multiplier, result.UserWin);
        }, 500);

        setTimeout(() => {
            this.stopWinnersWheel(result.Multiplier);
        }, 2800);

        const stopDelays = [2000, 2200, 2400, 2600, 2800];

        for (let i = 0; i < this.numReels; i++) {
            setTimeout(() => {
                this.reels[i].stopSpin(result.Baraban.slice(i * this.numRows, (i + 1) * this.numRows));
            }, stopDelays[i]);
        }

        await new Promise(resolve => setTimeout(resolve, 3000));

        this.balance = result.Balance;
        this.winAmount = result.UserWin;
        this.updateUI();

        if (result.UserWin > 0) {
            await this.processWin(result);
        }

        this.isSpinning = false;
        this.spinButton.interactive = true;
        if (this.spinButtonText) {
            this.spinButtonText.text = 'SPIN';
            this.spinButtonText.visible = false;
        }
    }

    startMultiplierWheel() {
        if (this.multiplierSpine) {
            this.multiplierSpine.state.clearTracks();
        } else {
            if (this.wheelSpinAnimation) {
                this.app.ticker.remove(this.wheelSpinAnimation);
            }
            let rotationSpeed = 0.3;
            this.wheelSpinAnimation = () => {
                this.multiplierWheel.rotation += rotationSpeed;
            };
            this.app.ticker.add(this.wheelSpinAnimation);
        }
    }

    stopMultiplierWheel(multiplier, winAmount) {
        if (this.multiplierSpine) {
            if (winAmount > 0) {
                this.multiplierSpine.state.setAnimation(0, 'charcho cecxli start', false);
                this.multiplierSpine.state.addAnimation(0, 'charcho cecxli loop', true, 0);
            } else {
                this.multiplierSpine.state.clearTracks();
            }
        } else {
            if (this.wheelSpinAnimation) {
                this.app.ticker.remove(this.wheelSpinAnimation);
                this.wheelSpinAnimation = null;
            }
            this.multiplierWheel.rotation = 0;
        }
    }

    startWinnersWheel() {
        if (this.winnersWheelContainer && this.winnersWheelSprite) {
            this.winnersWheelContainer.visible = true;

            this.winnersWheelRotationSpeed = 0.15;

            if (this.winnersWheelRotationTicker) {
                this.app.ticker.remove(this.winnersWheelRotationTicker);
            }

            this.winnersWheelRotationTicker = (delta) => {
                if (this.winnersWheelSprite && this.winnersWheelContainer && this.winnersWheelContainer.visible) {
                    this.winnersWheelSprite.rotation += this.winnersWheelRotationSpeed * delta;
                }
            };

            this.app.ticker.add(this.winnersWheelRotationTicker);
            console.log('Winners wheel started spinning');
        } else {
            console.log('Winners wheel not available');
        }
    }

    getWinnersWheelRotationForMultiplier(multiplier) {
        const segmentIndices = [];
        for (let i = 0; i < this.winnersWheelMultiplierMap.length; i++) {
            if (this.winnersWheelMultiplierMap[i] === multiplier) {
                segmentIndices.push(i);
            }
        }

        if (segmentIndices.length === 0) {
            console.warn(`Multiplier ${multiplier}x not found in wheel, defaulting to 2x`);
            return 0;
        }

        const targetSegment = segmentIndices[0];
        const targetDegrees = -targetSegment * this.winnersWheelDegreesPerSegment;

        return (targetDegrees * Math.PI / 180);
    }

    stopWinnersWheel(multiplier = null) {
        if (this.winnersWheelRotationTicker) {
            this.app.ticker.remove(this.winnersWheelRotationTicker);
            this.winnersWheelRotationTicker = null;
        }

        if (this.winnersWheelSprite) {
            let targetRotation;

            if (multiplier !== null) {
                targetRotation = this.getWinnersWheelRotationForMultiplier(multiplier);
            } else {
                const currentRotation = this.winnersWheelSprite.rotation;
                let currentDegrees = (currentRotation * 180 / Math.PI) % 360;
                if (currentDegrees < 0) currentDegrees += 360;

                const nearestSegment = Math.round(currentDegrees / this.winnersWheelDegreesPerSegment);
                const targetDegrees = nearestSegment * this.winnersWheelDegreesPerSegment;
                targetRotation = (targetDegrees * Math.PI / 180);
            }

            this.easeWinnersWheelToRotation(targetRotation);
        }
    }

    easeWinnersWheelToRotation(targetRotation) {
        if (!this.winnersWheelSprite) return;

        const startRotation = this.winnersWheelSprite.rotation;
        const rotationDiff = targetRotation - startRotation;

        let normalizedDiff = rotationDiff;
        while (normalizedDiff > Math.PI) normalizedDiff -= 2 * Math.PI;
        while (normalizedDiff < -Math.PI) normalizedDiff += 2 * Math.PI;

        const duration = 500;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const ease = 1 - Math.pow(1 - progress, 3);

            this.winnersWheelSprite.rotation = startRotation + normalizedDiff * ease;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.winnersWheelSprite.rotation = targetRotation;
                console.log('Winners wheel stopped at top position');
            }
        };

        animate();
    }

    async processWin(result) {
        const barabanData = result.Baraban;
        const grid = this.convertToGrid(barabanData);

        const winningLines = [];
        for (let i = 0; i < this.paylines.length; i++) {
            const line = this.paylines[i];
            const symbols = line.map(([col, row]) => grid[col][row]);
            const winInfo = this.checkLine(symbols);

            if (winInfo.isWin) {
                winningLines.push({ lineIndex: i, positions: line, winInfo });
            }
        }

        if (result.UserWin > 0) {
            console.log('user win');
            if (this.winSpine) {
                this.playWinAnimation(result.UserWin);
            } else {
                console.log('win anim not available');
            }
        }

        await this.handleWildExpansion(barabanData, winningLines);

        if (winningLines.length > 0) {
            await this.animateWins(winningLines);
        }
    }

    convertToGrid(barabanData) {
        const grid = [];
        for (let col = 0; col < this.numReels; col++) {
            grid[col] = [];
            for (let row = 0; row < this.numRows; row++) {
                grid[col][row] = barabanData[col * this.numRows + row];
            }
        }
        return grid;
    }

    checkLine(symbols) {
        let firstSymbol = symbols[0];
        let matchCount = 1;
        let hasWild = firstSymbol === 0;

        for (let i = 0; i < symbols.length; i++) {
            if (symbols[i] !== 0) {
                firstSymbol = symbols[i];
                break;
            }
        }

        for (let i = 1; i < symbols.length; i++) {
            if (symbols[i] === 0 || symbols[i] === firstSymbol) {
                matchCount++;
                if (symbols[i] === 0) hasWild = true;
            } else {
                break;
            }
        }

        return {
            isWin: matchCount >= 3,
            count: matchCount,
            symbol: firstSymbol,
            hasWild: hasWild
        };
    }

    async handleWildExpansion(barabanData, winningLines) {
        const reelsWithWild = new Set();

        winningLines.forEach(({ positions }) => {
            positions.forEach(([col, row]) => {
                const symbolIndex = col * this.numRows + row;
                if (barabanData[symbolIndex] === 0) {
                    reelsWithWild.add(col);
                }
            });
        });

        for (const reelIndex of reelsWithWild) {
            await this.expandWildInReel(reelIndex);
        }
    }

    async expandWildInReel(reelIndex) {
        const reel = this.reels[reelIndex];
        const wildSymbol = reel.findWildSymbol();

        if (wildSymbol) {
            const targetHeight = this.numRows * this.symbolSize.height;

            return new Promise(resolve => {
                const startHeight = wildSymbol.height;
                const startY = wildSymbol.y;
                let progress = 0;

                const expand = () => {
                    progress += 0.05;
                    if (progress >= 1) progress = 1;

                    wildSymbol.height = startHeight + (targetHeight - startHeight) * progress;
                    wildSymbol.y = startY - (targetHeight - startHeight) * progress / 2;
                    wildSymbol.scale.x = 1 + progress * 0.2;

                    reel.container.children.forEach((child, index) => {
                        if (child !== wildSymbol) {
                            child.alpha = 1 - progress;
                        }
                    });

                    if (progress >= 1) {
                        resolve();
                    } else {
                        requestAnimationFrame(expand);
                    }
                };
                expand();
            });
        }
    }

    async animateWins(winningLines) {
        const winningPositions = new Set();

        winningLines.forEach(({ positions }) => {
            positions.forEach(([col, row]) => {
                winningPositions.add(`${col}-${row}`);
            });
        });

        for (const position of winningPositions) {
            const [col, row] = position.split('-').map(Number);
            const symbol = this.reels[col].getSymbolAt(row);
            if (symbol) {
                this.animateSymbolWin(symbol);
            }
        }
    }

    animateSymbolWin(symbol) {
        const originalScale = symbol.scale.x;
        let direction = 1;

        const animate = () => {
            symbol.scale.x += direction * 0.02;
            symbol.scale.y += direction * 0.02;

            if (symbol.scale.x >= originalScale * 1.2) direction = -1;
            if (symbol.scale.x <= originalScale) direction = 1;
        };

        const ticker = (delta) => {
            animate();
        };

        this.app.ticker.add(ticker);

        setTimeout(() => {
            this.app.ticker.remove(ticker);
            symbol.scale.set(originalScale);
        }, 2000);
    }
}

