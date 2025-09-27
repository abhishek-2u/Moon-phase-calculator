document.addEventListener('DOMContentLoaded', function() {
    // Set today's date as default
    const today = new Date();
    const formattedDate = formatDate(today);
    document.getElementById('dateSelect').value = formattedDate;
    
    // Initialize with today's moon phase
    fetchMoonData(today);
    
    // Add event listener for date selection
    document.getElementById('dateSelect').addEventListener('change', function() {
        const selectedDate = new Date(this.value);
        fetchMoonData(selectedDate);
    });
    
    // Today button functionality
    document.getElementById('todayBtn').addEventListener('click', function() {
        const today = new Date();
        document.getElementById('dateSelect').value = formatDate(today);
        fetchMoonData(today);
    });
    
    // Share button functionality
    document.getElementById('shareBtn').addEventListener('click', function() {
        if (navigator.share) {
            navigator.share({
                title: 'Moon Phase Calculator',
                text: `The moon is currently in ${document.getElementById('phaseName').textContent} phase with ${document.getElementById('illumination').textContent} illumination.`,
                url: window.location.href
            }).catch(console.error);
        } else {
            alert('Share functionality is not supported in your browser. Copy the URL to share.');
        }
    });
});

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function fetchMoonData(date) {
    showLoading(true);
    hideError();
    
    try {
        // For demonstration purposes, we'll simulate API call with a timeout
        // In a real application, you would use a real moon phase API
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simulated API response - replace with actual API call
        const simulatedResponse = simulateMoonData(date);
        
        updateUI(simulatedResponse);
    } catch (error) {
        showError('Failed to fetch moon data. Please try again later.');
    } finally {
        showLoading(false);
    }
}

function simulateMoonData(date) {
    // This function simulates API response for demonstration
    // In a real application, you would fetch from an actual API
    
    // Calculate days since known new moon (Jan 6, 2023)
    const knownNewMoon = new Date('2023-01-06');
    const lunarCycle = 29.530588853; // Length of lunar cycle in days
    
    const timeDiff = date.getTime() - knownNewMoon.getTime();
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    const moonAge = (daysDiff % lunarCycle + lunarCycle) % lunarCycle;
    
    // Calculate illumination percentage
    const illumination = Math.round(100 * (0.5 - 0.5 * Math.cos(2 * Math.PI * moonAge / lunarCycle)));
    
    // Determine moon phase name based on age
    let phaseName;
    if (moonAge < 1) phaseName = "New Moon";
    else if (moonAge < 7.38) phaseName = "Waxing Crescent";
    else if (moonAge < 7.38 + 1) phaseName = "First Quarter";
    else if (moonAge < 14.77) phaseName = "Waxing Gibbous";
    else if (moonAge < 14.77 + 1) phaseName = "Full Moon";
    else if (moonAge < 22.15) phaseName = "Waning Gibbous";
    else if (moonAge < 22.15 + 1) phaseName = "Last Quarter";
    else phaseName = "Waning Crescent";
    
    // Calculate distance (varies between 363,000 and 405,000 km)
    const distance = 384402 - Math.cos(moonAge/lunarCycle * 2 * Math.PI) * 21000;
    
    // Zodiac signs
    const zodiacSigns = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 
                        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
    const zodiacSign = zodiacSigns[Math.floor(moonAge % 12)];
    
    // Days to next full moon
    const daysToFullMoon = (lunarCycle - moonAge + 14.77) % lunarCycle;
    
    return {
        phase: phaseName,
        illumination: illumination,
        age: moonAge,
        distance: distance,
        zodiac: zodiacSign,
        daysToFullMoon: daysToFullMoon
    };
}

function updateUI(data) {
    document.getElementById('phaseName').textContent = data.phase;
    document.getElementById('illumination').textContent = `Illumination: ${data.illumination}%`;
    document.getElementById('moonAge').textContent = `${data.age.toFixed(1)} days`;
    document.getElementById('moonDistance').textContent = `${Math.round(data.distance).toLocaleString()} km`;
    document.getElementById('zodiacSign').textContent = data.zodiac;
    document.getElementById('nextFullMoon').textContent = `${data.daysToFullMoon.toFixed(1)} days`;
    
    drawMoonPhase(data.age / 29.530588853);
}

function drawMoonPhase(phase) {
    const canvas = document.getElementById('moonCanvas');
    // Clear previous content
    canvas.innerHTML = '';
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '250');
    svg.setAttribute('height', '250');
    svg.setAttribute('viewBox', '0 0 250 250');
    
    // Create moon background (full circle)
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '125');
    circle.setAttribute('cy', '125');
    circle.setAttribute('r', '100');
    circle.setAttribute('fill', '#cbd5e0');
    circle.setAttribute('stroke', '#a0aec0');
    circle.setAttribute('stroke-width', '2');
    svg.appendChild(circle);
    
    // Create shadow based on phase
    if (phase <= 0.5) {
        // Waxing moon
        const x = 125 - (200 * phase);
        const ellipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        ellipse.setAttribute('cx', x);
        ellipse.setAttribute('cy', '125');
        ellipse.setAttribute('rx', 100 * (1 - 2 * phase));
        ellipse.setAttribute('ry', '100');
        ellipse.setAttribute('fill', '#1a365d');
        svg.appendChild(ellipse);
    } else {
        // Waning moon
        const x = 125 + (200 * (phase - 0.5));
        const ellipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        ellipse.setAttribute('cx', x);
        ellipse.setAttribute('cy', '125');
        ellipse.setAttribute('rx', 100 * (2 * phase - 1));
        ellipse.setAttribute('ry', '100');
        ellipse.setAttribute('fill', '#1a365d');
        svg.appendChild(ellipse);
    }
    
    // Add some craters for detail
    addCraters(svg, phase);
    
    canvas.appendChild(svg);
}

function addCraters(svg, phase) {
    // Add some random craters for visual effect
    const craterPositions = [
        {cx: 100, cy: 90, r: 8},
        {cx: 150, cy: 110, r: 12},
        {cx: 120, cy: 160, r: 10},
        {cx: 80, cy: 140, r: 6},
        {cx: 160, cy: 80, r: 7}
    ];
    
    craterPositions.forEach(crater => {
        // Adjust crater visibility based on phase and position
        const xPos = crater.cx - 125;
        const isVisible = (phase <= 0.5) ? 
                        (xPos >= (125 - (200 * phase) - 100)) : 
                        (xPos <= (125 + (200 * (phase - 0.5)) + 100));
        
        if (isVisible) {
            const craterCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            craterCircle.setAttribute('cx', crater.cx);
            craterCircle.setAttribute('cy', crater.cy);
            craterCircle.setAttribute('r', crater.r);
            craterCircle.setAttribute('fill', '#a0aec0');
            craterCircle.setAttribute('opacity', '0.3');
            svg.appendChild(craterCircle);
            
            // Add a highlight to make it look more like a crater
            const highlight = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            highlight.setAttribute('cx', crater.cx - crater.r/3);
            highlight.setAttribute('cy', crater.cy - crater.r/3);
            highlight.setAttribute('r', crater.r/3);
            highlight.setAttribute('fill', 'white');
            highlight.setAttribute('opacity', '0.1');
            svg.appendChild(highlight);
        }
    });
}

function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'block' : 'none';
}

function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
}

function hideError() {
    document.getElementById('errorMessage').style.display = 'none';
}