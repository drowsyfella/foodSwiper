// Food Randomizer App
class FoodRandomizer {
    constructor() {
        this.foods = [];
        this.filteredFoods = [];
        this.currentFood = null;
        this.lastFood = null;
        this.swipeThreshold = 120;
        
        this.init();
    }

    async init() {
        await this.loadFoodData();
        this.setupEventListeners();
        this.populateFilters();
        this.updateFilteredFoods();
    }

    // Load food data from embedded data
    async loadFoodData() {
        try {
            // First try to fetch from JSON file (if served from web server)
            const response = await fetch('food.json');
            const data = await response.json();
            this.foods = data.foods;
        } catch (error) {
            // Use embedded data if fetch fails (when opening file directly)
            console.log('Using embedded food data');
            this.foods = window.foodData ? window.foodData.foods : [];
        }
        
        this.filteredFoods = [...this.foods];
    }

    // Setup event listeners
    setupEventListeners() {
        const randomizeBtn = document.getElementById('randomizeBtn');
        const clearFiltersBtn = document.getElementById('clearFilters');
        const findAnotherBtn = document.getElementById('findAnotherBtn');

        this.resultCard = document.getElementById('resultCard');
        this.cardActions = document.getElementById('cardActions');
        this.searchFoodBtn = document.getElementById('searchFoodBtn');
        this.foodImage = document.getElementById('foodImage');
        this.mediaContainer = document.querySelector('.food-media');
        this.updateSearchButton(null);

        randomizeBtn.addEventListener('click', () => this.randomizeFood());
        clearFiltersBtn.addEventListener('click', () => this.clearFilters());
        findAnotherBtn.addEventListener('click', () => this.randomizeFood());
        if (this.searchFoodBtn) {
            this.searchFoodBtn.addEventListener('click', () => this.searchCurrentFood());
        }

        this.setupSwipeInteraction();
    }

    // Populate filter checkboxes
    populateFilters() {
        const cuisines = [...new Set(this.foods.map(food => food.cuisine))].sort();
        const diets = [...new Set(this.foods.map(food => food.diet))].sort();
        const prices = [...new Set(this.foods.map(food => food.priceRange))].sort();
        const locations = [...new Set(this.foods.flatMap(food => food.locationTags))].sort();

        this.populateCheckboxGroup('cuisineFilters', cuisines, 'cuisine');
        this.populateCheckboxGroup('dietFilters', diets, 'diet');
        this.populateCheckboxGroup('priceFilters', prices, 'price');
        this.populateCheckboxGroup('locationFilters', locations, 'location');
    }

