class Reel {
    constructor(index, symbolSize, numRows,wildSpineData = null) {
        this.index = index;
        this.symbolSize = symbolSize;
        this.numRows = numRows;
        this.wildSpineData = wildSpineData;
        this.container = new PIXI.Container();
        this.symbols = [];
        this.isSpinning = false;
        this.spinSpeed = 0;
        this.targetSymbols = [];
        
        this.symbolMap = {
            0: 'Content/Images/wild_character_symbol.png',
            1: 'Content/Images/A.png',
            2: 'Content/Images/J.png',
            3: 'Content/Images/K.png',
            4: 'Content/Images/Q.png',
            5: 'Content/Images/cow_final_symbol.png',
            6: 'Content/Images/hen_final_symbol.png',
            7: 'Content/Images/kalati-scatter2.png',
            8: 'Content/Images/sarwyavi-scatter-1.png',
            9: 'Content/Images/A.png',
            10: 'Content/Images/J.png'
        };
        
        this.mask = new PIXI.Graphics();
        this.mask.beginFill(0xFFFFFF);
        this.mask.drawRect(0, 0, this.symbolSize.width, this.numRows * this.symbolSize.height);
        this.mask.endFill();
        this.container.addChild(this.mask);
        this.container.mask = this.mask;
        
        this.createSymbols();
    }

    createSymbols() {
        const totalSymbols = this.numRows + 2;
        
        for (let i = 0; i < totalSymbols; i++) {
            const symbol = this.createSymbolSprite(1);
            symbol.y = (i - 1) * this.symbolSize.height;
            this.container.addChild(symbol);
            this.symbols.push(symbol);
        }
    }

    createSymbolSprite(symbolValue, spineData = null) {
        let symbol;
        
        if (symbolValue === 0 && spineData) {
            try {

                symbol = new PIXI.spine.Spine(spineData);
                symbol.width = this.symbolSize.width;
                symbol.height = this.symbolSize.height;
                symbol.autoUpdate = true;
                try {
                    const animations = symbol.state.data.skeletonData.animations;
                    if (animations && animations.length > 0) {
                        const idleAnim = animations.find(a => 
                            a.name.toLowerCase().includes('idle') || 
                            a.name.toLowerCase().includes('loop')
                        ) || animations[0];
                        symbol.state.setAnimation(0, idleAnim.name, true);
                    }
                } catch (e) {
                    console.log('Could not set wild animation:', e);
                }
                
                symbol.symbolValue = symbolValue;
                symbol.isSpine = true;
                return symbol;
            } catch (error) {
                console.log('Failed to create Spine wild symbol:', error);
            }
        }
        
        const imagePath = this.symbolMap[symbolValue] || this.symbolMap[1];
        
        try {
            symbol = PIXI.Sprite.from(imagePath);
            symbol.width = this.symbolSize.width;
            symbol.height = this.symbolSize.height;
            symbol.isSpine = false;
        } catch (error) {
            symbol = new PIXI.Graphics();
            symbol.beginFill(0xFFFFFF);
            symbol.lineStyle(3, 0x000000);
            symbol.drawRoundedRect(0, 0, this.symbolSize.width, this.symbolSize.height, 5);
            symbol.endFill();
            
            const valueText = new PIXI.Text(symbolValue === 0 ? 'WILD' : symbolValue.toString(), {
                fontFamily: 'Arial',
                fontSize: 24,
                fill: symbolValue === 0 ? 0xFF0000 : 0x000000,
                fontWeight: 'bold'
            });
            valueText.anchor.set(0.5);
            valueText.x = this.symbolSize.width / 2;
            valueText.y = this.symbolSize.height / 2;
            symbol.addChild(valueText);
            symbol.isSpine = false;
        }
        
        symbol.symbolValue = symbolValue;
        return symbol;
    }

    setSymbols(symbolValues) {
        for (let i = 0; i < this.numRows; i++) {
            const symbolIndex = i + 1;
            const symbol = this.symbols[symbolIndex];
            const newValue = symbolValues[i];
            
            this.updateSymbolSprite(symbol, newValue);
        }
    }

    updateSymbolSprite(symbol, symbolValue) {
        if (!symbol) {
            return;
        }
        if (symbolValue === 0 && this.wildSpineData) {
            const parent = symbol.parent;
            const currentY = symbol.y;
            const currentIndex = parent ? parent.getChildIndex(symbol) : -1;
                        
            const newSymbol = this.createSymbolSprite(symbolValue, this.wildSpineData);
            if (parent && currentIndex >= 0) {
                newSymbol.y = currentY;
                parent.removeChild(symbol);
                parent.addChildAt(newSymbol, currentIndex);
                
                const symbolIndex = this.symbols.indexOf(symbol);
                if (symbolIndex >= 0) {
                    this.symbols[symbolIndex] = newSymbol;
                }
            }
            return;
        }
        
        symbol.symbolValue = symbolValue;
        
        const imagePath = this.symbolMap[symbolValue] || this.symbolMap[1];
        
        if (symbol instanceof PIXI.Sprite && !symbol.isSpine) {
            try {
                const texture = PIXI.Texture.from(imagePath);
                if (texture && texture.baseTexture) {
                    symbol.texture = texture;
                    symbol.width = this.symbolSize.width;
                    symbol.height = this.symbolSize.height;
                    return;
                }
            } catch (error) {
                console.log(`Failed to update sprite texture for value ${symbolValue}`);
            }
        }
        
        const parent = symbol.parent;
        const currentY = symbol.y;
        const currentIndex = parent ? parent.getChildIndex(symbol) : -1;
        
        let newSymbol;
        try {
            newSymbol = PIXI.Sprite.from(imagePath);
            newSymbol.width = this.symbolSize.width;
            newSymbol.height = this.symbolSize.height;
            newSymbol.symbolValue = symbolValue;
            newSymbol.isSpine = false;
        } catch (error) {
            newSymbol = new PIXI.Graphics();
            newSymbol.beginFill(0xFFFFFF);
            newSymbol.lineStyle(3, 0x000000);
            newSymbol.drawRoundedRect(0, 0, this.symbolSize.width, this.symbolSize.height, 5);
            newSymbol.endFill();
            
            const valueText = new PIXI.Text(symbolValue === 0 ? 'WILD' : symbolValue.toString(), {
                fontFamily: 'Arial',
                fontSize: 24,
                fill: symbolValue === 0 ? 0xFF0000 : 0x000000,
                fontWeight: 'bold'
            });
            valueText.anchor.set(0.5);
            valueText.x = this.symbolSize.width / 2;
            valueText.y = this.symbolSize.height / 2;
            newSymbol.addChild(valueText);
            newSymbol.symbolValue = symbolValue;
            newSymbol.isSpine = false;
        }
        
        if (parent && currentIndex >= 0) {
            newSymbol.y = currentY;
            parent.removeChild(symbol);
            parent.addChildAt(newSymbol, currentIndex);
            
            const symbolIndex = this.symbols.indexOf(symbol);
            if (symbolIndex >= 0) {
                this.symbols[symbolIndex] = newSymbol;
            }
        }
    }

    startSpin(app) {
        this.isSpinning = true;
        this.spinSpeed = 15 + Math.random() * 10;
        this.app = app;
        
        this.spinAnimation = (delta) => {
            if (!this.isSpinning) return;
            
            this.symbols.forEach(symbol => {
                symbol.y += this.spinSpeed;
                
                if (symbol.y > this.numRows * this.symbolSize.height) {
                    symbol.y = -this.symbolSize.height;
                    this.updateSymbolSprite(symbol, Math.floor(Math.random() * 10) + 1);
                }
            });
        };
        
        if (this.app) {
            this.app.ticker.add(this.spinAnimation);
        }
    }

    stopSpin(targetSymbols) {
        this.targetSymbols = targetSymbols;
        this.isSpinning = false;
        
        if (this.spinAnimation && this.app) {
            this.app.ticker.remove(this.spinAnimation);
        }
        
        this.easeToStop();
    }

    easeToStop() {
        const validSymbols = this.symbols.filter(s => s != null);
        
        if (validSymbols.length === 0) {
            console.log('No symbols available in easeToStop');
            return;
        }
        
        const sortedSymbols = [...validSymbols].sort((a, b) => a.y - b.y);
 
        const visibleSymbols = [];
        const usedSymbols = new Set();
        
        for (let i = 0; i < this.numRows; i++) {
            const targetY = i * this.symbolSize.height;
            
            let closestSymbol = null;
            let closestDistance = Infinity;
            
            for (const symbol of sortedSymbols) {
                if (usedSymbols.has(symbol)) continue;
                
                const distance = Math.abs(symbol.y - targetY);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestSymbol = symbol;
                }
            }
            
            if (closestSymbol) {
                visibleSymbols.push(closestSymbol);
                usedSymbols.add(closestSymbol);
            }
        }
        
        for (let i = 0; i < visibleSymbols.length && i < this.numRows; i++) {
            const symbol = visibleSymbols[i];
            const targetY = i * this.symbolSize.height;
            
            if (i < this.targetSymbols.length) {
                this.updateSymbolSprite(symbol, this.targetSymbols[i]);
            }
            
            this.animateToPosition(symbol, targetY, 300 + i * 50);
        }
        
        const bufferSymbols = sortedSymbols.filter(s => !usedSymbols.has(s));
        
        for (let i = 0; i < bufferSymbols.length; i++) {
            const symbol = bufferSymbols[i];
            if (i < bufferSymbols.length / 2) {
                this.animateToPosition(symbol, -(i + 1) * this.symbolSize.height, 100);
            } else {
                const belowIndex = i - Math.floor(bufferSymbols.length / 2);
                this.animateToPosition(symbol, this.numRows * this.symbolSize.height + belowIndex * this.symbolSize.height, 100);
            }
        }
    }

    animateToPosition(symbol, targetY, duration) {
        const startY = symbol.y;
        const distance = targetY - startY;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const ease = 1 - Math.pow(1 - progress, 3);
            
            symbol.y = startY + distance * ease;
            
            if (symbol.isSpine && symbol.spineObject) {
                symbol.spineObject.updateTransform();
            }
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }

    findWildSymbol() {
        return this.symbols.find(symbol => symbol.symbolValue === 0);
    }

    getSymbolAt(row) {
        if (row >= 0 && row < this.numRows) {
            const targetY = row * this.symbolSize.height;
            return this.symbols.find(symbol => 
                Math.abs(symbol.y - targetY) < this.symbolSize.height / 2
            );
        }
        return null;
    }
}