    populateCheckboxGroup(containerId, options, filterType) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        
        options.forEach(option => {
            const checkboxItem = document.createElement('div');
            checkboxItem.className = 'checkbox-item';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `${filterType}_${option.replace(/\s+/g, '_')}`;
            checkbox.value = option;
            checkbox.addEventListener('change', () => {
                checkboxItem.classList.toggle('checked', checkbox.checked);
                this.applyFilters();
            });
            
            const label = document.createElement('label');
            label.textContent = option;
            label.htmlFor = checkbox.id;
            label.style.cursor = 'pointer';
            label.className = 'checkbox-label';
            
            checkboxItem.appendChild(checkbox);
            checkboxItem.appendChild(label);
            container.appendChild(checkboxItem);
            
            // Make the entire item clickable
            checkboxItem.addEventListener('click', (e) => {
                if (e.target !== checkbox) {
                    checkbox.checked = !checkbox.checked;
                    checkboxItem.classList.toggle('checked', checkbox.checked);
                    this.applyFilters();
                }
            });
        });
    }

    // Apply filters to food list
    applyFilters() {
        const selectedCuisines = this.getSelectedValues('cuisineFilters');
        const selectedDiets = this.getSelectedValues('dietFilters');
        const selectedPrices = this.getSelectedValues('priceFilters');
        const selectedLocations = this.getSelectedValues('locationFilters');

        this.filteredFoods = this.foods.filter(food => {
            const cuisineMatch = selectedCuisines.length === 0 || selectedCuisines.includes(food.cuisine);
            const dietMatch = selectedDiets.length === 0 || selectedDiets.includes(food.diet);
            const priceMatch = selectedPrices.length === 0 || selectedPrices.includes(food.priceRange);
            const locationMatch = selectedLocations.length === 0 || 
                                 selectedLocations.some(loc => food.locationTags.includes(loc));

            return cuisineMatch && dietMatch && priceMatch && locationMatch;
        });

        this.updateFilteredFoods();
    }

    getSelectedValues(containerId) {
        const container = document.getElementById(containerId);
        const checkboxes = container.querySelectorAll('input[type="checkbox"]:checked');
        return Array.from(checkboxes).map(cb => cb.value);
    }

    updateFilteredFoods() {
        const randomizeBtn = document.getElementById('randomizeBtn');
        const findAnotherBtn = document.getElementById('findAnotherBtn');
        
        if (this.filteredFoods.length === 0) {
            randomizeBtn.textContent = 'No foods match filters';
            randomizeBtn.disabled = true;
            if (findAnotherBtn) {
                findAnotherBtn.textContent = 'No foods match filters';
                findAnotherBtn.disabled = true;
            }
        } else {
            randomizeBtn.textContent = `Find Me Food (${this.filteredFoods.length})`;
            randomizeBtn.disabled = false;
            if (findAnotherBtn) {
                findAnotherBtn.textContent = 'Find Me Food';
                findAnotherBtn.disabled = false;
            }
        }

        this.updateSearchButton(this.filteredFoods.length > 0 ? this.currentFood : null);
    }

    // Clear all filters
    clearFilters() {
        const filterContainers = ['cuisineFilters', 'dietFilters', 'priceFilters', 'locationFilters'];
        
        filterContainers.forEach(containerId => {
            const container = document.getElementById(containerId);
            const checkboxes = container.querySelectorAll('input[type="checkbox"]');
            const checkboxItems = container.querySelectorAll('.checkbox-item');
            
            checkboxes.forEach(checkbox => checkbox.checked = false);
            checkboxItems.forEach(item => item.classList.remove('checked'));
        });
        
        this.applyFilters();
    }


    // Randomize food selection
    randomizeFood() {
        if (this.filteredFoods.length === 0) return;

        let availableFoods = this.filteredFoods;
        
        // Avoid repeating the last food if there are other options
        if (this.lastFood && availableFoods.length > 1) {
            availableFoods = availableFoods.filter(food => food.id !== this.lastFood.id);
        }

        const randomIndex = Math.floor(Math.random() * availableFoods.length);
        this.currentFood = availableFoods[randomIndex];
        this.lastFood = this.currentFood;

        this.displayFood(this.currentFood);
        this.showResultCard();
    }


    // Display food in result card
    displayFood(food) {
        document.getElementById('foodName').textContent = food.name;
        document.getElementById('foodCuisine').textContent = food.cuisine;
        document.getElementById('foodDiet').textContent = food.diet;
        document.getElementById('foodPrice').textContent = food.priceRange;

        const locationsContainer = document.getElementById('foodLocations');
        locationsContainer.innerHTML = '';
        if (food.locationTags && food.locationTags.length > 0) {
            const locationsText = document.createElement('div');
            locationsText.innerHTML = '<strong>Available at:</strong> ';
            food.locationTags.forEach(location => {
                const locationSpan = document.createElement('span');
                locationSpan.className = 'location-tag';
                locationSpan.textContent = location.replace('_', ' ');
                locationsText.appendChild(locationSpan);
            });
            locationsContainer.appendChild(locationsText);
        }

        this.updateFoodImage(food);

        const card = this.resultCard || document.getElementById('resultCard');
        document.getElementById('resultCard').style.display = 'block';
        if (card) {
            card.classList.remove('hidden-card');
            card.style.opacity = '1';
            card.style.transform = '';
        }
        this.updateSearchButton(food);
    }

    updateFoodImage(food) {
        if (!this.foodImage || !this.mediaContainer) return;

        const encodedName = encodeURIComponent(food.name.trim());
        const extensions = ['jpg', 'jpeg', 'png'];
        let attemptIndex = 0;

        this.mediaContainer.classList.remove('has-image');
        this.foodImage.style.opacity = '0';
        this.foodImage.removeAttribute('src');

        const loadImage = () => {
            if (attemptIndex >= extensions.length) {
                this.mediaContainer.classList.remove('has-image');
                this.foodImage.style.opacity = '0';
                this.foodImage.removeAttribute('src');
                return;
            }

            const extension = extensions[attemptIndex];
            const imagePath = `foodPic/${encodedName}.${extension}`;
            this.foodImage.alt = `${food.name} photo`;
            this.foodImage.src = imagePath;
        };

        this.foodImage.onload = () => {
            this.mediaContainer.classList.add('has-image');
            this.foodImage.style.opacity = '1';
        };

        this.foodImage.onerror = () => {
            attemptIndex += 1;
            loadImage();
        };

        loadImage();
    }

    // Show result card and hide initial actions
    showResultCard() {
        document.getElementById('initialActions').style.display = 'none';
        if (this.cardActions) {
            this.cardActions.classList.remove('hidden');
        }
    }

    updateSearchButton(food) {
        if (!this.searchFoodBtn) return;
        const hasFood = Boolean(food);
        this.searchFoodBtn.disabled = !hasFood;
        if (hasFood) {
            this.searchFoodBtn.title = `Search ${food.name} nearby`;
        } else {
            this.searchFoodBtn.removeAttribute('title');
        }
    }

    searchCurrentFood() {
        if (!this.currentFood) return;
        const query = `${this.currentFood.name} near me`;
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
        window.open(searchUrl, '_blank');
    }

    setupSwipeInteraction() {
        const card = this.resultCard || document.getElementById('resultCard');
        if (!card) return;

        let isDragging = false;
        let startX = 0;
        let deltaX = 0;
        let activePointerId = null;

        const resetPosition = () => {
            card.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
            card.style.transform = '';
            card.style.opacity = '1';
            setTimeout(() => {
                card.style.transition = '';
            }, 200);
            card.classList.remove('swiping');
            isDragging = false;
            deltaX = 0;
            activePointerId = null;
        };

        const startDrag = (clientX, pointerId = null) => {
            if (card.style.display === 'none' || card.classList.contains('hidden-card')) return;
            isDragging = true;
            startX = clientX;
            deltaX = 0;
            activePointerId = pointerId;
            card.classList.add('swiping');
            card.style.transition = '';
        };

        const moveDrag = (clientX, pointerId = null) => {
            if (!isDragging) return;
            if (pointerId !== null && activePointerId !== null && pointerId !== activePointerId) return;
            deltaX = clientX - startX;
            card.style.transform = `translateX(${deltaX}px) rotate(${deltaX / 20}deg)`;
        };

        const completeSwipe = () => {
            const direction = deltaX > 0 ? 1 : -1;
            isDragging = false;
            card.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
            card.style.transform = `translateX(${direction * 350}px) rotate(${direction * 25}deg)`;
            card.style.opacity = '0';

            setTimeout(() => {
                card.classList.add('hidden-card');
                card.classList.remove('swiping');
                card.style.transition = '';
                card.style.transform = '';
                card.style.opacity = '';
                this.randomizeFood();
            }, 260);
        };

        const endDrag = () => {
            if (!isDragging) return;
            if (Math.abs(deltaX) > this.swipeThreshold) {
                completeSwipe();
            } else {
                resetPosition();
            }
        };

        const cancelDrag = () => {
            if (!isDragging) return;
            resetPosition();
        };

        if ('PointerEvent' in window) {
            card.addEventListener('pointerdown', (event) => {
                if (event.pointerType === 'mouse' && event.button !== 0) return;
                if (card.setPointerCapture) {
                    try {
                        card.setPointerCapture(event.pointerId);
                    } catch (e) {
                        // ignore
                    }
                }
                startDrag(event.clientX, event.pointerId);
            });

            card.addEventListener('pointermove', (event) => moveDrag(event.clientX, event.pointerId));

            const releasePointer = (event) => {
                if (card.releasePointerCapture && activePointerId !== null) {
                    try {
                        card.releasePointerCapture(activePointerId);
                    } catch (e) {
                        // ignore
                    }
                }
                if (event.type === 'pointerup') {
                    endDrag();
                } else {
                    cancelDrag();
                }
            };

            card.addEventListener('pointerup', releasePointer);
            card.addEventListener('pointerleave', releasePointer);
            card.addEventListener('pointercancel', releasePointer);
        } else {
            card.addEventListener('touchstart', (event) => {
                const touch = event.touches[0];
                if (touch) startDrag(touch.clientX);
            }, { passive: true });
            card.addEventListener('touchmove', (event) => {
                const touch = event.touches[0];
                if (touch) moveDrag(touch.clientX);
            }, { passive: true });
            card.addEventListener('touchend', endDrag);
            card.addEventListener('touchcancel', cancelDrag);

            card.addEventListener('mousedown', (event) => {
                if (event.button !== 0) return;
                startDrag(event.clientX);
            });
            window.addEventListener('mousemove', (event) => moveDrag(event.clientX));
            window.addEventListener('mouseup', endDrag);
        }
    }

}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.foodRandomizer = new FoodRandomizer();
});

